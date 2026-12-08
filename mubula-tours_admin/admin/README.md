<div align="center">

<img src="./public/brand/logo-full.png" alt="Mubula Tours" width="260">

# Mubula Tours — Gestão Administrativa

**Operação de rotas, reservas, assentos e dados de transporte**

</div>

## Índice

- [Apresentação](#apresentação)
- [Objectivo](#objectivo-da-admin)
- [Perfis e acesso](#perfis-de-utilização-e-acesso)
- [Funcionalidades](#funcionalidades-administrativas)
- [Módulos](#organização-dos-módulos)
- [Arquitectura interna](#arquitectura-interna)
- [API](#comunicação-com-a-api)
- [Segurança e autenticação](#segurança-e-autenticação)
- [Tecnologias](#tecnologias-utilizadas)
- [Estrutura](#estrutura-de-directórios)
- [Pré-requisitos](#pré-requisitos)
- [Configuração](#configuração-do-ambiente)
- [Instalação e execução](#instalação-e-execução)
- [Build](#build-de-produção)
- [Deployment](#deployment)
- [Problemas comuns](#resolução-de-problemas)
- [Documentação relacionada](#documentação-relacionada)

## Apresentação

A **ADMIN** é a aplicação privada de gestão da Mubula Tours. Foi construída como uma SPA React separada da interface pública e comunica com o servidor central para consultar e alterar dados operacionais.

Esta distribuição autónoma está em `mubula-tours_admin/admin/` e depende do workspace local `@mubula/shared`.

## Objectivo da ADMIN

A aplicação oferece ferramentas para acompanhar a operação e manter os catálogos usados pela plataforma pública:

- visualizar indicadores operacionais;
- consultar reservas e assentos;
- administrar rotas e operadoras;
- consultar províncias;
- consultar auditoria e descarregar o backup JSON.

## Perfis de utilização e acesso

O backend define dois tipos de utilizador administrativo:

- **Super Administrador**;
- **Gestor Operacional**.

No código, ambos recebem uma sessão Bearer após autenticação. Não foi implementada uma matriz de permissões por módulo que limite cada perfil a operações diferentes; a autorização efectiva é feita por presença de um token administrativo válido.

O painel não deve ser considerado acesso público. Esta documentação não inclui credenciais administrativas.

## Funcionalidades administrativas

### Dashboard

Apresenta totais de províncias, rotas publicadas, operadoras, reservas e assentos bloqueados ou reservados. Os dados dependem dos endpoints protegidos da API.

### Autenticação

Permite iniciar sessão com utilizador ou e-mail e palavra-passe. O frontend mantém o token em `localStorage` e valida a sessão ao carregar o painel.

### Reservas

Permite listar, pesquisar e filtrar reservas por estado. A interface oferece alteração de estado e cancelamento assistido, incluindo motivo de cancelamento.

Estados concretos encontrados no modelo devem ser tratados pela API; o README não presume estados adicionais não definidos no código.

### Assentos

Permite seleccionar rota, operadora, data e hora, visualizar o mapa da viagem e inspeccionar a ocupação dos assentos. O administrador pode bloquear ou desbloquear assentos técnicos.

### Rotas

Permite criar ou actualizar rotas, activar ou desactivar uma rota e eliminar uma rota existente. Os dados incluem origem, destino, distância, horas e operadoras associadas.

### Operadoras

Permite consultar operadoras e alterar o preço base por quilómetro usado no cálculo público de tarifas. As operadoras são fornecidas pela API e não devem ser editadas por chamadas directas à base de dados.

### Províncias

Permite consultar províncias, códigos, municípios e nomes de terminais. Esta distribuição não confirma funcionalidades completas de criação ou alteração de províncias.

### Auditoria e backup

Permite consultar o histórico de auditoria e solicitar o backup JSON autenticado. Os eventos representam operações administrativas realizadas pela aplicação; o desempenho ou retenção não deve ser assumido além da implementação presente.

## Organização dos módulos

| Módulo               | Responsabilidade principal            |
| -------------------- | ------------------------------------- |
| `AdminAuthView`      | Entrada de credenciais e sessão       |
| `AdminDashboardView` | Indicadores operacionais              |
| `AdminBookingsView`  | Pesquisa e estado das reservas        |
| `AdminSeatsView`     | Mapa e bloqueio de assentos           |
| `AdminRoutesView`    | Criação, edição e activação de rotas  |
| `AdminCompaniesView` | Tarifas e dados de operadoras         |
| `AdminProvincesView` | Consulta de províncias                |
| `AdminAuditLogsView` | Auditoria e descarregamento de backup |

## Arquitectura interna

```mermaid
flowchart LR
    A[admin/index.html] --> B[src/main.tsx]
    B --> C[AdminApp]
    C --> D[Componentes administrativos]
    C --> E[AdminApi]
    E -->|Bearer Token| F[/api/admin/*]
    F --> G[Express API]
    G --> H[(JSON Database)]
```

Os componentes e serviços administrativos ficam em `src/`. A lógica de dados persistente não é chamada directamente pelo frontend.

## Comunicação com a API

A API base é `/api` por defeito e pode ser substituída por `VITE_API_URL` no cliente.

Endpoints administrativos protegidos existentes:

- `POST /api/admin/login`
- `GET /api/admin/me`
- `POST /api/admin/logout`
- `GET /api/admin/dashboard`
- `GET /api/admin/reservations`
- `PATCH /api/admin/reservations/:id/status`
- `GET /api/admin/seats`
- `POST /api/admin/seats/toggle-block`
- `GET /api/admin/routes`
- `POST /api/admin/routes`
- `PATCH /api/admin/routes/:id/toggle`
- `DELETE /api/admin/routes/:id`
- `GET /api/admin/companies`
- `POST /api/admin/companies`
- `PUT /api/admin/companies/:id/rate`
- `GET /api/admin/audit-logs`
- `GET /api/admin/backup`

## Segurança e autenticação

O servidor valida o header `Authorization: Bearer <token>`. Os tokens têm validade de sessão no backend e são armazenados no navegador em `localStorage` pela aplicação.

A implementação de autenticação usa PBKDF2/SHA-512 com salts individuais e comparação de hash em tempo constante. Os endpoints administrativos exigem um token válido.

A configuração desta distribuição contém um bypass temporário apenas em modo Vite de desenvolvimento para facilitar interface local. Ele não deve ser usado em produção e não deve ser documentado com credenciais neste repositório público.

Regras operacionais:

- nunca publicar credenciais administrativas;
- nunca guardar palavras-passe ou tokens em ficheiros versionados;
- utilizar HTTPS em produção;
- restringir o acesso à rede/domínio da ADMIN;
- não distribuir o backup JSON com dados reais;
- validar e renovar credenciais fora do ambiente de desenvolvimento;

## Tecnologias utilizadas

| Tecnologia       | Utilização                          |
| ---------------- | ----------------------------------- |
| React 19         | Interface administrativa            |
| TypeScript       | Tipos e componentes                 |
| Vite 8           | Servidor de desenvolvimento e build |
| Tailwind CSS 4   | Estilos utilitários                 |
| Lucide React     | Ícones                              |
| `@mubula/shared` | Tipos e utilitários compartilhados  |

## Estrutura de directórios

```text
admin/
├── index.html
├── package.json
├── vite.config.ts
├── public/
│   └── brand/
├── src/
│   ├── main.tsx
│   ├── AdminApp.tsx
│   ├── components/
│   ├── services/
│   └── types/
└── dist/              # Gerado pelo build
```

A raiz desta distribuição contém `shared/`, usado pelo workspace `@mubula/shared`.

## Pré-requisitos

- Node.js compatível com os pacotes npm.
- npm.
- API central disponível em `http://localhost:3000` ou em outra URL configurada.
- Credenciais administrativas válidas para operar os endpoints protegidos.

## Configuração do ambiente

Vite expõe a porta `3001` e envia `/api` para:

- `BACKEND_URL`, se definida no processo;
- `http://localhost:3000`, por defeito.

No frontend, `VITE_API_URL` pode substituir `/api` como base da API.

```bash
BACKEND_URL=http://localhost:3000
VITE_API_URL=http://localhost:3000/api
```

Não exponha credenciais nestas variáveis. Use o sistema de secrets do ambiente de deployment.

## Instalação e execução

A partir da raiz desta distribuição:

```bash
cd mubula-tours_admin
npm install
npm run dev:admin
```

Também é possível iniciar o workspace directamente:

```bash
cd mubula-tours_admin/admin
npm install
npm run dev
```

O painel fica disponível em `http://localhost:3001`.

## Build de produção

A partir da raiz:

```bash
cd mubula-tours_admin
npm run build:admin
```

Ou dentro de `admin/`:

```bash
npm run build
```

O output é gerado em `admin/dist/`. Não foi confirmada uma suite automatizada de testes no workspace.

## Deployment

O build pode ser publicado como aplicação estática. Configure:

- `VITE_API_URL` para o domínio da API;
- o rewrite da SPA para `index.html`;
- a exposição privada do painel;
- HTTPS e restrições adequadas de acesso.

Consulte [DEPLOYMENT.md](./DEPLOYMENT.md) para instruções existentes nesta distribuição.

## Resolução de problemas

**O login falha:** confirme a API activa, as credenciais válidas e a URL configurada em `/api` ou `VITE_API_URL`.

**A sessão expira:** o backend verifica tokens com validade definida na sessão; volte a iniciar sessão.

**Pedidos com 401:** confirme que o token foi armazenado e enviado no header `Authorization: Bearer`.

**Vite não encontra o workspace shared:** execute a instalação e os scripts a partir da raiz, onde os workspaces estão definidos.

**O build usa dados antigos:** confirme o build com `VITE_API_URL` no momento da compilação e limpe o deployment anterior.

**A distribuição não liga à API:** configure `BACKEND_URL` no servidor de desenvolvimento ou revise a configuração de proxy Vite.

## Documentação relacionada

- [Deployment da ADMIN](./DEPLOYMENT.md)
- [README principal do projecto](../../README.md)
- [Guia técnico da distribuição principal](../../mubula-tours_user/docs/TECHNICAL_GUIDE.md)
