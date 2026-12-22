import pandas as pd
import requests
import time
import os
import re
import unicodedata
from dotenv import load_dotenv

# Configurações

load_dotenv()
API_KEY = os.getenv("GOOGLE_GEOCODING_API_KEY")

INPUT_FILE = os.path.join("data", "farmacias_clean.csv")
OUTPUT_FILE = os.path.join("data", "farmacias_geocoded.csv")

PRECISAO_ACEITA = {"ROOFTOP", "RANGE_INTERPOLATED"}
URL_API = 'https://maps.googleapis.com/maps/api/geocode/json'
FALHA_PASSAGEIRA = {'OVER_QUERY_LIMIT', 'UNKNOWN_ERROR', 'ERRO_CONEXAO'}
PAUSA = 0.12  # segundos entre consultas, para ficar no limite do Google

# Limpeza de endereço

ABREVIACOES = {
    r'\bR\b\.?':        'RUA',
    r'\bAV\b\.?':       'AVENIDA',
    r'\bAVE\b\.?':      'AVENIDA',
    r'\bALM\b\.?':      'ALMIRANTE',
    r'\bCEL\b\.?':      'CORONEL',
    r'\bCOL\b\.?':      'CORONEL',
    r'\bDR\b\.?':       'DOUTOR',
    r'\bDRA\b\.?':      'DOUTORA',
    r'\bEST\b\.?':      'ESTRADA',
    r'\bROD\b\.?':      'RODOVIA',
    r'\bTRAV\b\.?':     'TRAVESSA',
    r'\bPC\b\.?':       'PRACA',
    r'\bPCA\b\.?':      'PRACA',
    r'\bPRA\b\.?':      'PRACA',
    r'\bPRCA\b\.?':     'PRACA',
    r'\bLG\b\.?':       'LARGO',
    r'\bVIA\b\.?\s':    'VIA ',
    r'\bCOND\b\.?':     'CONDOMINIO',
    r'\bLOT\b\.?':      'LOTEAMENTO',
    r'\bJD\b\.?':       'JARDIM',
    r'\bVL\b\.?':       'VILA',
    r'\bST\b\.?':       'SETOR',
    r'\bQD\b\.?':       'QUADRA',
    r'\bQ\b\.?\s':      'QUADRA ',
    r'\bLT\b\.?':       'LOTE',
}

TOKENS_REMOVER = (
    r'\bS/?N°?\b', r'\bSN\b', r'\bS\.N\.\b',
    r'\bCAIXA POSTAL\b.*',
    r'\bCX\.?\s*POSTAL\b.*',
    r'\bFUNDOS\b', r'\bANEXO\b', r'\bTERREO\b',
    r'\bSALA\s+\w+', r'\bAPTO?\s+\w+',
    r'\bLOJA\s+\w+', r'\bBLOCO\s+\w+', r'\bBL\s+\w+',
    r'\bGALPAO\b', r'\bGALP[ÃA]O\b',
    r'N°\s*S/?N',
    r'\s{2,}',
)

def normalizar_texto(texto: str) -> str:
    return (
        unicodedata.normalize("NFKD", texto)
        .encode("ascii", "ignore")
        .decode("ascii")
        .upper()
        .strip()
    )

def so_letras(texto: str) -> str:
    """"Santa Bárbara d'Oeste" e "SANTA BARBARA D OESTE" viram o mesmo texto."""
    return re.sub(r'[^A-Z0-9]', '', normalizar_texto(texto))

def limpar_endereco(endereco) -> str:
    if pd.isna(endereco) or not isinstance(endereco, str):
        return ""
    e = normalizar_texto(endereco)
    for padrao in TOKENS_REMOVER:
        e = re.sub(padrao, ' ', e, flags=re.IGNORECASE)
    for padrao, substituto in ABREVIACOES.items():
        e = re.sub(padrao, substituto + ' ', e, flags=re.IGNORECASE)
    e = re.sub(r'N[°º]\s*(\d+)', r'\1', e)
    e = re.sub(r'\s+', ' ', e).strip().strip(',').strip()
    return e

