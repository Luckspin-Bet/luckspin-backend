#!/bin/bash

# Script para popular ambiente local via API
# Requer: jq, curl, mongosh

# Validação de dependências
for cmd in jq curl mongosh; do
  if ! command -v $cmd &> /dev/null; then
    echo "Erro: O comando '$cmd' não está instalado. Por favor, instale-o antes de executar o script."
    exit 1
  fi
done

API_URL="http://localhost:3001"

MONGO_URI="${MONGO_URI:-mongodb://localhost:27017}"
CORE_DB="${CORE_DB:-hub_core}"

# Admin (preexistente no banco - ver local/user.json). Usado para criar o tenant.
ADMIN_EMAIL="fu@lano.com"
ADMIN_PASSWORD="123"

# Garantir que o usuário admin exista no MongoDB (upsert)
echo "Garantindo usuário admin '$ADMIN_EMAIL' no MongoDB ($CORE_DB)..."
mongosh "$MONGO_URI/$CORE_DB" --eval "db.users.updateOne({email: '$ADMIN_EMAIL'}, {\$setOnInsert: { public_id: new ObjectId().toString(), email: '$ADMIN_EMAIL', name: 'Admin', password: '$ADMIN_PASSWORD', permissions: ['*'] }}, {upsert: true})" || { echo "Falha ao inserir/verificar admin no MongoDB"; exit 1; }

# Tenant que será criado
TENANT_SLUG="nebula-slug"
TENANT_SUBDOMAIN="nebula"
TENANT_DBNAME="nebula_core"

# Novo usuário que será criado e vinculado ao tenant
NEW_USER_EMAIL="operator@nebula.test"
NEW_USER_PASSWORD="123456"
NEW_USER_NAME="Operator Nebula"
NEW_USER_ROLE="admin"

# Payloads para criação de Game / Operator / Channel (serão executados COMO new user)
GAME_PAYLOAD='{
  "slug": "nebula-slug",
  "name": "Game Name",
  "type": "RPG",
  "publicKey": "MCYYKguRoMaBMv9oLLERh4FvnxBxIeOF97Vp9k6Buj0=",
  "url_host": "url_host",
  "thumbnail": "https://example.com/thumb.png",
  "small_icon": "https://example.com/small.png",
  "large_icon": "https://example.com/large.png",
  "active": true,
  "access_token": "alphanumericData"
}'
OPERATOR_PAYLOAD='{
  "name": "Operador X",
  "host": "host.com",
  "operatorAccessToken": "operator-access-token",
  "channels": [
    "channel1",
    "channel2"
  ]
}'
CHANNEL_PAYLOAD='{
  "name": "nebula-channel",
  "gameId": "nebula-slug"
}'

# Autenticar e obter token JWT
echo "Autenticando admin para criação do tenant..."
LOGIN_PAYLOAD=$(jq -n --arg email "$ADMIN_EMAIL" --arg password "$ADMIN_PASSWORD" '{email: $email, password: $password}')
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "$LOGIN_PAYLOAD" | jq -r '.access_token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo "Erro ao autenticar admin. Verifique email e senha."
  exit 1
fi
echo "Token JWT do admin obtido."

# 1) Criar Tenant via API (usando admin)
echo "Criando tenant $TENANT_SLUG..."
TENANT_PAYLOAD=$(jq -n --arg slug "$TENANT_SLUG" --arg subdomain "$TENANT_SUBDOMAIN" --arg dbName "$TENANT_DBNAME" '{slug: $slug, subdomain: $subdomain, dbName: $dbName}')
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/tenants" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "$TENANT_PAYLOAD")
HTTP_STATUS=$(echo "$RESPONSE" | tail -n1)
HTTP_BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_STATUS" -ge 400 ]; then
  echo "Erro ao criar tenant. Status: $HTTP_STATUS, body: $HTTP_BODY"
  exit 1
fi

TENANT_ID=$(echo "$HTTP_BODY" | jq -r '._id // .id // ._id["$oid"] // empty')

if [ -z "$TENANT_ID" ] || [ "$TENANT_ID" == "null" ]; then
  echo "Não foi possível recuperar o _id do tenant. Verifique se a criação foi bem-sucedida."
  exit 1
fi
echo "Tenant criado com _id: $TENANT_ID"

# 2) Criar novo usuário vinculado ao tenant (usando admin)
echo "Criando novo usuário $NEW_USER_EMAIL vinculado ao tenant..."
NEW_USER_PAYLOAD=$(jq -n --arg email "$NEW_USER_EMAIL" --arg name "$NEW_USER_NAME" --arg password "$NEW_USER_PASSWORD" --arg role "$NEW_USER_ROLE" --arg tenant_id "$TENANT_ID" '{email: $email, name: $name, password: $password, role: $role, tenant_id: $tenant_id}')
USER_CREATE_RESP=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/user" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "$NEW_USER_PAYLOAD")

# Separate body and status
HTTP_STATUS=$(echo "$USER_CREATE_RESP" | tail -n1)
HTTP_BODY=$(echo "$USER_CREATE_RESP" | sed '$d')

if echo "$HTTP_BODY" | grep -qi "Role not found" || [ "$HTTP_STATUS" -eq 400 -a -z "$HTTP_BODY" ]; then
  echo "Role not found. Inserting role '$NEW_USER_ROLE' into MongoDB and retrying..."
  MONGO_URI="${MONGO_URI:-mongodb://localhost:27017}"
  CORE_DB="${CORE_DB:-hub_core}"

  mongosh "$MONGO_URI/$CORE_DB" --eval "db.roles.insertOne({name: 'Admin', slug: '$NEW_USER_ROLE', permissions: ['*']})"

  # Retry user creation
  USER_CREATE_RESP=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/user" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$NEW_USER_PAYLOAD")
  HTTP_STATUS=$(echo "$USER_CREATE_RESP" | tail -n1)
  HTTP_BODY=$(echo "$USER_CREATE_RESP" | sed '$d')
fi

if [ "$HTTP_STATUS" -ge 400 ]; then
  echo "Falha ao criar usuário. Status: $HTTP_STATUS, body: $HTTP_BODY"
  exit 1
fi
echo "Usuário criado com sucesso."

# 3) Autenticar como novo usuário e usar esse token para demais criações
echo "Autenticando novo usuário..."
NEW_LOGIN_PAYLOAD=$(jq -n --arg email "$NEW_USER_EMAIL" --arg password "$NEW_USER_PASSWORD" '{email: $email, password: $password}')
NEW_TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "$NEW_LOGIN_PAYLOAD" | jq -r '.access_token')

if [ "$NEW_TOKEN" == "null" ] || [ -z "$NEW_TOKEN" ]; then
  echo "Erro ao autenticar novo usuário. Verifique criação e roles existentes."
  exit 1
fi
echo "Token do novo usuário obtido."

# Criar Game como novo usuário (passando x-tenant-id = tenant slug)
echo "Criando Game..."
GAME_ID=$(curl -s -X POST "$API_URL/games" \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: $TENANT_SLUG" \
  -H "Authorization: Bearer $NEW_TOKEN" \
  -d "$GAME_PAYLOAD" | jq -r '.id // ._id // .gameId')

if [ -z "$GAME_ID" ] || [ "$GAME_ID" == "null" ]; then
  echo "Erro ao criar Game. Verifique os dados enviados."
  exit 1
fi
echo "Game criado: $GAME_ID"


echo "Ambiente populado com sucesso!"