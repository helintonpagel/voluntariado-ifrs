# Sistema de Gerenciamento de Voluntariado — IFRS

Aplicação web **monolítica** (back-end em Node.js/Express com Prisma ORM e MySQL + front-end em React) desenvolvida para a disciplina de **Desenvolvimento de Aplicações Corporativas** (IFRS). O sistema organiza ações sociais de voluntariado — como campanhas de doação de sangue, arrecadação de alimentos e mutirões ambientais — oferecendo gerenciamento completo de eventos, voluntários e inscrições (relação N:N), controle de vagas, autenticação/autorização JWT, logs estruturados e suíte de testes automatizados (unitários, integração e ponta a ponta).

---

## Sumário

1. [Visão Geral do Monólito e Arquitetura](#1-visão-geral-do-monólito-e-arquitetura)
2. [Tecnologias Utilizadas](#2-tecnologias-utilizadas)
3. [Boas Práticas, SOLID e Observabilidade](#3-boas-práticas-solid-e-observabilidade)
4. [Pré-requisitos e Instalação](#4-pré-requisitos-e-instalação)
5. [Documentação da API REST](#5-documentação-da-api-rest)
6. [Testes Automatizados (Jest, Supertest e Selenium)](#6-testes-automatizados-jest-supertest-e-selenium)
7. [Swagger e REST Client](#7-swagger-e-rest-client)
8. [Limitações Conhecidas e Evoluções Futuras](#8-limitações-conhecidas-e-evoluções-futuras)
9. [Apresentação e Vídeo](#9-apresentação-e-vídeo)

---

## 1. Visão Geral do Monólito e Arquitetura

A aplicação segue o modelo de **monólito em camadas** organizado em um único repositório com dois módulos principais (`backend/` e `frontend/`), compartilhando o mesmo domínio de dados no MySQL:

```text
├── backend/                          # API RESTful em Node.js + Express + Prisma
│   ├── prisma/
│   │   ├── migrations/               # Migrations versionadas do banco MySQL
│   │   ├── schema.prisma             # Modelagem relacional (User, Event, Volunteer, EventVolunteer)
│   │   └── seed.js                   # Carga inicial idempotente com senhas em hash bcrypt
│   ├── src/
│   │   ├── config/                   # Validação fail-fast de .env, Prisma Client e logger Winston
│   │   ├── models/                   # Camada Model: acesso a dados via Prisma ORM
│   │   ├── services/                 # Camada Service: regras de negócio e validações
│   │   ├── controllers/              # Camada Controller: tratamento de requisições e respostas HTTP
│   │   ├── routes/                   # Camada Routes: definição dos endpoints REST e middlewares
│   │   ├── middlewares/              # Autenticação JWT, autorização de roles, requestLogger e errorHandler
│   │   ├── docs/                     # Especificação OpenAPI 3.0 (Swagger UI)
│   │   └── utils/                    # AppError, subclasses de erro HTTP e constantes de domínio
│   └── tests/
│       ├── unit/                     # Testes unitários dos Services (Jest + Spies)
│       ├── integration/              # Testes de integração HTTP + Banco (Jest + Supertest)
│       └── e2e/                      # Teste ponta a ponta do fluxo de Login (Selenium WebDriver)
├── frontend/                         # SPA em React + Vite + Tailwind CSS
│   └── src/
│       ├── components/               # Navbar e ProtectedRoute
│       ├── context/                  # AuthContext (sessão JWT, role ADMIN/USER e localStorage)
│       ├── pages/                    # LoginPage, DashboardPage, EventsPage e VolunteersPage
│       └── services/                 # apiFetch (injeção automática do header Bearer)
├── database/
│   └── init.sql                      # Dump MySQL com estrutura e dados fictícios iniciais
├── tests.rest                        # Exemplos de requisições HTTP (VS Code REST Client)
└── README.md
```

### Modelagem de Dados (Relação N:N)

- **`users`**: usuários do sistema (`id`, `name`, `email`, `password` em hash bcrypt, `role` com valores `ADMIN` ou `USER`, timestamps e `deleted_at`).
- **`events`**: ações de voluntariado (`id`, `title`, `description`, `date`, `location`, `max_volunteers`, timestamps e `deleted_at`).
- **`volunteers`**: cadastro independente de voluntários (`id`, `name`, `email`, `phone`, timestamps e `deleted_at`).
- **`event_volunteers`**: tabela associativa com chave primária composta `(event_id, volunteer_id)` que permite que um mesmo voluntário participe de múltiplos eventos sem duplicar seu cadastro.

---

## 2. Tecnologias Utilizadas

| Camada          | Tecnologias                                                          |
| :-------------- | :------------------------------------------------------------------- |
| **Back-end**    | Node.js (ES Modules), Express 5, Prisma ORM 6, MySQL/MariaDB         |
| **Segurança**   | JSON Web Token (`jsonwebtoken`), `bcryptjs`, CORS                    |
| **Logs e Docs** | Winston (JSON estruturado), Swagger UI (`swagger-ui-express`), JSDoc |
| **Testes**      | Jest, Supertest, Selenium WebDriver                                  |
| **Front-end**   | React 19, Vite, React Router DOM, Tailwind CSS v4                    |
| **Qualidade**   | ESLint (Flat Config) e Prettier                                      |

---

## 3. Boas Práticas, SOLID e Observabilidade

- **Separação de Responsabilidades (SRP):**
  - **Model (`UserModel`, `EventModel`, `VolunteerModel`):** encapsula exclusivamente as operações no banco via Prisma, filtros de _soft delete_ (`deletedAt: null`) e formatação de entidades.
  - **Service (`AuthService`, `EventService`, `VolunteerService`):** concentra todas as regras de negócio — autenticação e geração do JWT `{ email, role }`, validação do limite máximo de voluntários por evento, bloqueio de inscrição duplicada, bloqueio de redução de vagas abaixo do total já inscrito e unicidade de e-mail entre voluntários ativos.
  - **Controller (`AuthController`, `EventController`, `VolunteerController`):** traduz requisições HTTP (`req.params`, `req.body`, `req.user`) em chamadas aos Services e devolve os status HTTP adequados.
- **Hierarquia de Erros (`AppError`):** subclasses semânticas (`BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) tratadas de forma centralizada pelo `errorHandler`.
- **Configuração Fail-Fast (`src/config/env.js`):** impede a inicialização do servidor caso variáveis críticas (`DATABASE_URL`, `JWT_SECRET`) estejam ausentes ou inválidas.
- **Logs Estruturados (`Winston`):** configurado em `src/config/logger.js` com saída formatada em JSON (timestamp, nível, serviço, metadados e stack trace). Registra todas as requisições HTTP (`requestLogger`), ações de domínio e erros em `backend/logs/combined.log` e `backend/logs/error.log`, ficando silenciado automaticamente durante execuções com `NODE_ENV=test`.

---

## 4. Pré-requisitos e Instalação

- **Node.js** v20 ou superior
- **MySQL** ou **MariaDB** em execução local
- **Google Chrome / Chromium** ou **Firefox** (apenas para rodar o teste E2E com Selenium)

### Passo 1: Clonar o repositório

```bash
git clone https://github.com/helintonpagel/voluntariado-ifrs
cd voluntariado-ifrs
```

### Passo 2: Configurar o Back-end e o Banco de Dados (via Prisma)

1. Acesse `backend/`, instale as dependências e crie o arquivo `.env` a partir do modelo:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
2. Edite `backend/.env` ajustando a string de conexão `DATABASE_URL` com usuário, senha e porta do seu MySQL local:
   ```env
   PORT=3000
   DATABASE_URL="mysql://root:sua_senha@localhost:3306/voluntariado_ifrs_db"
   JWT_SECRET="sua_chave_secreta_aqui"
   JWT_EXPIRES_IN="1d"
   LOG_LEVEL="info"
   ```
3. Execute as **migrations** e o **seed** do Prisma:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
   _(Alternativa sem Prisma CLI: também é possível importar o dump completo diretamente no MySQL com `mysql -u root -p < database/init.sql`.)_
4. Inicie o servidor da API:
   ```bash
   npm run dev
   ```
   A API estará disponível em **`http://localhost:3000`** (health check em `/health`).

### Passo 3: Configurar e Executar o Front-end

1. Em outro terminal, acesse `frontend/` e instale as dependências:
   ```bash
   cd frontend
   npm install
   ```
2. (Opcional) Caso o back-end esteja em outra porta, crie `frontend/.env` baseado no `.env.example`:
   ```env
   VITE_API_URL=http://localhost:3000
   ```
3. Inicie a aplicação React:
   ```bash
   npm run dev
   ```
   A interface web estará disponível em **`http://localhost:5173`**.

---

## 5. Documentação da API REST

### Credenciais de Teste (Seed)

> **Convenção de roles:** o sistema adota os papéis em caixa alta (`ADMIN` e `USER`) no banco, no payload JWT e nas verificações de permissão.

| Perfil            | E-mail                    | Senha    | Permissões                                                                        |
| :---------------- | :------------------------ | :------- | :-------------------------------------------------------------------------------- |
| **Administrador** | `admin@ifrs.edu.br`       | `123456` | Acesso completo (dashboard, CRUD de eventos, voluntários e inscrições).           |
| **Usuário Comum** | `coordenador@ifrs.edu.br` | `123456` | Acesso ao dashboard, visualização de eventos, gestão de voluntários e inscrições. |

### Endpoints Disponíveis

| Método   | Rota                                  | Autenticação | Role Exigida | Descrição                                                               |
| :------- | :------------------------------------ | :----------: | :----------: | :---------------------------------------------------------------------- |
| `GET`    | `/health`                             |   Pública    |      —       | Verifica se a API está online.                                          |
| `POST`   | `/auth/login`                         |   Pública    |      —       | Autentica usuário e retorna token JWT com payload `{ email, role }`.    |
| `GET`    | `/dashboard`                          |  Bearer JWT  |   Qualquer   | Rota protegida que retorna confirmação de acesso e dados da sessão JWT. |
| `GET`    | `/events`                             |   Pública    |      —       | Lista eventos ativos com contagem e lista de voluntários inscritos.     |
| `GET`    | `/events/:id`                         |   Pública    |      —       | Retorna detalhes de um evento específico.                               |
| `POST`   | `/events`                             |  Bearer JWT  |   `ADMIN`    | Cadastra novo evento social.                                            |
| `PUT`    | `/events/:id`                         |  Bearer JWT  |   `ADMIN`    | Atualiza evento (impede reduzir `maxVolunteers` abaixo dos inscritos).  |
| `DELETE` | `/events/:id`                         |  Bearer JWT  |   `ADMIN`    | Realiza exclusão lógica (_soft delete_) do evento.                      |
| `POST`   | `/events/:id/volunteers`              |  Bearer JWT  |   Qualquer   | Inscreve um voluntário em um evento (valida lotação e duplicidade).     |
| `DELETE` | `/events/:id/volunteers/:volunteerId` |  Bearer JWT  |   Qualquer   | Remove a inscrição de um voluntário em um evento.                       |
| `GET`    | `/volunteers`                         |   Pública    |      —       | Lista voluntários ativos e seus eventos vinculados.                     |
| `GET`    | `/volunteers/:id`                     |   Pública    |      —       | Retorna detalhes de um voluntário específico.                           |
| `POST`   | `/volunteers`                         |  Bearer JWT  |   Qualquer   | Cadastra novo voluntário (valida unicidade de e-mail entre ativos).     |
| `PUT`    | `/volunteers/:id`                     |  Bearer JWT  |   Qualquer   | Atualiza dados cadastrais do voluntário.                                |
| `DELETE` | `/volunteers/:id`                     |  Bearer JWT  |   Qualquer   | Realiza exclusão lógica (_soft delete_) do voluntário.                  |

### Exemplos de Payloads

- **`POST /auth/login`**
  ```json
  {
    "email": "admin@ifrs.edu.br",
    "password": "123456"
  }
  ```
- **`POST /events`** _(requer `Authorization: Bearer <token>` com role `ADMIN`)_
  ```json
  {
    "title": "Oficina de Inclusão Digital para Idosos",
    "description": "Aulas práticas de uso seguro de smartphones.",
    "date": "2027-05-15T14:00:00.000Z",
    "location": "Laboratório 3 - Campus IFRS",
    "maxVolunteers": 10
  }
  ```
- **`POST /events/:id/volunteers`** _(requer `Authorization: Bearer <token>`)_
  ```json
  {
    "volunteerId": 1
  }
  ```
  Em caso de evento lotado, a API retorna **`400 Bad Request`**:
  ```json
  {
    "error": "Limite máximo de voluntários atingido para o evento \"Mutirão Ambiental na Trilha Ecológica\" (2 vagas)."
  }
  ```

---

## 6. Testes Automatizados (Jest, Supertest e Selenium)

Todos os comandos abaixo devem ser executados dentro da pasta **`backend/`**:

### Testes Unitários (Jest)

Testam as regras de negócio de `AuthService`, `EventService` e `VolunteerService` em isolamento (mockando os Models com `jest.spyOn`, sem depender do banco):

```bash
npm run test:unit
```

### Testes de Integração (Jest + Supertest)

Validam o fluxo completo HTTP + Middlewares + Prisma + MySQL (login, proteção de rotas, autorização `ADMIN` vs `USER`, CRUD, controle de lotação e limpeza automática dos registros criados):

```bash
npm run test:integration
```

### Executar toda a suíte Jest (Unitários + Integração)

```bash
npm test
```

### Teste Ponta a Ponta — E2E (Selenium WebDriver)

Com o **back-end (`:3000`)** e o **front-end (`:5173`)** em execução, rode:

```bash
# Usando Chrome/Chromium (padrão)
npm run test:e2e

# Usando Firefox
E2E_BROWSER=firefox npm run test:e2e

# Modo headless (sem abrir janela gráfica)
E2E_HEADLESS=true npm run test:e2e
```

O script `tests/e2e/login.e2e.js` automatiza dois cenários no navegador: tentativa com senha inválida (verificando a mensagem de erro na tela) e login válido como administrador (verificando o redirecionamento para `/dashboard` e a exibição dos dados da sessão JWT).

---

## 7. Swagger e REST Client

- **Swagger UI (OpenAPI 3.0):** com o back-end rodando, acesse **`http://localhost:3000/api-docs`** para visualizar e testar os endpoints interativamente.
- **REST Client (`tests.rest`):** abra o arquivo `tests.rest` na raiz do repositório com a extensão _REST Client_ do VS Code para executar exemplos sequenciais de login, acesso protegido, criação de eventos/voluntários e validação de lotação.
- **Lint e Formatação:**

  ```bash
  # Em backend/
  npm run lint
  npm run format:check

  # Em frontend/
  npm run lint
  ```

---

## 8. Limitações Conhecidas e Evoluções Futuras

- **Cadastro de novos usuários:** o sistema utiliza usuários pré-cadastrados via Seed do Prisma (`admin@ifrs.edu.br` e `coordenador@ifrs.edu.br`), sem tela pública de registro ou recuperação de senha.
- **Banco de testes compartilhado:** os testes de integração utilizam o mesmo banco configurado em `DATABASE_URL`, realizando a limpeza dos registros temporários no `afterAll`; em ambiente produtivo, recomenda-se isolar um banco de testes dedicado.
- **Containerização (Docker):** planejada como próxima evolução para padronizar o ambiente de execução da API, do front-end e do MySQL via `docker-compose.yml`.

---

## 9. Apresentação e Vídeo

- **Link do vídeo demonstrativo:** [Inserir link do vídeo aqui]
