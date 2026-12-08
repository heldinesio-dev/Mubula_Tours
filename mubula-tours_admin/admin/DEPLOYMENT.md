# MUBULA TOURS GESTÃO — DOCUMENTAÇÃO TÉCNICA E DE DEPLOYMENT DO ADMIN

**Ficheiro Oficial:** `admin/DEPLOYMENT.md`  
**Aplicação:** `@mubula/admin` (Mubula Tours Gestão)  
**Versão:** 1.0.0  
**Ambiente de Execução:** npm Workspace (`admin` + `shared`)
**Porta Padrão Local:** `3001`  
**Data da Documentação:** Março de 2026

---

## 1. Apresentação do ADMIN

> **Estado do repositório:** o código-fonte do Admin é um workspace deste monorepo e depende de `../shared`. Para instalar e compilar, são necessários o `package.json` da raiz e ambos os diretórios. Apenas o bundle gerado em `admin/dist/` pode ser publicado como aplicação estática independente.

### 1.1. O Que É a Aplicação

O **Mubula Tours Gestão (ADMIN)** é uma Single Page Application (SPA) privada, desenvolvida em **React 19**, **TypeScript** e **Tailwind CSS v4**, concebida especificamente para a administração operacional do sistema de transportes rodoviários interprovinciais de Angola da Mubula Tours.

### 1.2. Finalidade e Responsabilidades

A aplicação destina-se exclusivamente a **gestores de tráfego** e **super administradores** autorizados. As suas responsabilidades englobam:

1. **Dashboard Operacional:** Visualização de KPIs consolidados em tempo real (total de reservas, passageiros ativos, receita global estimada em Kwanzas, rotas operacionais e taxas de ocupação).
2. **Controlo Técnico de Assentos da Frota:** Inspeção visual de autocarros (esquema 44 lugares em disposição 2x2), identificação de passageiros por assento e capacidade de bloqueio/desbloqueio operacional de assentos com gravação no servidor.
3. **Gestão de Reservas de Passageiros:** Consulta de reservas públicas, pesquisa multicritério (por código `MUB-XX-YY-XXXX`, nome, número do Bilhete de Identidade ou telefone), verificação presencial de embarque no terminal e cancelamento assistido com registo de motivo.
4. **Catálogo de Rotas e Horários:** Registo, edição, publicação e desativação de rotas interprovinciais entre as 21 províncias de Angola, com cálculo automático de distâncias e horários diários de saída.
5. **Tarifários Oficiais e Transportadoras:** Gestão das 6 operadoras credenciadas (MACON, SGO, TURA, ANGO-AUSTRAL, TCUL, Huíla Express), com ajuste direto da tarifa base por quilómetro (`rate` em Kz/km) e atualização dos contactos dos terminais.
6. **Divisão Político-Administrativa:** Consulta das 21 províncias de Angola e mais de 150 municípios associados.
7. **Auditoria e Cópias de Segurança:** Histórico imutável de todas as intervenções administrativas e descarregamento em 1 clique de cópias integrais da base de dados em formato JSON.

### 1.3. Relação com USER e SERVER

- **Relação com o USER (Bilheteira):** Total desacoplamento e isolamento de código. O ADMIN não importa ficheiros do USER e o USER não importa ficheiros do ADMIN. O ADMIN não possui referências públicas de bilheteira nem processa compras de passageiros diretamente.
- **Relação com o SERVER (Backend Central):** O ADMIN funciona como um cliente HTTP/REST estrito. Não acede diretamente ao sistema de ficheiros da base de dados nem executa regras de negócio críticas localmente; todos os dados e permissões são validados pelo SERVER via cabeçalho `Authorization: Bearer <token>`.

### 1.4. Operações Autónomas vs Operações Dependentes da API Central

- **Operações Autónomas (No Cliente):**
  - Renderização da interface gráfica, navegação entre abas e modais.
  - Filtragem e ordenação local de tabelas em memória.
  - Validação sintática de formulários (comprimento de palavras-passe, tipos numéricos).
  - Gestão de estado e persistência local da chave de sessão em `localStorage` (`mubula_admin_token`).
- **Operações Dependentes da API Central:**
  - Início de sessão (`POST /api/admin/login`) e verificação de integridade do token (`GET /api/admin/me`).
  - Todas as leituras e gravações de províncias, rotas, tarifas de operadoras e reservas.
  - Bloqueio e desbloqueio de assentos em autocarros (`POST /api/admin/seats/toggle-block`).
  - Registo de ações na trilha de auditoria e exportação de backups JSON.

---

