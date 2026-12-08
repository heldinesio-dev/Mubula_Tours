<div align="center">

<img src="admin/public/brand/logo-full.webp" alt="Mubula Tours" width="320">

# Mubula Tours — Gestão Administrativa

**Uma plataforma privada para operar rotas, reservas, assentos e tarifas de transporte interprovincial em Angola.**

[Visão geral](docs/OVERVIEW.md) · [Funcionalidades](docs/CAPABILITIES.md) · [Arquitectura](docs/ARCHITECTURE.md) · [Executar localmente](#executar-localmente)

[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

## Uma operação, vários controlos

O **Mubula Tours Gestão** é a interface administrativa do ecossistema Mubula Tours. Foi concebida para transformar dados de transporte em decisões operacionais: acompanhar reservas, gerir horários e rotas, actualizar tarifários e controlar a ocupação técnica dos assentos.

A aplicação é uma SPA privada construída com React e TypeScript. Consome uma API central através de sessões Bearer, mantendo a interface desacoplada das regras de persistência e das bases de dados.

> **Estado verificado:** neste snapshot existem os workspaces `admin` e `shared`. O backend central, a aplicação pública e a base de dados não estão presentes neste repositório. Os módulos dependentes da API permanecem documentados como integração, não como execução local disponível.

## Áreas principais

| Área       | Propósito                                               |
| ---------- | ------------------------------------------------------- |
| Dashboard  | Indicadores de províncias, operadoras, rotas e reservas |
| Assentos   | Seleção da viagem e bloqueio técnico por assento        |
| Reservas   | Pesquisa, filtragem e alteração do estado operacional   |
| Rotas      | Criação, activação, edição e remoção de percursos       |
| Operadoras | Tarifas oficiais em Kz/km e dados comerciais            |
| Províncias | Consulta do catálogo geográfico e municipal             |
| Auditoria  | Histórico de intervenções e exportação de backup        |

## Identidade técnica

```mermaid
flowchart LR
    A[Administrador] --> B[SPA React]
    B --> C[Admin API Service]
    C -->|Bearer Token| D[API Central]
    D --> E[Dados Operacionais]
    B -. tipos .-> F[Shared Workspace]
```

- **Interface:** React 19, TypeScript e Tailwind CSS 4.
- **Build:** Vite 8, com output estático em `admin/dist/`.
- **Contratos:** modelos partilhados em `@mubula/shared`.
- **Integração:** JSON sobre HTTP com `Authorization: Bearer <token>`.
- **Identidade visual:** activos locais WebP/PNG sob `admin/public/brand/`.

## Estrutura do repositório

```text
mubula-tours_admin/
├── admin/                    # Aplicação administrativa @mubula/admin
│   ├── public/               # Marca, ícones e recursos estáticos
│   └── src/
│       ├── components/       # Ecrãs e componentes operacionais
│       ├── services/         # Cliente HTTP da API administrativa
│       └── types/            # Contratos específicos da interface
├── shared/                   # Tipos, formatadores e componentes @mubula/shared
├── docs/                     # Guias de apresentação e arquitectura
└── package.json              # Workspaces npm e comandos do repositório
```

## Executar localmente

### Pré-requisitos

- Node.js 20.19+ ou 22.12+
- npm 7+
- API central disponível para testar funcionalidades protegidas

### Instalação e desenvolvimento

```bash
npm install
npm run dev:admin
```

A interface fica disponível em `http://localhost:3001`.

### Qualidade e build

```bash
npm run lint:admin
npm run build:admin
```

O build de produção é gerado em `admin/dist/`.

## Configuração da API

Defina `VITE_API_URL` para apontar para a API central:

```env
VITE_API_URL=http://localhost:3000/api
```

Sem esta variável, o cliente utiliza `/api` e o proxy de desenvolvimento envia pedidos para `BACKEND_URL` ou `http://localhost:3000`.

## Segurança em produção

- Publicar a interface apenas em HTTPS.
- Restringir o painel por rede, domínio ou autenticação adicional.
- Nunca versionar credenciais, tokens ou backups reais.
- Remover os elementos temporários de acesso dev-only antes da publicação.
- Não alterar dados operacionais diretamente em bases de ficheiro: usar a API central.

## Documentação

- [Visão do produto](docs/OVERVIEW.md)
- [Mapa de funcionalidades](docs/CAPABILITIES.md)
- [Arquitectura e integração](docs/ARCHITECTURE.md)
- [Manual administrativo](admin/README.md)
- [Guia técnico original](docs/TECHNICAL_GUIDE.md)
- [Relatório de execução](docs/ADMIN_EXECUTION_REPORT.md)
- [Guia de deployment](admin/DEPLOYMENT.md)
