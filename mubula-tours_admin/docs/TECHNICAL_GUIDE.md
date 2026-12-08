# MUBULA TOURS — GUIA TÉCNICO DE ARQUITETURA, OPERAÇÃO E EVOLUÇÃO

**Ficheiro Oficial:** `docs/TECHNICAL_GUIDE.md`  
**Plataforma:** Mubula Tours (Transportes Interprovinciais de Angola)  
**Versão da Arquitetura:** 2.0.0 (Workspaces Desacoplados + Backend Central)  
**Data da Documentação:** Março de 2026

---

## 1. Visão Geral da Arquitetura

O **Mubula Tours** é uma plataforma concebida para modernizar a bilheteira e a gestão operacional de transportes rodoviários de passageiros em Angola.

> **Estado verificado deste workspace (03/11/2026):** estão presentes `admin/`, `shared/` e `docs/`, além do `package.json` raiz com os workspaces `admin` e `shared`. As pastas `user/`, `server/`, `data/` e os respetivos serviços não estão presentes neste snapshot. Os detalhes de USER, SERVER e persistência abaixo são referências da arquitetura pretendida, não confirmação de implementação. O código frontend de ADMIN está presente; a integração com a API não foi validada.

O desenho de arquitetura de destino descreve estas unidades; neste workspace, apenas ADMIN e SHARED têm código disponível:

1. **USER (`@mubula/user`):** Aplicação pública de consulta, comparação de tarifas e emissão de reservas gratuitas para passageiros. Funciona como uma Single Page Application (SPA) estática com recursos de Progressive Web App (PWA).
2. **ADMIN (`@mubula/admin`):** Aplicação privada de administração de frotas, rotas, tarifas de operadoras, controlo técnico de assentos e auditoria. Funciona como uma SPA autenticada.
3. **SERVER (`server/` + `server.ts`):** Servidor central em Node.js e Express, responsável pela API REST, validação criptográfica de credenciais, emissão de sessões, autorização por tokens, persistência atómica de dados e conformidade legal de privacidade.
4. **SHARED (`@mubula/shared`):** Biblioteca transversal que centraliza os tipos canónicos de domínio TypeScript, formatadores monetários em Kwanzas (Kz), utilitários geodésicos e motores de mapas neutros.

### 1.1. Diagrama de Referência (não verificado neste workspace)