## 2. Estrutura Completa de Pastas e Ficheiros

A árvore física atual da pasta `admin/` é a seguinte:

```text
admin/
├── index.html                     # Entry point HTML do Admin (com tags de segurança e ícones locais)
├── package.json                   # Dependências e scripts do pacote @mubula/admin
├── tsconfig.json                  # Configuração do compilador TypeScript para o workspace Admin
├── vite.config.ts                 # Configuração do Vite, Tailwind CSS v4, proxy /api e aliases
├── README.md                      # Resumo operacional rápido do módulo
├── DEPLOYMENT.md                  # Este documento técnico oficial e definitivo
├── public/                        # Recursos estáticos dedicados e independentes da aplicação
│   ├── favicon.ico                # Ícone do navegador
│   ├── apple-touch-icon.png       # Ícone para dispositivos Apple
│   ├── manifest.json              # Metadados de aplicação web
│   ├── mubula-tours.html          # Ficheiro de marca estático
│   ├── assets/                    # Subdiretório de ficheiros estáticos
│   │   └── aistudio/              # Imagens e materiais visuais
│   └── brand/                     # Identidade visual completa da Mubula Tours (31 ficheiros)
│       ├── emblem-square.webp     # Emblema oficial utilizado no Login e Topbar (WebP leve)
│       ├── emblem-square.png      # Emblema oficial PNG (fallback de alta fidelidade)
│       ├── emblem-circle.webp     # Emblema circular alternativo
│       ├── emblem-circle.png
│       ├── emblem-badge-dark.png  # Emblema com acabamento escuro
│       ├── emblem-transparent.png # Emblema com fundo transparente
│       ├── logo-full.webp         # Logótipo horizontal completo
│       ├── logo-full.png
│       ├── logo-full-transparent.png
│       ├── logo-original.jpg
│       ├── favicon-16x16.png
│       ├── favicon-32x32.png
│       ├── favicon-48x48.png
│       ├── icon-16.png / icon-32.png / icon-48.png / icon-64.png / icon-180.png / icon-192.png / icon-512.png
│       └── icon-maskable-512.png
└── src/
    ├── main.tsx                   # Ponto de montagem React (DOM root)
    ├── index.css                  # Folha de estilo global com importação Tailwind CSS (@import "tailwindcss";)
    ├── AdminApp.tsx               # Componente raiz da gestão (autenticação, abas, cabeçalho e roteamento)
    ├── components/                # Componentes visuais das abas administrativas
    │   ├── AdminAuthView.tsx      # Formulário de início de sessão com validação e feedback de erro
    │   ├── AdminDashboardView.tsx # Dashboard com cartões de KPIs e gráficos de ocupação
    │   ├── AdminSeatsView.tsx     # Visualizador da cabine de 44 lugares e controlo de bloqueios
    │   ├── AdminBookingsView.tsx  # Tabela de reservas, filtros por operadora e cancelamento
    │   ├── AdminRoutesView.tsx    # Formulário e listagem de rotas interprovinciais ativas
    │   ├── AdminCompaniesView.tsx # Tabela de transportadoras e edição de tarifas em Kz/km
    │   ├── AdminProvincesView.tsx # Consulta das 21 províncias e municípios de Angola
    │   └── AdminAuditLogsView.tsx # Histórico de auditoria operacional e botão de backup JSON
    ├── services/
    │   └── adminApi.ts            # Camada de comunicação HTTP REST com Bearer Token e VITE_API_URL
    └── types/
        └── adminTypes.ts          # Contratos TypeScript exclusivos do Admin (AdminUser, AuditLogEntry, DashboardStats)
```

---

## 3. Classificação dos Ficheiros

