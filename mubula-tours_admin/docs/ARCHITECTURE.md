# Arquitectura da aplicação ADMIN

## Vista de alto nível

```mermaid
flowchart TB
    subgraph Workspace[NPM Workspace]
        Admin[Admin SPA]
        Shared[Shared Package]
        Admin --> Shared
    end

    Admin -->|HTTP JSON| API[API Central]
    API -->|Persistência| Data[(Dados Operacionais)]
    Public[Aplicação Pública] --> API
```

O frontend administrativo não conhece a implementação física da persistência. Esta separação permite mudar o armazenamento sem acoplar componentes React às operações de ficheiro ou base de dados.

## Workspaces

### `@mubula/admin`

Aplicação React responsável pela experiência administrativa:

- ponto de entrada em `admin/src/main.tsx`;
- orquestração da sessão e navegação em `AdminApp.tsx`;
- ecrãs em `admin/src/components/`;
- comunicação HTTP em `admin/src/services/adminApi.ts`;
- tipos locais em `admin/src/types/adminTypes.ts`.

### `@mubula/shared`

Biblioteca de contratos e utilitários usada por diferentes aplicações do ecossistema:

- modelos de domínio;
- formatadores;
- utilitários geográficos;
- componente de mapa.

É ligada ao Admin como pacote local pelos workspaces npm da raiz.

## Fluxo de autenticação

```mermaid
sequenceDiagram
    participant U as Utilizador
    participant A as Admin SPA
    participant API as API Central

    U->>A: Introduz credenciais
    A->>API: POST /api/admin/login
    API-->>A: Administrador + token
    A->>A: Guarda token no localStorage
    A->>API: GET /api/admin/me
    API-->>A: Sessão válida
    A-->>U: Apresenta painel
```

O token é enviado no cabeçalho `Authorization: Bearer <token>` em operações protegidas.

## Fluxo de dados

```mermaid
sequenceDiagram
    participant C as Componente React
    participant S as AdminApi
    participant API as API Central

    C->>S: Solicita dados
    S->>API: HTTP + Bearer Token
    API-->>S: JSON validado pelo servidor
    S-->>C: Modelos TypeScript
    C->>C: Renderiza estado e feedback
```

A conversação ocorre em JSON; a interface não deve assumir dados confiáveis apenas porque chegaram ao navegador.

## Organização por responsabilidade

| Camada           | Responsabilidade                        |
| ---------------- | --------------------------------------- |
| Componentes      | Renderização, interação e estado visual |
| Serviço API      | Transporte HTTP e normalização de erros |
| Tipos            | Contratos de dados para TypeScript      |
| Workspace shared | Modelos e utilitários transversais      |
| Backend          | Autoridade, autorização e persistência  |

## Build e execução

Vite é usado tanto no servidor de desenvolvimento como na geração estática:

- porta local: `3001`;
- proxy `/api`: `BACKEND_URL`, por defeito `http://localhost:3000`;
- base externa opcional: `VITE_API_URL`;
- build: `admin/dist/`.

## Limites conhecidos

- Não existe backend neste snapshot.
- Não existe suite automatizada de testes confirmada.
- Algumas capacidades são descritas pela documentação técnica como destino da plataforma.
- O bypass temporário deve ser removido antes de produção.
- O portal público e a persistência não fazem parte da implementação atual verificável.

## Evolução recomendada

1. Centralizar contratos em OpenAPI ou outra especificação da API.
2. Adicionar testes de componentes e serviços com dados simulados.
3. Adicionar roles e permissões por operação no backend e frontend.
4. Substituir o armazenamento local de token por uma estratégia segura compatível com o modelo de sessão.
5. Automatizar build, lint e preview em CI.
6. Separar configuração sensível dos artefactos de build.
