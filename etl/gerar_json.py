"""Gera os arquivos estáticos que o site consulta: um JSON por estado.

Entrada: data/farmacias_geocoded.csv (só linhas com geocode_status "sucesso").
Saída:   public/dados/<UF>.json, cada farmácia como
         [nome, endereço, bairro, município, lat, lng].

Uso, na raiz do repositório: python etl/gerar_json.py
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "data" / "farmacias_geocoded.csv"
SAIDA = RAIZ / "frontend/Farmacia-Acessivel/artifacts/busca-farmacia/public/dados"


def main():
    estados = defaultdict(list)
    with open(ENTRADA, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            if r["geocode_status"] != "sucesso":
                continue
            lat, lng = float(r["lat"]), float(r["lng"])
            assert -34 < lat < 6 and -74.1 < lng < -32, f"fora do Brasil: {r['cnpj']}"
            estados[r["uf"]].append(
                [r["farmacia"], r["endereco"], r["bairro"], r["municipio"], lat, lng]
            )

    assert len(estados) == 27, f"esperava 27 estados, veio {len(estados)}"
    SAIDA.mkdir(parents=True, exist_ok=True)
    for uf, farmacias in estados.items():
        with open(SAIDA / f"{uf}.json", "w", encoding="utf-8", newline="\n") as f:
            json.dump(farmacias, f, ensure_ascii=False, separators=(",", ":"))

    print(f"{sum(map(len, estados.values()))} farmácias em {len(estados)} arquivos")


if __name__ == "__main__":
    main()
