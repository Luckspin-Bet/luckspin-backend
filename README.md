<p align="center">
  <img src="https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/src/assets/logo-small.svg" width="120" alt="Nest Logo" />
</p>

<h1 align="center">🎰 LuckSpin Backend</h1>

<p align="center">
  <b>Plataforma de Gaming</b><br>
  <sub>Backend robusto e escalável para plataformas de jogos online</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-11.0-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Swagger-API_Docs-85EA2D?style=flat-square&logo=swagger&logoColor=black" alt="Swagger" />
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=flat-square&logo=jsonwebtokens" alt="JWT" />
  <img src="https://img.shields.io/badge/License-Proprietary-red?style=flat-square" alt="License" />
</p>

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Arquitetura](#-arquitetura)
- [Tecnologias](#-tecnologias)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Uso da API](#-uso-da-api)
- [Autenticação e Autorização](#-autenticação-e-autorização)
- [Módulos](#-módulos)
- [Docker](#-docker)
- [Testes](#-testes)
- [Contribuição](#-contribuição)

---

## 🎯 Visão Geral

O **LuckSpin Backend** é uma plataforma backend escalável e modular projetada para suportar operações de gaming online.

### ✨ Principais Features

| Feature | Descrição |
|---------|-----------|
| 🔐 **Autenticação JWT** | Sistema de autenticação robusto baseado em tokens JWT |
| 🛡️ **ACL (Access Control)** | Controle granular de permissões por roles |
| 🔒 **Criptografia** | Suporte a NaCl e RSA para comunicação segura |
| 🎮 **Gerenciamento de Jogos** | CRUD completo de jogos |
| 📝 **Audit Logging** | Registro completo de operações para auditoria |
| 📚 **API Docs** | Documentação automática via Swagger/OpenAPI |

---

## 🏗️ Arquitetura

```mermaid
flowchart TB
    subgraph Clients["🌐 Clients"]
        WEB["🖥️ Web App"]
        MOBILE["📱 Mobile App"]
    end

    subgraph Gateway["🚪 API Gateway"]
        AUTH_MW["🔐 Auth Middleware"]
        TRACE_MW["📊 Trace Middleware"]
    end

    subgraph Core["⚙️ Core Modules"]
        AUTH["🔑 Auth Module"]
        USER["👤 User Module"]
        GAME["🎮 Game Module"]
    end

    subgraph Services["🔧 Services"]
        ENCRYPT["🔒 Encryption Service"]
        ACL["🛡️ ACL Guard"]
        AUDIT["📝 Audit Interceptor"]
    end

    subgraph Data["💾 Data Layer"]
        MONGO[("🗄️ MongoDB")]
    end

    WEB --> Gateway
    MOBILE --> Gateway

    Gateway --> Core

    Core --> Services

    Core --> Data
```

### 🔄 Fluxo de Requisição

```mermaid
sequenceDiagram
    participant C as 📱 Client
    participant JG as 🔐 JWT Guard
    participant AG as 🛡️ ACL Guard
    participant CT as ⚙️ Controller
    participant SV as 🔧 Service
    participant DB as 💾 MongoDB

    C->>JG: Request + Bearer Token
    JG->>JG: Validate JWT
    JG->>AG: Check Authorization
    AG->>AG: Validate Permissions
    AG->>CT: Authorized Request
    CT->>SV: Business Logic
    SV->>DB: Database Operation
    DB-->>SV: Result
    SV-->>CT: Processed Data
    CT-->>C: JSON Response
```

---

## 🛠️ Tecnologias

<table>
<tr>
<td>

### Backend
- **NestJS** v11 - Framework
- **TypeScript** v5.7 - Linguagem
- **Mongoose** v8 - ODM
- **Passport** - Autenticação
- **class-validator** - Validação

</td>
<td>

### Database
- **MongoDB** v7 - Banco de Dados

</td>
<td>

### DevOps
- **Docker** - Containerização
- **Docker Compose** - Orquestração
- **pnpm** - Gerenciador de Pacotes

</td>
</tr>
<tr>
<td>

### Segurança
- **JWT** - Tokens
- **NaCl/TweetNaCl** - Criptografia
- **RSA** - Assinaturas

</td>
<td>

### Comunicação
- **REST** - API Principal
- **Swagger** - Documentação

</td>
<td>

### Observabilidade
- **Pino** - Logging
- **Audit Trail** - Rastreabilidade

</td>
</tr>
</table>

---

## 📁 Estrutura do Projeto

```
luckspin-backend/
├── 📁 src/
│   ├── 📄 main.ts                    # Entry point
│   ├── 📄 app.module.ts              # Root module
│   │
│   ├── 📁 config/                    # ⚙️ Configurações
│   │   ├── env.config.ts             # Config loader
│   │   └── env-vars.config.ts        # Variáveis de ambiente
│   │
│   ├── 📁 database/                  # 💾 Database Layer
│   │   ├── mongodb/                  # MongoDB config
│   │   └── schemas/                  # Mongoose schemas
│   │
│   ├── 📁 decorators/                # 🎨 Custom Decorators
│   │   ├── permissions.decorator.ts
│   │   └── public-route.decorator.ts
│   │
│   ├── 📁 interceptors/              # 🔄 Interceptors
│   │   └── audit.interceptor.ts      # Audit logging
│   │
│   ├── 📁 middlewares/               # 🔗 Middlewares
│   │   └── trace.middleware.ts       # Request tracing
│   │
│   ├── 📁 modules/                   # 📦 Feature Modules
│   │   ├── 🔐 auth/                  # Authentication
│   │   ├── 👤 user/                  # User management
│   │   ├── 🎮 game/                  # Game management
│   │   ├── 🔒 encryption/            # Encryption services
│   │   └── 🛡️ acl/                   # Access control
│   │
│   └── 📁 utils/                     # 🧰 Utilities
│       ├── logger.util.ts            # Custom logger
│       ├── base64.util.ts            # Base64 helpers
│       └── axios.util.ts             # HTTP client
│
├── 📁 test/                          # 🧪 Tests
├── 📄 docker-compose.yml             # 🐳 Docker config
├── 📄 Dockerfile                     # Production build
├── 📄 Makefile                       # Task automation
└── 📄 package.json                   # Dependencies
```

---

## 🚀 Instalação

### Pré-requisitos

- **Node.js** >= 22.x
- **pnpm** >= 9.x
- **Docker** & **Docker Compose** (opcional)
- **MongoDB** >= 7.x

### 📦 Instalação Local

```bash
# Clone o repositório
git clone <repository-url>
cd luckspin-backend

# Instale as dependências
pnpm install

# Configure as variáveis de ambiente
cp .env.example .env

# Inicie o MongoDB (se não estiver usando Docker)
mongod --dbpath /path/to/data

# Inicie o servidor de desenvolvimento
pnpm start:dev
```

### 🐳 Instalação com Docker

```bash
# Clone o repositório
git clone <repository-url>
cd luckspin-backend

# Inicie com Docker Compose
make up-build

# Ou manualmente
docker compose up -d --build
```

---

## ⚙️ Configuração

### Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `NODE_ENV` | Ambiente de execução | `local` |
| `PORT` | Porta do servidor | `3000` |
| `JWT_SECRET` | Chave secreta JWT | - |
| `JWT_EXPIRES_IN` | Tempo de expiração do token | `1d` |
| `BASE_MONGO_URI` | URI do MongoDB | `mongodb://mongo-db:27017` |
| `CORE_DB_NAME` | Nome do banco | `hub_core` |
| `PUBLIC_KEY` | Chave pública NaCl | - |
| `PRIVATE_KEY` | Chave privada NaCl | - |

### Exemplo de `.env`

```env
NODE_ENV=dev
PORT=3000
JWT_SECRET=sua-chave-secreta-super-segura
JWT_EXPIRES_IN=1d
BASE_MONGO_URI=mongodb://localhost:27017
CORE_DB_NAME=hub_core
DATABASE_POOL_SIZE=5
DATABASE_TIMEOUT_MS=2000
PUBLIC_KEY=sua-chave-publica
PRIVATE_KEY=sua-chave-privada
```

---

## 📖 Uso da API

### 📚 Documentação Swagger

Após iniciar o servidor, acesse a documentação interativa:

```
http://localhost:3000/api-docs
```

### 🔑 Autenticação

```bash
# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "senha123"
  }'
```

**Resposta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "email": "admin@example.com",
    "name": "Admin",
    "permissions": ["*"]
  }
}
```

### 🎮 Games API

```bash
# Listar jogos
curl -X GET http://localhost:3000/games \
  -H "Authorization: Bearer <token>"

# Criar jogo
curl -X POST http://localhost:3000/games \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "mega-bingo",
    "name": "Mega Bingo",
    "type": "SIMULATION",
    "url_host": "https://game.example.com",
    "publicKey": "...",
    "thumbnail": "https://cdn.example.com/thumb.png",
    "small_icon": "https://cdn.example.com/small.png",
    "large_icon": "https://cdn.example.com/large.png",
    "active": true
  }'
```

---

## 🔐 Autenticação e Autorização

### Fluxo de Autenticação

```mermaid
flowchart TB
    subgraph Login["🔑 Login Flow"]
        A[📧 Email + Senha] --> B[🔍 Validar Credenciais]
        B --> C{✅ Válido?}
        C -->|Sim| D[🎫 Gerar JWT]
        C -->|Não| E[❌ 401 Unauthorized]
        D --> F[📤 Retornar Token]
    end

    subgraph Request["🔒 Protected Request"]
        G[📨 Request + Bearer Token] --> H[🔐 JWT Guard]
        H --> I{🎫 Token Válido?}
        I -->|Sim| J[🛡️ ACL Guard]
        I -->|Não| K[❌ 401 Unauthorized]
        J --> L{🎭 Tem Permissão?}
        L -->|Sim| M[✅ Processar Request]
        L -->|Não| N[❌ 403 Forbidden]
    end
```

### Sistema de Permissões

| Role | Permissões |
|------|------------|
| `admin` | `*` (todas) |
| `operator` | `read:player`, `write:player`, `read:game`, `write:game` |
| `viewer` | `read:dashboard` |

#### Uso do Decorator de Permissões

```typescript
@Controller('users')
export class UserController {
  @Post()
  @Permissions('write:user')  // Requer permissão específica
  async create(@Body() dto: CreateUserDto) {
    // ...
  }

  @Get()
  @Permissions('read:user')
  async findAll() {
    // ...
  }
}
```

---

## 📦 Módulos

### 🔐 Auth Module

Gerencia autenticação e geração de tokens JWT.

**Endpoints:**
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/auth/login` | Autenticação de usuário |

### 👤 User Module

Gerenciamento completo de usuários.

**Endpoints:**
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/user` | Criar usuário |
| `GET` | `/user/me/:id` | Buscar usuário por ID |

### 🎮 Game Module

CRUD completo de jogos.

**Endpoints:**
| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/games` | Criar jogo |
| `GET` | `/games` | Listar jogos |
| `GET` | `/games/:id` | Buscar jogo |
| `PATCH` | `/games/:id` | Atualizar jogo |
| `DELETE` | `/games/:id` | Remover jogo |

**Tipos de Jogo:**
```typescript
enum GameType {
  RPG = 'RPG',
  ACTION = 'ACTION',
  RTS = 'RTS',
  SIMULATION = 'SIMULATION'
}
```

### 🔒 Encryption Module

Serviços de criptografia para comunicação segura.

**Algoritmos Suportados:**

| Algoritmo | Uso |
|-----------|-----|
| **NaCl (TweetNaCl)** | Criptografia de payloads entre sistemas |
| **RSA** | Assinatura digital e verificação |

---

## 🐳 Docker

### Docker Compose

```yaml
services:
  app:
    container_name: template-backend
    ports:
      - '3001:3000'    # API REST
      - '9229:9229'    # Debug
    depends_on:
      - mongo-db

  mongo-db:
    image: mongo:7
    ports:
      - '27017:27017'
```

### Comandos Make

```bash
# Iniciar containers
make up

# Iniciar com rebuild
make up-build

# Parar containers
make down
```

### Build de Produção

O Dockerfile utiliza **multi-stage build** para otimização:

```dockerfile
# Stage 1: Builder
FROM node:22-alpine AS builder
# ... build process

# Stage 2: Production
FROM node:22-alpine
# ... minimal production image
```

---

## 🧪 Testes

```bash
# Testes unitários
pnpm test

# Testes em modo watch
pnpm test:watch

# Testes com cobertura
pnpm test:cov

# Testes e2e
pnpm test:e2e
```

---

## 📊 Logging

O sistema utiliza **Pino** para logging estruturado com suporte a pretty-print em desenvolvimento.

```typescript
// Exemplo de log estruturado
{
  "traceId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2025-01-05T10:30:00.000Z",
  "level": "info",
  "message": "Usuário criado com sucesso",
  "module": "User",
  "userId": "user-123",
  "email": "user@example.com"
}
```

### Níveis de Log

| Nível | Uso |
|-------|-----|
| `error` | Erros críticos |
| `warn` | Avisos importantes |
| `info` | Informações gerais |
| `debug` | Debug detalhado |

---

## 📝 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `pnpm start` | Inicia o servidor |
| `pnpm start:dev` | Modo desenvolvimento (hot-reload) |
| `pnpm start:debug` | Modo debug |
| `pnpm start:prod` | Modo produção |
| `pnpm build` | Build do projeto |
| `pnpm lint` | Lint do código |
| `pnpm format` | Formatação com Prettier |
| `pnpm test` | Executa testes |

---

## 🤝 Contribuição

1. Faça um Fork do projeto
2. Crie sua Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a Branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto é **proprietário** e de uso restrito. Todos os direitos reservados.

---

<p align="center">
  <sub>Desenvolvido com ❤️ pela equipe LuckSpin</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Made%20with-NestJS-E0234E?style=for-the-badge&logo=nestjs" alt="Made with NestJS" />
</p>