```text
┌─────────────────────────────────────────────────────────┐       ┌─────────────────────────────────────────────────────────┐
│              APLICAÇÃO 1: USER (BILHETEIRA)             │       │               APLICAÇÃO 2: ADMIN (GESTÃO)               │
│               Pacote npm: @mubula/user                  │       │                Pacote npm: @mubula/admin                │
│  - Domínio Produção: https://mubulatours.ao             │       │  - Domínio Produção: https://gestao.mubulatours.ao      │
│  - Porta Local: 3000                                    │       │  - Porta Local: 3001                                    │
│  - Pública (Sem autenticação obrigatória)               │       │  - Privada (Autenticação Bearer Token obrigatória)      │
│  - Cache local inteligente (localStorage com TTL)       │       │  - Sem cache de dados operacionais (tempo real)         │
│  - Modo Económico Padrão (0 MB de dados móveis)         │       │  - Dashboard de métricas, bloqueio de assentos, rotas   │
└────────────────────────────┬────────────────────────────┘       └────────────────────────────┬────────────────────────────┘
                             │                                                                 │
                             │ Pedidos HTTP / JSON (Públicos)                                  │ Pedidos HTTP / JSON com Bearer Token
                             │ (provinces, routes, trips, reserve)                             │ (admin/dashboard, seats/block, backup)
                             ▼                                                                 ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                              SERVER: BACKEND CENTRAL (Express)                                            │
│                                                   Porta Central Padrão: 3000                                              │
│                                                                                                                           │
│  - Middlewares Defensivos: CORS, Gzip/Brotli Compression, Security Headers (NoSniff, SameOrigin)                          │
│  - Rate Limiters: loginLimiter (5/15m), reservationLimiter (12/1h), lookupLimiter (30/15m)                                │
│  - Higienização e Privacidade: sanitizeText (anti-XSS), maskPersonalData (Lei n.º 22/11 de Proteção de Dados de Angola)    │
│  - Autenticação e Sessões: PBKDF2 (100k iterações SHA-512 + salts individuais) + Tokens de 64 caracteres hexadecimais    │
│  - Middleware de Autorização: requireAdmin (validação de token em memória)                                                │
└─────────────────────────────────────────────────────────────┬─────────────────────────────────────────────────────────────┘
                                                              │
                                                              │ Escrita Atómica (.tmp -> fs.renameSync)
                                                              │ Cópia Espelho de Segurança Contínua
                                                              ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                            CAMADA DE PERSISTÊNCIA CENTRALIZADA                                            │
│                                                                                                                           │
│  - Ficheiro Vivo: data/mubula_database.json (Províncias, Operadoras, Rotas, Reservas, Assentos, Administradores, Logs)   │
│  - Cópia de Segurança: data/mubula_backup_latest.json (Gerada automaticamente em cada alteração)                          │
│  - Abstração de Dados: Classe Database (db.ts) com métodos atómicos preparados para transição para Firebase / Cloud SQL   │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Responsabilidades e Limites de Cada Unidade

Para garantir a estabilidade do sistema e impedir fugas de dados ou falhas de segurança, os limites de cada unidade foram rigidamente definidos:

### 2.1. O Que Pertence ao USER

- Apresentar o catálogo de viagens aos cidadãos de forma rápida, acessível e com consumo mínimo de dados.
- Permitir pesquisa de rotas por província de origem e destino.
- Apresentar o mapa de autocarro (44 assentos) e recolher dados do passageiro.
- Emitir comprovativo de reserva (Voucher) e permitir partilha no WhatsApp.
- Permitir consulta pública de reservas existentes com dados confidenciais mascarados.
- Funcionar offline com catálogos armazenados em cache local (`localStorage`).

### 2.2. O Que Pertence ao ADMIN

- Exibir métricas e indicadores de desempenho consolidados para a gestão.
- Permitir bloquear assentos tecnicamente avariados ou reservados offline no balcão.
- Consultar a listagem completa de passageiros com dados reais para conferência presencial no terminal.
- Atualizar tarifas oficiais em Kwanzas por quilómetro (`rate` em Kz/km), que refletem de imediato no preço público.
- Criar, editar e suspender rotas interprovinciais.
- Auditar todas as alterações administrativas com registo de data, autor e endereço.
- Descarregar cópias de segurança JSON completas do sistema.

### 2.3. O Que Pertence ao SERVER

- Ser a **única autoridade da verdade** para dados de viagens, preços, disponibilidade de assentos e utilizadores.
- Validar se um assento está livre antes de gravar qualquer reserva (bloqueio de concorrência atómico).
- Validar palavras-passe com PBKDF2 e emitir tokens de sessão criptográficos.
- Garantir que o passageiro comum nunca tem acesso a dados privados de outros passageiros (Lei n.º 22/11).
- Garantir a persistência atómica em disco sem corrupção de ficheiros.

### 2.4. O Que NÃO Deve Ser Implementado em Cada Unidade

- **No USER:** Nunca colocar credenciais administrativas, botões de login de administradores, endpoints de alteração de preços ou visualização de dados não mascarados de terceiros.
- **No ADMIN:** Nunca colocar fluxos de reserva para passageiros finais, dependências de estilo do portal público ou chamadas diretas a ficheiros da base de dados sem passar pela API.
- **No SERVER:** Nunca incorporar lógica visual ou acoplamento a componentes React; o servidor deve limitar-se a fornecer a API REST e servir os ficheiros estáticos quando solicitado.

---

## 3. Estrutura Geral do Projeto

A estrutura atualmente presente neste workspace é um **Monorepo npm** com dois workspaces. A árvore abaixo representa os ficheiros existentes; `user/` e `server/` são omitidos porque não estão disponíveis neste snapshot:

```text
mubula-tours_admin/
├── admin/                         # Workspace @mubula/admin
├── shared/                        # Workspace @mubula/shared
├── docs/                          # Documentação
├── package.json                   # Workspaces admin/shared e scripts raiz
└── package-lock.json              # Lockfile npm da raiz
```

---

## 4. Tecnologias Utilizadas

| Tecnologia                     | Versão declarada | Pacote presente   | Função                                                 |
| ------------------------------ | ---------------- | ----------------- | ------------------------------------------------------ |
| **React / React DOM**          | ^19.0.1          | `admin`, `shared` | Interface do Admin e componentes partilhados.          |
| **Vite**                       | ^8.3.0           | `admin`           | Servidor de desenvolvimento e build estático do Admin. |
| **TypeScript**                 | ^7.0.2           | `admin`, `shared` | Verificação de tipos.                                  |
| **Tailwind CSS / plugin Vite** | ^4.3.3           | `admin`           | Estilos e integração com Vite.                         |
| **Lucide React**               | ^0.546.0         | `admin`, `shared` | Ícones da interface.                                   |
| **MapLibre GL**                | ^6.14.0          | `shared`          | Componente de mapa partilhado.                         |

Não há manifestos de USER ou SERVER neste workspace; as respetivas tecnologias e versões não são verificáveis aqui.

---

> **Nota de escopo:** as secções 5 a 14 descrevem a arquitetura de destino e não foram verificadas contra código USER/SERVER neste workspace.

## 5. Funcionamento Interno do USER (Referência não verificada)

### 5.1. Ponto de Entrada e Fluxo de Execução

1. O navegador carrega `user/index.html`.
2. O ficheiro invoca `/src/main.tsx`, que executa `createRoot(document.getElementById('root')!)`.
3. O componente `PassengerApp.tsx` é montado e inicia o ciclo de vida:
   - Invoca `UserApi.getProvinces()`, `UserApi.getCompanies()` e `UserApi.getRoutes()`.
   - Verifica primeiro se os dados existem no `localStorage` e se o TTL ainda é válido.
   - Apresenta a grelha de pesquisa de rotas e o mapa esquemático vetorial SVG nacional (consumo zero de dados).

### 5.2. Fluxo de Seleção e Reserva de Viagem

1. O passageiro escolhe a província de partida (Origem) e de chegada (Destino).
2. A lista de rotas correspondentes é exibida com as opções das várias transportadoras (MACON, SGO, etc.), o tempo estimado e a tarifa oficial calculada em Kwanzas (`distância * rate * distanceFactor`).
3. Ao clicar em **Ver Assentos**, abre-se o componente `SeatSelectionModal.tsx`:
   - Faz uma requisição ao vivo `GET /api/trips/seats?routeId=...&companyId=...&date=...&time=...`.
   - Renderiza os 44 assentos do autocarro em disposição 2x2.
   - O passageiro seleciona um assento livre (verde).
   - Preenche o formulário com Nome Completo, Número do B.I. e Contacto Telefónico (com validação estrita de 9 dígitos).
4. Ao submeter, envia `POST /api/reservations`.
5. O servidor valida a concorrência e retorna o objeto `Booking` com o Código de Referência único (`MUB-LA-BG-8412`).
6. O modal `ReservationVoucherModal.tsx` abre-se automaticamente, permitindo descarregar o voucher, imprimir ou partilhar diretamente via WhatsApp com formatação pronta.

---

## 6. Funcionamento Interno do ADMIN (Gestão)

### 6.1. Ponto de Entrada e Autenticação

1. O navegador carrega `admin/index.html` e executa `admin/src/main.tsx`.
2. O componente `AdminApp.tsx` verifica se existe um token guardado em `localStorage.getItem('mubula_admin_token')`:
   - Se existir, executa `AdminApi.verifySession(token)` (`GET /api/admin/me`). Se válido, abre diretamente o painel.
   - Se não existir ou for inválido, exibe o componente `AdminAuthView.tsx`.
3. No `AdminAuthView.tsx`, o gestor insere utilizador e senha.
4. É enviado `POST /api/admin/login`. O servidor valida com PBKDF2 e devolve um token de sessão de 24 horas.

### 6.2. Fluxo de uma Operação Administrativa (Ex: Atualizar Tarifa)

1. Na aba **Tarifas & Operadoras** (`AdminCompaniesView.tsx`), o gestor altera a tarifa base de uma transportadora (ex: MACON de 25 Kz/km para 26 Kz/km).
2. O gestor clica em **Guardar Tarifa**.
3. O serviço `AdminApi.updateCompanyRate(companyId, rate, token)` envia:
   ```http
   PUT /api/admin/companies/macon/rate
   Authorization: Bearer <token>
   Content-Type: application/json
   Body: { "rate": 26 }
   ```
4. O servidor valida o token através do middleware `requireAdmin`.
5. O método `db.updateCompanyRate('macon', 26, 'dEvelIete')`:
   - Atualiza o registo em memória.
   - Cria um registo na trilha de auditoria (`AuditLogEntry`).
   - Grava atomicamente no disco através de `persistSync()` (`.tmp` seguido de `renameSync`).
   - Gera uma cópia em `data/mubula_backup_latest.json`.
6. O backend responde com sucesso (código 200).
7. Na próxima consulta do USER (ou quando a cache expirar), os preços de todas as viagens da MACON passam imediatamente a refletir a nova tarifa de 26 Kz/km.

---

## 7. Funcionamento Interno do SERVER (Backend)

### 7.1. Inicialização do Servidor (`server.ts`)

1. Carrega variáveis de ambiente e configura a porta (padrão `3000`).
2. Regista os cabeçalhos defensivos de segurança (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`).
3. Ativa o middleware de compressão HTTP Gzip/Brotli (`compression`) para reduzir o tráfego de dados.
4. Ativa o parser JSON e URL-encoded com limite defensivo de 10 MB.
5. Regista as rotas da API em `/api` via `apiRouter`.
6. Configura o serviço de ficheiros estáticos da pasta `public/` com cabeçalho de cache de 30 dias para imagens e logótipos.
7. Em modo de desenvolvimento, monta os middlewares do Vite; em modo de produção, serve os ficheiros estáticos pré-compilados da pasta `dist/`.

