# Dockerfile para produção NestJS
FROM node:22-alpine AS builder

WORKDIR /app

# Copia apenas os arquivos necessários para instalar dependências
COPY package.json pnpm-lock.yaml ./

# Instala dependências de produção e build
RUN npm install -g pnpm && pnpm install --frozen-lockfile --prod=false

# Copia o restante do código
COPY . .

# Build do projeto
RUN pnpm run build

# ---
# Imagem final para produção
FROM node:22-alpine
WORKDIR /app

# Copia apenas o build e dependências de produção
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/rpc ./rpc

ENV NODE_ENV=dev

CMD ["node", "dist/src/main.js"]
