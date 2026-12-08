# Relatório técnico: execução da aplicação Admin

**Data da verificação:** 03/11/2026  
**Ambiente:** macOS, Node.js v22.22.3, npm 12.2.0  
**Escopo:** instalação dos pacotes, build Vite e inicialização do frontend Admin neste workspace.

## Resumo

A primeira instalação falhou porque foi executada na raiz do repositório, que não tinha `package.json`. Ao executar a instalação em `admin/`, surgiu uma segunda falha: o npm tentou descarregar `@mubula/shared` do registry público, embora esse pacote exista apenas localmente em `shared/`. A raiz foi configurada como npm workspace contendo `admin` e `shared`; a instalação e o build passaram, e o servidor Vite iniciou em `http://localhost:3001/`. Foi também adicionado um acesso temporário dev-only para abrir a interface sem backend.

## Diagnóstico

1. `npm install` na raiz terminou com `ENOENT` ao tentar abrir `mubula-tours_admin/package.json`. Não havia manifesto npm raiz, portanto o npm não tinha um projeto para instalar.
2. `npm install` em `admin/` terminou com `E404` para `@mubula/shared@*`. O manifesto de `admin` declara esse pacote como dependência, mas o pacote não está publicado no npm. Sem workspaces declarados na raiz, o npm tratou a dependência como remota.
3. A documentação existente descrevia o projeto como monorepo com workspaces, mas faltava o manifesto que estabeleceria essa relação. Também havia comandos de build e pastas de USER/SERVER não presentes neste snapshot.

## Causa raiz

Havia uma divergência entre a arquitetura documentada e os arquivos executáveis: `admin` dependia do workspace local `shared`, mas a raiz não possuía `package.json` com a declaração `workspaces`. Isso tornava incorretos tanto instalar na raiz quanto tentar instalar `admin` como projeto independente.

## Resolução aplicada

Foi criado o `package.json` raiz com os workspaces `admin` e `shared` e os scripts:

- `npm run dev:admin`
- `npm run build:admin`
- `npm run lint:admin`

A dependência `@mubula/shared` passou a ser resolvida localmente pelo npm. Os guias de Admin foram atualizados para orientar a instalação na raiz e esclarecer que o código-fonte não é independente do workspace `shared`.

## Verificações executadas

| Verificação           | Resultado                                                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm install` na raiz | Sucesso; 78 pacotes auditados, zero vulnerabilidades reportadas. O npm avisou que o script de instalação opcional de `fsevents` foi bloqueado; isso não impediu as verificações seguintes. |
| `npm run build:admin` | Sucesso; Vite 8.3.5 transformou 1669 módulos e gerou os ficheiros em `admin/dist/`.                                                                                                        |
| `npm run dev:admin`   | Sucesso; Vite iniciou em `http://localhost:3001/`.                                                                                                                                         |
| `npm run lint:admin`  | Sucesso após adicionar a referência aos tipos de cliente Vite em `admin/src/vite-env.d.ts`.                                                                                                |
| Build de produção     | Sucesso; os valores `12345` e `__temporary-admin-session__` não aparecem no bundle gerado.                                                                                                 |

## Pendências e limites

O login temporário `12345` está ativo apenas em modo de desenvolvimento, para os nomes de utilizador `dEvelIete` e `gestor`. Ele não persiste token e não substitui autenticação real. O dashboard tentou consultar a API e recebeu `502 Bad Gateway`, porque o backend não está presente/ativo neste workspace. Os dados e operações administrativas só funcionarão quando a API estiver disponível.

O bypass é controlado pela constante `TEMP_ADMIN_PASSWORD` em `admin/src/components/AdminAuthView.tsx` e pelo marcador `TEMP_ADMIN_TOKEN` em `admin/src/services/adminApi.ts`; ambos são eliminados do bundle de produção pelo build Vite. Remova esses elementos e os ramos associados quando o acesso temporário deixar de ser necessário.

## Procedimento de execução

Na raiz do repositório:

```bash
npm install
npm run dev:admin
```

Para validar o build:

```bash
npm run build:admin
```