| Ficheiro / Diretório       | Finalidade                                                          | Categoria       | Pode Eliminar? | Consequência se for Eliminado                                                   |
| -------------------------- | ------------------------------------------------------------------- | --------------- | -------------- | ------------------------------------------------------------------------------- |
| `package.json`             | Metadados do pacote, dependências e scripts npm                     | **Essencial**   | **Não**        | Torna impossível instalar dependências (`npm install`) e compilar a aplicação.  |
| `vite.config.ts`           | Configura servidor dev, porta 3001, proxy `/api` e Tailwind v4      | **Essencial**   | **Não**        | O Vite falha ao iniciar, não resolve `@mubula/shared` e perde estilos Tailwind. |
| `tsconfig.json`            | Regras do compilador TypeScript e resolução de módulos              | **Essencial**   | **Não**        | A verificação de tipos `tsc --noEmit` falha; podem ocorrer erros de compilação. |
| `index.html`               | Ponto de entrada HTML do navegador com container `<div id="root">`  | **Essencial**   | **Não**        | O navegador não encontra o ponto de montagem e o ecrã fica em branco.           |
| `src/main.tsx`             | Inicializa o React 19 através de `createRoot`                       | **Essencial**   | **Não**        | A aplicação não é inicializada no DOM.                                          |
| `src/index.css`            | Importa a biblioteca Tailwind CSS (`@import "tailwindcss";`)        | **Essencial**   | **Não**        | Toda a interface perde estilização e formatação visual.                         |
| `src/AdminApp.tsx`         | Orquestrador principal da área administrativa e controlo de sessão  | **Essencial**   | **Não**        | O painel administrativo deixa de existir.                                       |
| `src/components/*`         | Ecrãs das 8 áreas operacionais (Dashboard, Assentos, Rotas, etc.)   | **Essencial**   | **Não**        | Cada aba eliminada deixará de renderizar e causará erro de compilação.          |
| `src/services/adminApi.ts` | Comunicação HTTP com o SERVER (login, reservas, tarifas, auditoria) | **Essencial**   | **Não**        | A aplicação perde a capacidade de comunicar com a API central.                  |
| `src/types/adminTypes.ts`  | Tipos TypeScript da área de gestão                                  | **Essencial**   | **Não**        | Ocorre erro de compilação TypeScript em múltiplos componentes.                  |
| `public/brand/*`           | 31 logótipos e emblemas oficiais em WebP e PNG                      | **Essencial**   | **Não**        | As imagens e logótipos da marca ficam quebrados (ícones de imagem partida).     |
| `public/favicon.ico`       | Favicon exibido no separador do navegador                           | **Essencial**   | **Não**        | O navegador apresenta erro 404 ao solicitar o favicon.                          |
| `dist/`                    | Diretório gerado pela compilação de produção (`vite build`)         | **Regenerável** | **Sim**        | Nenhum dano permanente; pode ser recriado executando `npm run build`.           |
| `node_modules/`            | Dependências de terceiros instaladas                                | **Regenerável** | **Sim**        | Nenhum dano permanente; basta executar `npm install` para restaurar.            |
| `README.md`                | Resumo de utilização do módulo                                      | **Opcional**    | **Sim**        | Não afeta o código nem a execução do sistema.                                   |
| `DEPLOYMENT.md`            | Documentação técnica oficial e definitiva (este ficheiro)           | **Opcional**    | **Não**        | Perda do guia técnico de referência e manutenção do módulo.                     |

---

## 4. Requisitos da Máquina

### 4.1. Requisitos de Software

- **Sistema Operativo:** Linux (Ubuntu 20.04+, Debian 11+, RHEL 8+), macOS (12.0+) ou Windows 10/11 (com PowerShell ou WSL2).
- **Node.js:** Vite 8 requer Node.js `20.19+` ou `22.12+` (ou uma versão posterior compatível).
- **npm:** Versão com suporte a workspaces; npm 7 ou posterior.
- **Navegador Web:** Qualquer navegador moderno com suporte a ES Modules (Google Chrome 90+, Mozilla Firefox 88+, Microsoft Edge 90+, Safari 14+).

### 4.2. Requisitos de Rede e Firewall

- **Porta Local:** Porta TCP `3001` livre para o servidor de desenvolvimento Vite (ou porta `80`/`443` se servido via NGINX em produção).
- **Acesso ao Servidor Backend:** A máquina que executa o ADMIN deve ter conectividade de rede com o SERVER através da porta do backend (ex: porta `3000` em desenvolvimento local, ou `https://api.mubulatours.ao` em produção).
- **Protocolo de Comunicação:** HTTP/HTTPS padrão com suporte a JSON e cabeçalho `Authorization: Bearer <token>`.

---

## 5. Preparação e Execução Numa Máquina Completamente Nova

Siga rigorosamente este procedimento passo a passo para colocar o ADMIN a funcionar numa máquina virgem:

### Passo 1: Instalar o Node.js na Nova Máquina

Confirme se o Node.js e o npm estão instalados abrindo o terminal:

```bash
node -v   # Deve retornar v18.x, v20.x ou v22.x
npm -v    # Deve retornar v9.x ou v10.x
```

