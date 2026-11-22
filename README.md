<div align="center">

<img src="./mubula-tours_user/shared/assets/brand/logo-full-transparent.png" alt="Mubula Tours" width="260">

# Mubula Tours

**Mobilidade e reservas interprovinciais para Angola**

[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=1A1A1A)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

</div>

## Índice

- [Mubula Tours](#mubula-tours)
  - [Índice](#índice)
  - [Apresentação](#apresentação)
  - [Aplicações](#aplicações)
  - [Funcionalidades](#funcionalidades)
    - [USER](#user)
    - [ADMIN](#admin)
    - [SERVER/API](#serverapi)
  - [Arquitectura](#arquitectura)
  - [Tecnologias](#tecnologias)
  - [Estrutura do repositório](#estrutura-do-repositório)
  - [Instalação e execução](#instalação-e-execução)
    - [Pré-requisitos](#pré-requisitos)
    - [Monorepo integrado](#monorepo-integrado)
    - [USER autónoma](#user-autónoma)
    - [ADMIN autónoma](#admin-autónoma)
    - [Build](#build)
    - [Variáveis de ambiente](#variáveis-de-ambiente)
  - [Documentação adicional](#documentação-adicional)
  - [Estado do projecto](#estado-do-projecto)
  - [Segurança e privacidade](#segurança-e-privacidade)

## Apresentação

O **Mubula Tours** é uma plataforma digital de mobilidade e reservas para viagens interprovinciais em Angola. Liga passageiros a operadoras de transporte através da consulta de províncias, rotas, tarifas e disponibilidade de assentos.

O problema central do projecto é tornar a informação de viagens rodoviárias mais acessível: os utilizadores podem identificar uma origem e um destino, comparar opções de operadoras e reservar um lugar antes de se deslocarem ao terminal.

As reservas não incluem pagamento integrado. A tarifa é liquidada no balcão da operadora, conforme as regras implementadas pela plataforma.

## Aplicações

| Área           | Público              | Responsabilidade                                                                                            |
| -------------- | -------------------- | ----------------------------------------------------------------------------------------------------------- |
| **USER**       | Passageiros          | Consulta de províncias e rotas, mapa de assentos, criação e consulta de reservas e emissão de comprovativo. |
| **ADMIN**      | Gestores autorizados | Dashboard, reservas, assentos, rotas, operadoras, províncias e registos de auditoria.                       |
| **SERVER/API** | Aplicações cliente   | API REST, autenticação administrativa, validação de dados, regras de reserva e persistência.                |

A comunicação usa HTTP/JSON. Os pedidos administrativos incluem um Bearer token, enquanto os recursos públicos podem ser consultados sem autenticação.

## Funcionalidades

### USER

- Pesquisa de províncias e municípios.
- Consulta de operadoras e rotas interprovinciais activas.
- Cálculo e apresentação de tarifas em Kwanzas.
- Consulta de assentos por rota, operadora, data e hora.
- Criação de reserva sem pagamento online.
- Consulta e cancelamento assistido de reservas.
- Comprovativo digital com impressão e partilha via WhatsApp.
- Cache local com TTL para catálogos e uma interface PWA instalável, manifestada no projecto.

### ADMIN

- Autenticação por utilizador/palavra-passe e sessão Bearer com validade de 24 horas.
- Indicadores de províncias, rotas, operadoras, reservas e assentos.
- Pesquisa e alteração de estado das reservas.
- Visualização e bloqueio técnico de assentos por viagem.
- Criação, edição, activação e eliminação de rotas.
- Consulta de operadoras e alteração das respectivas tarifas por quilómetro.
- Consulta de províncias e municípios.
- Consulta do histórico de auditoria e descarregamento do backup JSON.

### SERVER/API

- API Express REST em `/api`.
- Autenticação PBKDF2/SHA-512 e tokens aleatórios de sessão.
- Validação e higienização das entradas públicas.
- Limites de requisição para login, reservas e consultas.
- Mapa de assentos e prevenção básica de reservas concorrentes.
- Persistência em ficheiros JSON com escrita temporária seguida de renomeação.
- Geração de cópia de segurança sempre que a base é alterada.

## Arquitectura

```mermaid
flowchart TD
    P[Passenger / USER] -->|HTTP JSON| API[Express API / SERVER]
    G[Administrator / ADMIN] -->|Bearer Token| API
    API --> DATA[(JSON Database)]
    API --> BACKUP[(JSON Backup)]
    SH[Shared Types / Utils] --> P
    SH --> G
```

Esta representação corresponde à implementação actual. Não existe, neste repositório, uma base de dados SQL ou NoSQL separada.

## Tecnologias

| Camada        | Tecnologias confirmadas                                               |
| ------------- | --------------------------------------------------------------------- |
| Frontend      | React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide React            |
| Mapas         | MapLibre GL; mapa esquemático SVG implementado na USER                |
| Backend       | Node.js, Express 4, TypeScript executado por `tsx`, CORS, Compression |
| Persistência  | Ficheiros JSON em `data/`; `fs` para escrita atómica                  |
| Segurança     | PBKDF2/SHA-512, tokens criptográficos, Bearer authentication          |
| Empacotamento | npm Workspaces                                                        |

Não foram encontrados scripts ou dependências de testes automatizados configurados no pacote principal.

## Estrutura do repositório

```text
mubula-tours/
├── mubula-tours_user/
│   ├── user/             # Workspace público @mubula/user
│   ├── admin/            # Workspace administrativo integrado
│   ├── shared/           # Tipos, utilitários e componentes partilhados
│   ├── server/           # API REST e motor de dados
│   ├── data/             # Base JSON e backup JSON
│   ├── docs/             # Documentação técnica
│   ├── server.ts         # Servidor Express integrado
│   └── package.json      # Scripts do monorepo
└── mubula-tours_admin/
    ├── admin/            # Distribuição autónoma da aplicação ADMIN
    ├── shared/           # Recursos partilhados desta distribuição
    └── package.json      # Workspaces da distribuição ADMIN
```

## Instalação e execução

### Pré-requisitos

- Node.js compatível com os pacotes instalados; o projecto não fixa uma versão exacta.
- npm.
- Porta `3000` disponível para o servidor integrado/API.
- Porta `3001` disponível para uma ADMIN independente.

### Monorepo integrado

```bash
cd mubula-tours_user
npm install
npm run dev
```

O servidor integrado fica disponível em `http://localhost:3000`. A rota pública serve a aplicação de passageiros e `/gestao` serve o painel administrativo integrado.

### USER autónoma

```bash
cd mubula-tours_user
npm run dev:user
```

A USER pode também ser iniciada a partir do respectivo workspace:

```bash
cd mubula-tours_user/user
npm run dev
```

### ADMIN autónoma

```bash
cd mubula-tours_user
npm run dev:admin
```

Para a distribuição separada:

```bash
cd mubula-tours_admin
npm run dev:admin
```

A configuração desta distribuição expõe Vite em `http://localhost:3001` e encaminha `/api` para `http://localhost:3000` por defeito.

### Build

```bash
cd mubula-tours_user
npm run lint
npm run build
npm run build:user
npm run build:admin
npm run build:workspaces
```

Compilações locais:

- `npm run build` gera `mubula-tours_user/dist/`.
- `npm run build:user` gera `mubula-tours_user/user/dist/`.
- `npm run build:admin` gera `mubula-tours_user/admin/dist/`.

### Variáveis de ambiente

A documentação existente confirma `VITE_API_URL` como URL opcional da API nos frontends. `BACKEND_URL` pode substituir o destino do proxy em configurações Vite autónomas. `PORT` altera a porta do servidor integrado.

Não foi encontrada uma configuração obrigatória `.env` para iniciar o servidor integrado. O ficheiro `.env.example` existente contém chaves específicas do ambiente de desenvolvimento de AI Studio, não credenciais da API central.

## Documentação adicional

- [Guia técnico](./mubula-tours_user/docs/TECHNICAL_GUIDE.md)
- [README do servidor](./mubula-tours_user/server/README.md)
- [README da USER](./mubula-tours_user/user/README.md)
- [Deployment da USER](./mubula-tours_user/user/DEPLOYMENT.md)
- [README da ADMIN integrada](./mubula-tours_user/admin/README.md)
- [Deployment da ADMIN integrada](./mubula-tours_user/admin/DEPLOYMENT.md)
- [README da distribuição ADMIN](./mubula-tours_admin/admin/README.md)
- [Deployment da distribuição ADMIN](./mubula-tours_admin/admin/DEPLOYMENT.md)

## Estado do projecto

O projecto possui implementação funcional de frontend, API REST e persistência JSON local. Existem builds existentes e documentação técnica extensa. O estado de produção, o domínio público, a disponibilidade de serviços externos e os testes de aceitação não puderam ser confirmados neste repositório.

Não foi encontrada uma suite automatizada de testes configurada no `package.json`.

## Segurança e privacidade

- Nunca publicar credenciais, tokens administrativos ou ficheiros `.env`.
- Não versionar dados pessoais reais de passageiros ou base de dados de produção.
- Não disponibilizar os ficheiros JSON de `data/` se contiverem dados reais.
- Restringir o acesso à ADMIN e às rotas protegidas por Bearer token.
- O pagamento não é processado pela aplicação; a liquidação ocorre no balcão da operadora.
- Administradores devem usar credenciais próprias e remover acessos temporários de desenvolvimento.
# Mubula_Tours
