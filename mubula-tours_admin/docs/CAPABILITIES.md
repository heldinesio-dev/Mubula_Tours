# Capacidades da aplicação ADMIN

Esta página apresenta as áreas operacionais disponíveis no frontend e o limite do que cada área pode afirmar sem o backend deste workspace.

## Dashboard

O dashboard consolida indicadores operacionais recebidos de `GET /api/admin/dashboard`:

- províncias e municípios;
- operadoras activas;
- rotas totais, activas e em rascunho;
- reservas totais e por estado;
- eventos recentes de auditoria.

> Os números dependem da API central. A apresentação visual não substitui o cálculo do servidor.

## Sessão administrativa

A aplicação:

- envia credenciais para `POST /api/admin/login`;
- mantém o token em `localStorage`;
- valida a sessão em `GET /api/admin/me`;
- remove a sessão quando o token deixa de ser válido;
- termina a sessão em `POST /api/admin/logout`.

A aplicação contém um bypass temporário exclusivo de desenvolvimento. Em produção, a entrada deve depender integralmente da autenticação real.

## Reservas

A aba de reservas oferece:

- pesquisa por texto;
- filtro por estado;
- visualização de dados operacionais da reserva;
- alteração de estado;
- cancelamento assistido com motivo.

Estados partilhados incluem `pendente`, `confirmado`, `cancelado`, `compareceu`, `expirado` e `concluido`. As regras reais de transição devem ser validadas pela API.

## Assentos

O módulo de assentos permite seleccionar:

- rota;
- operadora;
- data;
- hora;
- lugar individual.

Estados de assento reconhecidos pelo domínio partilhado: `livre`, `reservado`, `confirmado` e `bloqueado`. O bloqueio técnico é enviado ao backend para evitar persistência unilateral no navegador.

## Rotas

A gestão de rotas cobre:

- origem e destino;
- distância;
- duração estimada;
- operadoras associadas;
- horários de partida;
- frequência;
- estado activo/inactivo;
- notas operacionais.

A criação e alteração são validadas pela API central. A SPA deve tratar erros de rede ou validação sem perder contexto do utilizador.

## Operadoras

Uma operadora reúne:

- identificação e estado activo;
- tarifa oficial por quilómetro;
- contactos;
- endereço do terminal;
- factores de distância e duração;
- estado e data da última atualização tarifária.

As alterações utilizam endpoints protegidos e devem produzir resultados auditáveis.

## Províncias

O catálogo partilhado contém províncias com código, nome, coordenadas geográficas e terminal. Municípios são representados como parte do modelo geográfico. Neste frontend, a consulta existe; a criação ou manutenção completa depende da API efectivamente disponibilizada.

## Auditoria e backup

A interface lista eventos contendo:

- utilizador administrativo;
- timestamp;
- ação;
- entidade;
- identificador da entidade;
- detalhes da operação.

O backup é solicitado de forma autenticada e descarregado como JSON. Nunca deve ser distribuído fora de canais autorizados, pois pode conter dados sensíveis.
