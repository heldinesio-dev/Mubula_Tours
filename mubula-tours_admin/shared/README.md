# @mubula/shared

Pacote partilhado da plataforma Mubula Tours para transporte rodoviário interprovincial em Angola.

## Conteúdo
- `types/domain.ts`: Modelos de dados canónicos de Províncias, Rotas, Tarifas, Assentos e Reservas.
- `utils/formatters.ts`: Formatação monetária em Kwanza (Kz), datas pt-AO e badges operacionais.
- `utils/geo.ts`: Cálculos geodésicos (Haversine), polylines e roteamento OSRM calibrado para estradas nacionais de Angola (EN-100, EN-230).
- `components/MapComponent.tsx`: Visualizador WebGL MapLibre GL com coordenadas e terminais provinciais.