### 7.2. Camada de Segurança Criptográfica (`server/db.ts`)

- **Derivação de Palavra-passe:** Utiliza `crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512')`.
- **Prevenção de Ataques de Temporização:** Utiliza `crypto.timingSafeEqual` para comparar hashes hexadecimais, garantindo que o tempo de verificação é constante e não vaza informação aos atacantes.
- **Tokens de Sessão:** Gerados com 32 bytes aleatórios (`crypto.randomBytes(32).toString('hex')` = 64 caracteres hexadecimais).

### 7.3. Persistência Atómica em Disco

Para eliminar qualquer risco de base de dados corrompida por quebra de energia ou falha do processo durante a escrita, a classe `Database` utiliza o seguinte algoritmo em `persistSync()`:

```typescript
const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
fs.writeFileSync(tempFile, JSON.stringify(dbState), "utf-8");
fs.renameSync(tempFile, DB_FILE);
fs.writeFileSync(BACKUP_FILE, JSON.stringify(dbState), "utf-8");
```

O comando `fs.renameSync` é uma operação atómica a nível do sistema operativo: ou o ficheiro antigo é completamente substituído pelo novo, ou permanece intacto. Nunca fica num estado intermédio corrompido.

---

## 8. Contratos Oficiais da API REST

A tabela a seguir documenta todos os endpoints da plataforma Mubula Tours:

| Método   | Caminho do Endpoint                  | Autenticação | Rate Limit | Parâmetros / Corpo de Entrada                                                                                                                                           | Resposta com Sucesso                                                           | Códigos de Erro Possíveis                                                                          |
| -------- | ------------------------------------ | ------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/health`                        | Não          | Nenhum     | Nenhum                                                                                                                                                                  | `{ status: 'online', service: 'Mubula Tours API Central' }`                    | 500                                                                                                |
| `GET`    | `/api/provinces`                     | Não          | Nenhum     | Nenhum                                                                                                                                                                  | `{ success: true, count: 21, data: Province[] }`                               | 500                                                                                                |
| `GET`    | `/api/companies`                     | Não          | Nenhum     | Nenhum                                                                                                                                                                  | `{ success: true, count: 6, data: TransportCompany[] }`                        | 500                                                                                                |
| `GET`    | `/api/routes`                        | Não          | Nenhum     | Nenhum                                                                                                                                                                  | `{ success: true, count: N, data: RouteItem[] }`                               | 500                                                                                                |
| `GET`    | `/api/trips/seats`                   | Não          | Nenhum     | Query: `routeId`, `companyId`, `date`, `time`                                                                                                                           | `{ success: true, tripKey, availableCount, seats: SeatInfo[] }`                | 400 (parâmetros em falta), 500                                                                     |
| `POST`   | `/api/reservations`                  | Não          | 12/hora    | JSON: `routeId`, `companyId`, `travelDate`, `travelTime`, `seatNumber`, `passengerName`, `passengerDocument`, `passengerPhone`, `passengerWhatsapp?`, `passengerEmail?` | `{ success: true, message, booking: Booking }`                                 | 400 (validação), 404 (rota/operadora inexistente), 409 (assento já ocupado), 429 (rate limit), 500 |
| `GET`    | `/api/reservations/lookup/:query`    | Não          | 30/15m     | Path param: `:query` (código `MUB-...` ou telefone de 9 dígitos)                                                                                                        | `{ success: true, bookings: Booking[] }` (com dados confidenciais mascarados)  | 400 (vazio), 404 (não encontrado), 429, 500                                                        |
| `POST`   | `/api/reservations/cancel`           | Não          | Nenhum     | JSON: `referenceCode`, `passengerPhone`, `reason?`                                                                                                                      | `{ success: true, message }`                                                   | 400 (dados inválidos), 403 (telefone não coincide com titular), 404, 500                           |
| `POST`   | `/api/admin/login`                   | Não          | 5/15m      | JSON: `username`, `password`                                                                                                                                            | `{ success: true, admin: AdminUser, token: string }`                           | 400 (incompleto), 401 (credenciais erradas), 429, 500                                              |
| `GET`    | `/api/admin/me`                      | Bearer Token | Nenhum     | Cabeçalho `Authorization: Bearer <token>`                                                                                                                               | `{ success: true, admin: AdminUser }`                                          | 401 (token expirado/inválido)                                                                      |
| `POST`   | `/api/admin/logout`                  | Bearer Token | Nenhum     | Cabeçalho `Authorization: Bearer <token>`                                                                                                                               | `{ success: true, message }`                                                   | 401                                                                                                |
| `GET`    | `/api/admin/dashboard`               | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: DashboardStats }`                                      | 401, 500                                                                                           |
| `GET`    | `/api/admin/provinces`               | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: Province[] }`                                          | 401                                                                                                |
| `POST`   | `/api/admin/provinces`               | Bearer Token | Nenhum     | JSON: Dados da Província                                                                                                                                                | `{ success: true, data: Province }`                                            | 400, 401, 500                                                                                      |
| `GET`    | `/api/admin/companies`               | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: TransportCompany[] }`                                  | 401                                                                                                |
| `POST`   | `/api/admin/companies`               | Bearer Token | Nenhum     | JSON: Dados da Operadora                                                                                                                                                | `{ success: true, data: TransportCompany }`                                    | 400, 401, 500                                                                                      |
| `PUT`    | `/api/admin/companies/:id/rate`      | Bearer Token | Nenhum     | JSON: `{ rate: number }`                                                                                                                                                | `{ success: true, message, data: TransportCompany }`                           | 400, 401, 404, 500                                                                                 |
| `GET`    | `/api/admin/routes`                  | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: RouteItem[] }`                                         | 401                                                                                                |
| `POST`   | `/api/admin/routes`                  | Bearer Token | Nenhum     | JSON: Dados da Rota                                                                                                                                                     | `{ success: true, data: RouteItem }`                                           | 400, 401, 500                                                                                      |
| `PATCH`  | `/api/admin/routes/:id/toggle`       | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: RouteItem }`                                           | 401, 404                                                                                           |
| `DELETE` | `/api/admin/routes/:id`              | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, message }`                                                   | 401, 404                                                                                           |
| `GET`    | `/api/admin/reservations`            | Bearer Token | Nenhum     | Query: `status?`, `companyId?`, `search?`                                                                                                                               | `{ success: true, count, data: Booking[] }` (dados completos para conferência) | 401, 500                                                                                           |
| `PATCH`  | `/api/admin/reservations/:id/status` | Bearer Token | Nenhum     | JSON: `{ status, cancelReason? }`                                                                                                                                       | `{ success: true, data: Booking }`                                             | 401, 404, 500                                                                                      |
| `GET`    | `/api/admin/seats`                   | Bearer Token | Nenhum     | Query: `routeId`, `companyId`, `date`, `time`                                                                                                                           | `{ success: true, tripKey, seats: SeatInfo[] }`                                | 400, 401, 500                                                                                      |
| `POST`   | `/api/admin/seats/toggle-block`      | Bearer Token | Nenhum     | JSON: `{ routeId, companyId, date, time, seatNumber, block: boolean }`                                                                                                  | `{ success: true, message, seatNumber, block }`                                | 400, 401, 500                                                                                      |
| `GET`    | `/api/admin/audit-logs`              | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | `{ success: true, data: AuditLogEntry[] }`                                     | 401                                                                                                |
| `GET`    | `/api/admin/backup`                  | Bearer Token | Nenhum     | Cabeçalho `Authorization`                                                                                                                                               | Ficheiro para download: `mubula_backup_<timestamp>.json`                       | 401                                                                                                |

---

## 9. Modelo de Dados Central

O esquema de dados em `server/db.ts` é composto pelas seguintes interfaces TypeScript canónicas (definidas em `@mubula/shared`):

### 9.1. Entidade: Province (Província)

```typescript
interface Province {
  id: string; // Identificador único (ex: "luanda", "benguela", "huambo")
  name: string; // Nome oficial da província (ex: "Luanda", "Cuanza Sul")
  code: string; // Código de duas letras da província (ex: "LA", "BG", "HU")
  lat: number; // Latitude geográfica para o mapa
  lng: number; // Longitude geográfica para o mapa
  terminalName: string; // Nome do terminal central de passageiros
  municipalities: string[]; // Lista de municípios reais associados
}
```

### 9.2. Entidade: TransportCompany (Operadora / Transportadora)

```typescript
interface TransportCompany {
  id: string; // Identificador único (ex: "macon", "sgo", "tcul")
  name: string; // Nome comercial oficial da transportadora
  rate: number; // Tarifa base oficial em Kwanzas por km (ex: 25 Kz/km)
  phone: string; // Telefone central do terminal
  whatsapp?: string; // Contacto WhatsApp para suporte ao passageiro
  email?: string; // Endereço de email oficial
  terminalAddress?: string; // Endereço físico do terminal de embarque
  distanceFactor?: number; // Fator de rota (1.00 a 1.06)
  durationFactor?: number; // Fator de velocidade da frota
  logoColor?: string; // Cor de destaque visual no mapa e cartões
  description?: string; // Descrição dos serviços e comodidades do autocarro
  isActive: boolean; // Estado operacional da transportadora
  tariffStatus?: string; // Estado de confirmação da tarifa ("oficial_confirmada")
  lastTariffUpdate?: string; // Data ISO da última atualização de preço
}
```

### 9.3. Entidade: RouteItem (Rota Interprovincial)

```typescript
interface RouteItem {
  id: string; // Identificador único (ex: "route-la-bg")
  originId: string; // ID da província de origem
  originName: string; // Nome da província de origem
  destinationId: string; // ID da província de destino
  destinationName: string; // Nome da província de destino
  distanceKm: number; // Distância oficial rodoviária em quilómetros
  estimatedHours: number; // Duração média da viagem em horas
  basePriceKz: number; // Preço de referência base em Kwanzas
  operatingCompanies: string[]; // IDs das operadoras que operam na rota
  departureTimes: string[]; // Horários diários de saída (ex: ["05:30", "13:00"])
  frequency: string; // Periodicidade ("daily", "weekly")
  frequencyLabel?: string; // Etiqueta de frequência legível ("Diária")
  isActive: boolean; // Rota ativa ou suspensa
  notes?: string; // Informações sobre estado da estrada (ex: EN-100)
  createdAt: string; // Data de criação
}
```

### 9.4. Entidade: Booking (Reserva de Assento)

```typescript
interface Booking {
  id: string; // ID interno atómico (ex: "bok-m5k3a8...")
  referenceCode: string; // Código memorável do passageiro (ex: "MUB-LA-BG-8412")
  ticketNumber: string; // Número do bilhete
  passengerName: string; // Nome completo do passageiro
  passengerDocument: string; // Número do B.I. ou Passaporte
  passengerPhone: string; // Número de telefone do passageiro
  passengerWhatsapp?: string; // Contacto de WhatsApp
  passengerEmail?: string; // Email opcional
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  routeId: string;
  companyId: string;
  companyName: string;
  travelDate: string; // Data da viagem (YYYY-MM-DD)
  travelTime: string; // Horário da viagem (HH:MM)
  seatNumber: string; // Número do assento selecionado ("01" a "44")
  passengersCount: number; // Quantidade de passageiros (1 por assento)
  distanceKm: number;
  estimatedHours: number;
  officialFareKz: number; // Tarifa oficial em Kwanzas calculada no momento da reserva
  totalPriceKz: number; // Valor total a pagar no balcão
  paymentMethod: string; // 'balcao_operadora' (Zero taxas online)
  paymentStatus: string; // 'pendente' | 'pago' | 'reembolsado'
  status: string; // 'confirmado' | 'cancelado' | 'utilizado'
  createdAt: string; // Timestamp ISO da reserva
  operatorContact: {
    phone: string;
    whatsapp?: string;
    terminalAddress: string;
  };
  notes?: string;
}
```

---

## 10. Política de Segurança e Conformidade Legal

### 10.1. Lei n.º 22/11 de Angola (Proteção de Dados Pessoais - APD)

A Mubula Tours cumpre estritamente as diretrizes da Agência de Proteção de Dados (APD) de Angola:

- **Mascaramento Automático:** Na rota pública `GET /api/reservations/lookup/:query`, todos os dados pessoais são filtrados pela função `maskPersonalData()`:
  - Nome: `António Manuel` -> `António M****`
  - B.I.: `005489123LA042` -> `00******042`
  - Telefone: `923123456` -> `+244 923 *** *456`
- **Validação de Cancelamento:** Um passageiro só consegue cancelar uma reserva pública se introduzir o Código de Referência exato **E** o mesmo número de telefone utilizado aquando da marcação do bilhete.

### 10.2. Autenticação e Credenciais

- Nenhuma palavra-passe é armazenada em texto simples. O sistema utiliza PBKDF2 com 100.000 iterações de SHA-512 e sal individual gerado por `crypto.randomBytes(16)`.
- As sessões administrativas são temporárias (expiram ao fim de 24 horas) e utilizam tokens aleatórios de alta entropia.
- Os segredos e chaves do sistema permanecem exclusivamente no servidor; o cliente web (`admin` ou `user`) nunca tem acesso a hashes ou salts.

---

## 11. Estratégia de Cache e Sincronização em Angola

Para proteger os utilizadores contra consumos excessivos de pacotes de dados nas redes móveis em Angola (Unitel/Africell/Movicel), foi desenhada uma arquitetura de cache em camadas:

1. **Províncias (24h de TTL):** Raramente sofrem alterações. Ficam em cache local no navegador do utilizador.
2. **Operadoras e Tarifários (2h de TTL):** São atualizadas ocasionalmente pelo gestor. O utilizador consulta da cache e revalida ao fim de 2 horas.
3. **Rotas e Horários (30m de TTL):** Revalidadas a cada 30 minutos.
4. **Assentos em Tempo Real (0s de TTL / Sem Cache):** O mapa de assentos nunca usa cache. É consultado em direto via HTTP no momento da abertura do modal para garantir que dois passageiros não reservam o mesmo lugar.
5. **Resiliência Offline:** Se o sinal de rede cair, a aplicação recorre à função `getFallbackCache()`, mantendo a pesquisa e os mapas navegáveis.

---

## 12. Persistência Atual e Roteiro de Migração para Firebase

A arquitetura atual foi projetada para que a migração para a nuvem (Firebase Firestore ou Cloud SQL) seja feita **sem necessidade de reconstruir as aplicações frontend**:

### 12.1. Como a Persistência Está Isolada Hoje

Toda a interação com a base de dados passa exclusivamente pelos métodos públicos da classe `Database` no ficheiro `server/db.ts`:

- `db.getProvinces()`, `db.saveProvince()`
- `db.getRoutes()`, `db.saveRoute()`
- `db.getCompanies()`, `db.updateCompanyRate()`
- `db.reserveSeatAtomic()`
- `db.getBookingByCode()`, `db.cancelBooking()`
- `db.getAuditLogs()`, `db.addAuditLog()`

Nem o USER nem o ADMIN sabem se o servidor guarda os dados num ficheiro JSON, no Firestore ou no PostgreSQL. Eles apenas consomem a API REST `/api/...`.

### 12.2. Mapeamento Direto para Coleções do Firestore

Quando for solicitada a transição para Firebase:

| Tabela JSON Atual | Coleção no Firestore      | Document ID Sugerido             |
| ----------------- | ------------------------- | -------------------------------- |
| `provinces`       | `/provinces/{provinceId}` | `luanda`, `benguela`, etc.       |
| `companies`       | `/companies/{companyId}`  | `macon`, `sgo`, `tcul`, etc.     |
| `routes`          | `/routes/{routeId}`       | `route-la-bg`, etc.              |
| `bookings`        | `/bookings/{bookingId}`   | `bok-...`                        |
| `seatStates`      | `/trips/{tripKey}/seats`  | Subcoleção de assentos da viagem |
| `auditLogs`       | `/audit_logs/{logId}`     | `log-...` (coleção append-only)  |
| `admins`          | `/admins/{adminId}`       | UID do Firebase Authentication   |

### 12.3. O Que Precisará de Mudar na Migração

- **Apenas o ficheiro `server/db.ts`:** Os métodos de leitura e escrita do ficheiro local serão substituídos por chamadas ao SDK `@google-cloud/firestore` ou `firebase-admin`.
- **Frontend (USER e ADMIN):** **Zero alterações de código.** As chamadas HTTP a `/api/...` permanecerão rigorosamente idênticas.

---

## 13. Guia de Manutenção e Alterações Futuras

Siga rigorosamente estas instruções para efetuar alterações no sistema sem quebrar funcionalidades:

### 13.1. Como Adicionar uma Nova Rota de Transporte

1. **Pela Interface de Gestão (Recomendado):** Aceda ao painel Admin (`/gestao`), abra a aba **Rotas & Horários**, preencha a origem, destino, distância em km, operadoras e horários e clique em **Criar Nova Rota**. A rota fica imediatamente disponível na bilheteira.
2. **Via Código (Semente Inicial):** Se desejar adicionar a rota de forma permanente ao array de sementes (`SEED_ROUTES` em `server/db.ts`), adicione um novo objeto com os campos obrigatórios (`id`, `originId`, `originName`, `destinationId`, `destinationName`, `distanceKm`, `operatingCompanies`, `departureTimes`).

### 13.2. Como Adicionar uma Nova Transportadora

1. Abra a aba **Tarifas & Operadoras** no Admin.
2. Registe o nome da transportadora, contactos do terminal de Luanda, províncias atendidas e a tarifa base em Kwanzas por quilómetro (`rate`).
3. Ao gravar, a transportadora passa a constar automaticamente das opções de comparação de tarifas dos passageiros.

### 13.3. Como Acrescentar um Novo Endpoint à API REST

1. Abra `server/apiRoutes.ts`.
2. Se o endpoint for **público**, adicione a rota sem middlewares de autenticação:
   ```typescript
   apiRouter.get('/novo-recurso', (req: Request, res: Response) => { ... });
   ```
3. Se o endpoint for **administrativo**, adicione obrigatoriamente o middleware `requireAdmin`:
   ```typescript
   apiRouter.post('/admin/novo-comando', requireAdmin, (req: AuthenticatedRequest, res: Response) => { ... });
   ```
4. Se o endpoint envolver dados sensíveis de passageiros, aplique a função `maskPersonalData()`.

---

## 14. Regras Arquiteturais que NÃO Devem Ser Violadas

Qualquer programador que trabalhe neste projeto deve respeitar obrigatoriamente estes 10 princípios:

1. **Zero Importações Cruzadas:** A pasta `admin/` NUNCA deve importar nada de `user/`, e `user/` NUNCA deve importar nada de `admin/`.
2. **Contratos Canónicos em `@mubula/shared`:** Toda a estrutura de dados partilhada entre os dois módulos deve residir em `shared/src/types/domain.ts`.
3. **Zero Credenciais no Frontend:** Nenhuma chave secreta, hash PBKDF2 ou senha mestre deve existir no código cliente.
4. **Autorização Obrigatória no Servidor:** O frontend oculta botões por comodidade visual, mas a segurança real deve ser sempre garantida pelo middleware `requireAdmin` do backend.
5. **Gravação Atómica Imutável:** Nunca execute `fs.writeFileSync(DB_FILE, ...)` diretamente; utilize sempre a rotina com ficheiro temporário e `fs.renameSync` para evitar corrupção de ficheiros.
6. **Integridade de Moeda e Formatação:** Todos os valores monetários apresentados aos utilizadores devem ser expressos em Kwanzas com a sigla oficial `Kz` formatada através do utilitário `formatKz()` de `@mubula/shared`.
7. **Política de Assento Único:** Dois passageiros nunca podem reservar o mesmo assento na mesma viagem (`tripKey`); a função `reserveSeatAtomic()` bloqueia e valida a transação de forma estrita.
8. **Compatibilidade Móvel:** Todos os componentes novos devem ser testados em ecrãs de smartphones pequenos (320px a 375px) e conexões lentas.
9. **Não Eliminar Backups:** O ficheiro `data/mubula_backup_latest.json` nunca deve ser eliminado manualmente em produção sem cópia prévia.
10. **Preservação de Assets Locais:** As subpastas `admin/public/` e `user/public/` devem ser mantidas completas para permitir o funcionamento independente e offline de cada aplicação.

---

## 15. Testes e Validação Disponíveis Neste Workspace

Antes de efetuar qualquer publicação em produção, execute a seguinte sequência de validação:

### 15.1. Verificação de Tipos

Na raiz deste workspace:

```bash
npm run lint:admin
```

Executa `tsc --noEmit` no Admin. No estado verificado em 03/11/2026, o comando passa; as declarações do cliente Vite estão em `admin/src/vite-env.d.ts`.

### 15.2. Build do Admin

```bash
# Compilar Admin:
npm run build:admin
# Resultado: admin/dist/
```

Os scripts `build:user` e `build:workspaces` não existem no `package.json` raiz deste workspace.

Para desenvolvimento local, existe um bypass temporário (`dEvelIete` ou `gestor`, senha `12345`), limitado a `import.meta.env.DEV`. Ele permite abrir a interface, mas não autentica na API.

### 15.3. Limites da Validação

- O build Vite confirma que o bundle do Admin é gerado, mas não confirma conectividade com uma API.
- O fluxo de autenticação e os endpoints não foram testados: o backend não está presente neste workspace.
- O servidor de desenvolvimento inicia em `http://localhost:3001`.

