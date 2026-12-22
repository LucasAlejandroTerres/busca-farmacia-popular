"""Uso, na raiz do repositório: python etl/test_atualizar.py"""
import pandas as pd

from atualizar import juntar
from geocode_google import limpar_endereco, pendente


def linha(cnpj, endereco, status="pendente", lat=""):
    return {"cnpj": cnpj, "endereco": endereco, "municipio": "CURITIBA", "uf": "PR",
            "lat": lat, "lng": "", "geocode_status": status}


atual = pd.DataFrame([
    linha("1", "AVE CEL. X 10", "sucesso", "-25"),
    linha("2", "RUA Y 20", "sucesso", "-25"),
    linha("3", "RUA Z 30", "erro_UNKNOWN_ERROR"),
    linha("4", "RUA W 40", "impreciso_APPROXIMATE"),
])
nova = pd.DataFrame([
    linha("1", "AVE CORONEL X, 10"),   # só a grafia mudou
    linha("2", "RUA Y 21"),            # mudou de número
    linha("3", "RUA Z 30"),            # erro no mês passado
    linha("4", "RUA W 40"),            # impreciso, não consulta de novo
    linha("5", "RUA NOVA 50"),
])
base = juntar(atual, nova).set_index("cnpj")
fila = set(base.index[pendente(base["geocode_status"])])

assert fila == {"2", "3", "5"}, fila
assert base.loc["1", "lat"] == "-25"
assert limpar_endereco("AV. BRASIL, 100 SALA 3") == "AVENIDA BRASIL, 100", limpar_endereco("AV. BRASIL, 100 SALA 3")
print("ok")
