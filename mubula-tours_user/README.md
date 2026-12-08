# Mubula Tours

Plataforma pública de consulta e comparação de tarifas de transporte rodoviário interprovincial em Angola.

## Objetivo

O Mubula Tours permite pesquisar rotas disponíveis nos dados existentes, visualizar operadoras que anunciam tarifas e comparar os valores apresentados em Kwanzas (Kz).

Esta aplicação não vende bilhetes, processa pagamentos, seleciona lugares ou cria reservas. A contratação é realizada directamente junto da operadora.

## Tecnologias

- HTML5
- CSS3
- JavaScript puro

## Estrutura

- `index.html` — entrada da aplicação
- `css/` — estilos globais e responsivos
- `js/app.js` — interface e controlo da pesquisa
- `js/data/routes.js` — dados tarifários separados da apresentação
- `assets/images/` — identidade visual
- `docs/` — documentação e fonte original dos tarifários

## Dados

Os dados estão separados da apresentação em `js/data/routes.js` e têm origem em `docs/tarifarios_viagens_interprovinciais_angola.md`.

O documento contém:

- Macon — 22 preços anunciados online
- Real Express — 6 preços anunciados online
- TCUL — 4 referências históricas de 2024

Os valores históricos não são tratados como tarifas atuais. Os preços anunciados online também podem mudar e devem ser confirmados junto da operadora.

## Execução local

A aplicação utiliza módulos JavaScript. Execute um servidor HTTP na raiz:

```sh
python3 -m http.server 4173
```

Depois aceda a `http://localhost:4173`.