Se não estiverem instalados, faça o download da versão LTS em [https://nodejs.org](https://nodejs.org).

### Passo 2: Transferir as Pastas Necessárias

Para instalar e compilar o código-fonte, copie para a nova máquina:

1. A pasta **`admin/`** (com todos os seus ficheiros e a subpasta `public/`).
2. A pasta **`shared/`**, no mesmo nível de `admin/`, dependência local `@mubula/shared`.
3. O **`package.json`** e o **`package-lock.json`** da raiz, que declaram e resolvem os workspaces npm.

A árvore na nova máquina deve ficar assim:

```text
mubula-gestao/
├── package.json
├── package-lock.json
├── admin/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
└── shared/
    ├── src/
    └── package.json
```

### Passo 3: Entrar na Raiz do Monorepo

```bash
cd mubula-gestao
```

### Passo 4: Instalar as Dependências dos Workspaces

```bash
npm install
```

O npm instala as dependências de `admin` e `shared` e liga `@mubula/shared` ao pacote local. Não omita o manifesto da raiz.

### Passo 5: Configurar o Endereço da API Central

Crie o ficheiro `.env` dentro da pasta `admin/`:

```bash
# Na pasta admin/
touch .env
```

Abra o ficheiro `.env` e defina o endereço onde o SERVER está em execução:

```env
# Se o SERVER estiver a correr na mesma máquina:
VITE_API_URL=http://localhost:3000/api

# Se o SERVER estiver noutra máquina da rede local (ex: IP 192.168.1.100):
# VITE_API_URL=http://192.168.1.100:3000/api

# Se o SERVER estiver publicado na nuvem/produção:
# VITE_API_URL=https://api.mubulatours.ao/api
```

### Passo 6: Iniciar a Aplicação

Na raiz do monorepo, execute:

```bash
npm run dev:admin
```

Saída esperada no terminal:

```text
  VITE v8.3.x  ready in 250 ms

  ➜  Local:   http://localhost:3001/
  ➜  Network: http://192.168.1.50:3001/
  ➜  press h + enter to show help
```

### Passo 7: Aceder e Autenticar um Gestor

1. Abra o navegador em `http://localhost:3001`.
2. O sistema apresentará o ecrã seguro **MUBULA TOURS GESTÃO** com o logótipo oficial.
3. Insira as credenciais autorizadas de gestão:
   - **Utilizador:** `dEvelIete` (Super Administrador) ou `gestor` (Gestor Operacional).
   - **Palavra-passe:** Insira a palavra-passe atribuída pelo sistema ao gestor.
4. Clique em **Entrar na Área de Gestão**.

### Passo 8: Confirmar a Comunicação com o Servidor

Ao iniciar sessão com sucesso:

- O token Bearer é guardado em `localStorage`.
- O dashboard carrega as estatísticas consolidadas provenientes de `GET /api/admin/dashboard`.
- Os cartões de indicadores (Províncias, Rotas Ativas, Operadoras, Reservas Totais) exibirão números reais.

---

## 6. Variáveis de Ambiente

O ADMIN suporta as seguintes variáveis de ambiente:

| Variável       | Finalidade                                                                                  | Obrigatória? | Valor Padrão (Fallback)           | Exemplo Seguro                   | Onde Obter o Valor                                    | Contém Segredos?                       |
| -------------- | ------------------------------------------------------------------------------------------- | ------------ | --------------------------------- | -------------------------------- | ----------------------------------------------------- | -------------------------------------- |
| `VITE_API_URL` | Define a URL base dos endpoints REST do backend central                                     | Não          | `'/api'` (utiliza proxy relativo) | `https://api.mubulatours.ao/api` | Endereço do servidor onde o `server.ts` está a correr | **Não** (pública no bundle do cliente) |
| `BACKEND_URL`  | Utilizada pelo `admin/vite.config.ts` para redirecionar pedidos de proxy em desenvolvimento | Não          | `'http://localhost:3000'`         | `http://192.168.1.100:3000`      | IP ou nome do host do servidor backend local          | **Não**                                |

> **Nota de Segurança Arquitetural:** O ADMIN é uma aplicação estática de cliente. **Nunca** coloque chaves secretas de base de dados, senhas de hash PBKDF2 ou chaves de serviço no ficheiro `.env` do ADMIN.

---

## 7. Scripts e Comandos Disponíveis

Na raiz do monorepo estão disponíveis os atalhos abaixo. Os comandos locais do workspace só devem ser usados depois de instalar pela raiz.

```bash
# Desenvolvimento (porta 3001)
npm run dev:admin

# Compilação: gera admin/dist/
npm run build:admin

# Verificação de tipos
npm run lint:admin
```

Dentro de `admin/`, após `npm install` na raiz, também existem estes comandos:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

---

## 8. Dependência do SERVER (Backend Central)

### 8.1. Como o ADMIN Encontra o Servidor

1. O ficheiro `admin/src/services/adminApi.ts` lê:
   ```typescript
   const API_BASE =
     (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ||
     "/api";
   ```
2. Se `VITE_API_URL` estiver preenchida (ex: `https://api.mubulatours.ao/api`), todos os pedidos são endereçados diretamente para essa URL.
3. Se não estiver preenchida, o pedido vai para `/api/...` e é resolvido pelo proxy configurado no `vite.config.ts` (apontando para o `BACKEND_URL`).

### 8.2. Mecanismo de Autenticação e Envio de Operações

- No login, o SERVER gera um token criptográfico hexadecimal de 64 caracteres com validade de 24 horas (`db.ts -> generateToken()`).
- O ADMIN recebe o token e armazena-o em `localStorage.getItem('mubula_admin_token')`.
- Em todas as chamadas seguintes, o ADMIN injeta o cabeçalho HTTP:
  ```http
  Authorization: Bearer <token>
  ```
- O middleware `requireAdmin` do SERVER valida o token em memória antes de autorizar a operação.

### 8.3. O Que Acontece se o Servidor Estiver Indisponível?

- O ecrã de início de sessão apresentará a mensagem: `Falha de ligação ao servidor central. Verifique a rede.`
- O utilizador não conseguirá autenticar-se.
- Se a sessão já estava aberta e o servidor cair, qualquer tentativa de guardar dados (ex: alterar tarifa ou cancelar reserva) apresentará um alerta visual em banner vermelho com a indicação de erro e não corromperá dados locais.

---

## 9. Distribuição e Transferência Limpa

Para transportar o ADMIN para outra máquina ou repositório:

### O Que Deve Ser Incluído:

- `package.json` e `package-lock.json` da raiz
- `admin/package.json`
- `admin/vite.config.ts`
- `admin/tsconfig.json`
- `admin/index.html`
- `admin/public/` (com todos os logótipos e imagens)
- `admin/src/` (todo o código fonte)
- `shared/` (com `shared/src/` e `shared/package.json`)

### O Que DEVE Ficar de Fora:

- `admin/node_modules/` (deve ser reinstalado com `npm install`)
- `admin/dist/` (deve ser reconstruído com `npm run build`)
- `.env` ou `.env.local` (deve ser configurado de acordo com o IP da nova máquina)
- Ficheiros `.DS_Store` ou logs de sistema.

---

## 10. Resolução de Problemas Frequentes

### Problema 1: Imagens ou logótipos não aparecem no ecrã de login

- **Causa:** A pasta `admin/public/` não foi transferida ou o Vite está a apontar para outra raiz.
- **Solução:** Verifique se a pasta `admin/public/brand/emblem-square.webp` existe. O `vite.config.ts` serve nativamente o conteúdo de `admin/public/` na raiz web.

### Problema 2: Erro "Cannot find module '@mubula/shared'"

- **Causa:** `shared/` ou o `package.json` de workspaces da raiz está ausente, ou as dependências ainda não foram instaladas pela raiz.
- **Solução:** Confirme que `admin/` e `shared/` são irmãos, volte à raiz, execute `npm install` e inicie com `npm run dev:admin`.

### Problema 3: `npm install` responde `ENOENT` para `package.json`

- **Causa:** O comando foi executado numa pasta sem `package.json`.
- **Solução:** Execute a instalação na raiz que contém `package.json` e `package-lock.json`.

### Problema 4: `npm install` responde `E404` para `@mubula/shared`

- **Causa:** O pacote é local e não existe no registry público. Sem a declaração de workspaces na raiz, o npm tenta descarregá-lo como dependência publicada.
- **Solução:** Não instale `admin` isoladamente. Use o manifesto raiz com os workspaces `admin` e `shared`, e execute `npm install` na raiz.

### Problema 5: Erro 401 Unauthorized constante ao tentar efetuar operações

- **Causa:** O token guardado no navegador expirou (tokens duram 24h) ou o servidor backend foi reiniciado e perdeu a tabela transitória de sessões em memória.
- **Solução:** Clique no botão **Terminar Sessão** no topo direito e introduza novamente o utilizador e a palavra-passe para gerar um novo token ativo.

### Problema 6: Erro de CORS ("Cross-Origin Request Blocked")

- **Causa:** O ADMIN está a correr num domínio diferente da API e o backend não tem o middleware `cors()` ativo.
- **Solução:** No `server.ts`, o middleware `cors()` já está instalado. Certifique-se de que o backend central está ativo e que o valor em `VITE_API_URL` aponta exatamente para a porta correta da API.
