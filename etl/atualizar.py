"""Atualização mensal da base, feita pelo GitHub Actions (.github/workflows/atualizar-dados.yml).

1. Baixa a planilha oficial do Ministério da Saúde.
2. Compara com data/farmacias_geocoded.csv pelo CNPJ: mantém a coordenada de quem não mudou,
   tira quem foi descredenciado e marca como pendente quem é novo ou mudou de endereço.
   Quem deu erro na API no mês anterior também volta para a fila.
3. Geocodifica só as pendentes (no máximo LIMITE_GOOGLE por rodada, dentro da cota grátis).
4. Gera os JSON do site e a data da conferência.

Se a planilha vier muito diferente da base atual, para sem gravar nada.
Uso, na raiz do repositório: python etl/atualizar.py
"""
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path

import pandas as pd

import gerar_json
import geocode_google
import parse_farmacias

RAIZ = Path(__file__).resolve().parent.parent
CSV = RAIZ / "data" / "farmacias_geocoded.csv"
INFO = RAIZ / "frontend/Farmacia-Acessivel/artifacts/busca-farmacia/src/data/atualizacao.json"

# O Google dá 10 mil consultas grátis por mês e uma atualização normal usa dezenas
LIMITE_GOOGLE = 2000
VARIACAO_MAXIMA = 0.10  # a base nunca mudou 10% de um mês para o outro


def cnpj(valor: str) -> str:
    return "".join(ch for ch in str(valor) if ch.isdigit()).zfill(14)


def mesmo_lugar(a, b) -> bool:
    """A planilha muda a grafia ("AVE CEL. X 10" vira "AVE CORONEL X, 10"); só conta mudança real."""
    def chave(r):
        # Rua e primeiro número; complemento ("329 B", "SALA 3") não muda o ponto no mapa
        rua, numero, _ = re.match(r"(\D*)(\d*)(.*)", geocode_google.limpar_endereco(r["endereco"])).groups()
        return [geocode_google.so_letras(rua), numero.lstrip("0"), geocode_google.so_letras(r["municipio"]), r["uf"]]
    return chave(a) == chave(b)


def juntar(atual: pd.DataFrame, nova: pd.DataFrame) -> pd.DataFrame:
    """Linha da planilha nova + coordenada da base atual quando o endereço é o mesmo."""
    antigas = {cnpj(a["cnpj"]): a for _, a in atual.iterrows()}
    linhas = []
    for _, r in nova.iterrows():
        a = antigas.get(cnpj(r["cnpj"]))
        if a is not None and mesmo_lugar(a, r):
            for c in ("lat", "lng", "geocode_status"):
                r[c] = a[c]
        linhas.append(r)
    return pd.DataFrame(linhas)


def baixar():
    # PLANILHA_LOCAL só serve para testar sem baixar de novo
    local = os.getenv("PLANILHA_LOCAL")
    if local:
        return BytesIO(Path(local).read_bytes())
    return parse_farmacias.download_xlsx(parse_farmacias.URL_XLSX)


def main():
    atual = pd.read_csv(CSV, dtype=str, keep_default_na=False)
    nova = parse_farmacias.clean(parse_farmacias.parse_xlsx(baixar()))
    nova = nova.astype(str).replace({"None": "", "nan": ""}).reindex(columns=atual.columns, fill_value="")

    variacao = abs(len(nova) - len(atual)) / len(atual)
    if nova["cnpj"].map(cnpj).duplicated().any() or variacao > VARIACAO_MAXIMA:
        sys.exit(f"Planilha estranha: {len(nova)} farmácias contra {len(atual)}. Nada foi gravado.")

    base = juntar(atual, nova)
    pendentes = base.index[geocode_google.pendente(base["geocode_status"])]
    saiu = len(set(map(cnpj, atual["cnpj"])) - set(map(cnpj, nova["cnpj"])))
    print(f"{len(base)} na planilha, {saiu} descredenciadas, {len(pendentes)} para localizar")

    if len(pendentes) > LIMITE_GOOGLE:
        print(f"Só as primeiras {LIMITE_GOOGLE} serão localizadas agora; o resto fica para o próximo mês.")
    if len(pendentes) and not geocode_google.API_KEY:
        sys.exit("Falta a chave GOOGLE_GEOCODING_API_KEY. Nada foi gravado.")

    for idx in pendentes[:LIMITE_GOOGLE]:
        lat, lng, status = geocode_google.geocodificar(base.loc[idx])
        base.loc[idx, ["lat", "lng", "geocode_status"]] = ["" if lat is None else str(lat), "" if lng is None else str(lng), status]
        time.sleep(geocode_google.PAUSA)

    base.to_csv(CSV, index=False, encoding="utf-8-sig")
    gerar_json.main()

    no_mapa = int((base["geocode_status"] == "sucesso").sum())
    INFO.write_text(json.dumps({
        "conferido_em": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "na_base": len(base),
        "no_mapa": no_mapa,
    }, indent=2) + "\n", encoding="utf-8")
    print(f"{no_mapa} de {len(base)} no mapa")


if __name__ == "__main__":
    main()
