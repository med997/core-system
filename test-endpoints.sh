#!/bin/bash

echo "🧪 Testing tRPC Endpoints..."
echo "================================"

BASE_URL="http://localhost:3000/api/trpc"

# Test Health
echo -e "\n1. Testing Health Check..."
curl -s http://localhost:3000/api/health | jq '.' || echo "❌ Health check failed"

# Test Auth Login
echo -e "\n2. Testing Auth Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth.login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
echo "$LOGIN_RESPONSE" | jq '.' || echo "❌ Login failed"
TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.result.data.json.access_token // empty')

# Test Queries (no input required)
echo -e "\n3. Testing Queries (no input)..."
ENDPOINTS=(
  "users.findAll"
  "roles.findAll"
  "organizations.getStations"
  "organizations.findMyBusiness"
  "accounting.findAllAccounts"
  "accounting.getAccountTree"
  "reconciliation.getPendingTransactions"
  "inventory.categories.findTree"
  "inventory.items.getLowStockItems"
  "inventory.units.findBaseUnits"
  "inventory.warehouses.findAll"
)

for endpoint in "${ENDPOINTS[@]}"; do
  echo -e "\n   Testing: $endpoint"
  RESPONSE=$(curl -s "$BASE_URL/$endpoint")
  if echo "$RESPONSE" | jq -e '.error' > /dev/null 2>&1; then
    ERROR_MSG=$(echo "$RESPONSE" | jq -r '.error.json.message // .error.json.code // "Unknown error"')
    echo "   ❌ Error: $ERROR_MSG"
  else
    echo "   ✅ Success"
  fi
done

# Test Queries with optional input
echo -e "\n4. Testing Queries (with optional input)..."
ENDPOINTS_WITH_INPUT=(
  "settings.findAll"
  "inventory.categories.findAll"
  "inventory.items.findAll"
  "inventory.units.findAll"
)

for endpoint in "${ENDPOINTS_WITH_INPUT[@]}"; do
  echo -e "\n   Testing: $endpoint"
  RESPONSE=$(curl -s "$BASE_URL/$endpoint")
  if echo "$RESPONSE" | jq -e '.error' > /dev/null 2>&1; then
    ERROR_MSG=$(echo "$RESPONSE" | jq -r '.error.json.message // .error.json.code // "Unknown error"')
    echo "   ❌ Error: $ERROR_MSG"
  else
    echo "   ✅ Success"
  fi
done

echo -e "\n================================"
echo "✅ Testing Complete!"