# Geocodificação com retry

def chamar_api(params: dict) -> dict:
    """Chama a API do Google. Em falha passageira, espera 2, 4 e 8 segundos e tenta de novo."""
    for espera in (2, 4, 8, None):
        try:
            data = requests.get(URL_API, params=params, timeout=10).json()
        except (requests.RequestException, ValueError):
            data = {'status': 'ERRO_CONEXAO'}
        if espera is None or data.get('status') not in FALHA_PASSAGEIRA:
            return data
        time.sleep(espera)


def geocodificar(row) -> tuple:
    endereco_limpo = limpar_endereco(str(row.get('endereco', '')))
    bairro  = normalizar_texto(str(row.get('bairro',    ''))) if pd.notna(row.get('bairro'))    else ''
    cidade  = normalizar_texto(str(row.get('municipio', ''))) if pd.notna(row.get('municipio')) else ''
    uf      = str(row.get('uf', '')).upper().strip()

    if not endereco_limpo or len(endereco_limpo) < 5:
        return None, None, 'sem_endereco'

    busca = f"{endereco_limpo}, {bairro}, {cidade}, {uf}, Brasil"
    busca = re.sub(r',\s*,', ',', busca)

    params = {
        'address':    busca,
        'key':        API_KEY,
        'language':   'pt-BR',
        'region':     'br',
        'components': 'country:BR',
    }

    data = chamar_api(params)
    status = data.get('status')

    if status == 'OK' and data.get('results'):
        resultado     = data['results'][0]
        location_type = resultado['geometry']['location_type']
        if location_type in PRECISAO_ACEITA:
            lat = resultado['geometry']['location']['lat']
            lng = resultado['geometry']['location']['lng']
            # Endereço comum ("RUA DO COMERCIO 99") às vezes cai em outra cidade
            municipio_google = next(
                (c['long_name'] for c in resultado.get('address_components', [])
                 if 'administrative_area_level_2' in c['types']), ''
            )
            if so_letras(municipio_google) != so_letras(cidade):
                return lat, lng, 'fora_do_municipio'
            return lat, lng, 'sucesso'
        else:
            return None, None, f'impreciso_{location_type}'

    elif status == 'ZERO_RESULTS':
        return None, None, 'sem_resultado'

    else:
        return None, None, f'erro_{status}'

# Pipeline principal

def pendente(status: pd.Series) -> pd.Series:
    """Quem ainda não foi localizado ou caiu em erro da API. Endereço impreciso não é repetido, porque cada consulta conta na cota."""
    return status.eq('pendente') | status.str.startswith('erro')


def main():
    if not API_KEY:
        raise SystemExit("Falta GOOGLE_GEOCODING_API_KEY no arquivo .env")

    if os.path.exists(OUTPUT_FILE):
        df = pd.read_csv(OUTPUT_FILE, dtype=str)  # continua de onde parou
    else:
        df = pd.read_csv(INPUT_FILE, dtype=str)
        df['geocode_status'] = 'pendente'

    fila = df.index[pendente(df['geocode_status'].fillna('pendente'))]
    print(f"{len(fila)} farmácias para localizar, custo máximo de US$ {len(fila) * 0.005:.2f}")

    for i, idx in enumerate(fila, 1):
        df.loc[idx, ['lat', 'lng', 'geocode_status']] = geocodificar(df.loc[idx])
        if i % 100 == 0:
            df.to_csv(OUTPUT_FILE, index=False, encoding='utf-8-sig')
            print(f"{i} de {len(fila)}")
        time.sleep(PAUSA)

    df.to_csv(OUTPUT_FILE, index=False, encoding='utf-8-sig')
    print(df['geocode_status'].value_counts().to_string())


if __name__ == "__main__":
    main()