---

## 16. Diagnóstico e Resolução de Problemas Técnicos

| Sintoma                                                        | Causa                                                                                      | Ação corretiva / estado                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `npm install` na raiz termina com `ENOENT` para `package.json` | O diretório raiz não tinha manifesto npm.                                                  | Declarar `admin` e `shared` em `workspaces` no `package.json` raiz; executar novamente a instalação na raiz. |
| `npm install` em `admin/` termina com `E404 @mubula/shared`    | `@mubula/shared` é pacote local, mas sem um workspace npm o registry público é consultado. | Executar `npm install` na raiz com os dois workspaces declarados.                                            |
| `npm run lint:admin` reportava erros TS                        | Faltava carregar as declarações cliente do Vite.                                           | Corrigido com `admin/src/vite-env.d.ts`; o lint passa no estado atual.                                       |
| O login temporário abre o painel, mas os dados não carregam    | O bypass local não emite sessão válida para o backend; a API pode estar desligada.         | Use para visualizar a interface; inicie/configure a API para operações reais.                                |
| A página abre, mas chamadas `/api` falham                      | O backend não está neste workspace ou não está ativo no destino indicado.                  | Confirmar `BACKEND_URL`/`VITE_API_URL` e iniciar ou disponibilizar a API separadamente.                      |

