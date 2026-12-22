# Busca Farmácia Popular

Mapa das farmácias credenciadas no programa Farmácia Popular: [buscafarmaciapopular.com.br](https://www.buscafarmaciapopular.com.br)

O governo publica a lista de farmácias em planilha e tem uma busca por estado, cidade e bairro, sem mapa nem localização. Este site mostra quais farmácias estão perto de quem procura.

![Demonstração do site](docs/demo.gif)

## O que dá para fazer

- Ver as farmácias próximas usando a localização do celular ou do computador. Se não houver nenhuma a até 5 km, o site mostra as mais próximas.
- Filtrar por estado, município e bairro, sem compartilhar a localização.
- Abrir a rota no Google Maps.
- Buscar um medicamento pelo nome comercial ou pelo princípio ativo.
- Consultar documentos e regras para retirada, incluindo fraldas geriátricas e Dignidade Menstrual.

## Dados

A planilha do Ministério da Saúde traz só o endereço em texto. Os scripts em `etl/` transformam isso em pontos no mapa:

1. `parse_farmacias.py` baixa a planilha e padroniza os endereços: expande abreviações e remove complementos como sala e bloco.
2. `geocode_google.py` busca as coordenadas na API do Google. Só ficam os resultados `ROOFTOP` (o imóvel exato) e `RANGE_INTERPOLATED` (posição estimada pela numeração da rua).
3. `gerar_json.py` grava um arquivo JSON por estado, que o site lê.

Todo dia 5, o GitHub Actions roda `atualizar.py`. Ele localiza só as farmácias novas ou que mudaram de endereço e confere se cada ponto caiu no município certo. Se a planilha vier muito diferente da base, nada é publicado.

Situação em 18/12/2026:

| | Farmácias |
|---|---|
| Na planilha oficial | 28.225 |
| Com coordenada precisa | 23.075 |
| Descartadas por cair em outro município | 251 |
| No mapa | 22.824 (80,9%) |

As outras 19,1% não aparecem no mapa, por endereço incompleto ou coordenada imprecisa. O rodapé do site mostra os números atuais.

## Tecnologias

React, TypeScript, Tailwind e Leaflet com OpenStreetMap no site. Python e pandas nos dados. Hospedado na Vercel.

## Como rodar

O site:

```bash
git clone https://github.com/LucasAlejandroTerres/busca-farmacia-popular.git
cd busca-farmacia-popular/frontend/Farmacia-Acessivel
pnpm install
cd artifacts/busca-farmacia
pnpm dev
```

Os dados, do zero. Precisa de uma chave da API de geocodificação do Google em `GOOGLE_GEOCODING_API_KEY`, no arquivo `.env`:

```bash
pip install pandas requests python-dotenv openpyxl
python etl/parse_farmacias.py
python etl/geocode_google.py
python etl/gerar_json.py
```

## Autor

Lucas Alejandro Terres, [LinkedIn](https://www.linkedin.com/in/lucasalejandroterres/)

Projeto independente, sem vínculo com o governo. Os dados vêm da lista oficial do [Ministério da Saúde](https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular).