---

## 17. Histórico e Evolução Arquitetural (Referência não verificada)

Os marcos seguintes foram mantidos como contexto documental. Não há histórico Git disponível neste workspace para confirmar essas fases, e nem todos os módulos descritos estão presentes no snapshot atual.

1. **Fase 1 — Protótipo Monolítico Inicial:** O sistema começou como uma aplicação React única com rotas partilhadas no mesmo bundle.
   - _Limitação:_ Passageiros tinham acesso ao código JavaScript de administração no bundle do navegador, aumentando o tamanho do download em dados móveis e criando riscos de segurança.
2. **Fase 2 — Separação Multi-Page:** Foram criados os entry points separados `index.html` (passageiro) e `gestao.html` (gestão) no mesmo servidor Express.
   - _Limitação:_ O código fonte continuava misturado na pasta `src/`, dificultando o envio de apenas uma aplicação para servidores ou equipas diferentes.
3. **Fase 3 — Monorepo de Workspaces Autónomos (Arquitetura Atual Definitiva):**
   - Criação dos módulos independentes `admin/`, `user/` e `shared/`.
   - Cada pasta possui o seu próprio `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json` e `public/`.
   - Adicionados rate limiters por IP, mascaramento defensivo segundo a Lei n.º 22/11 de Angola e persistência atómica em ficheiro temporário com backup automático.
   - O sistema está agora 100% preparado para ser executado num único servidor, em máquinas locais separadas ou em serviços de nuvem distribuídos (Vercel + Node.js VPS).
