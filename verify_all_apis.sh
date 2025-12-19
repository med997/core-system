#!/bin/bash

BASE_URL="http://localhost:3000/api"
EMAIL="admin@core.com"
PASSWORD="admin123"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo "🚀 Starting API Verification..."

# 1. Login
echo "Logging in..."
LOGIN_RES=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$EMAIL\", \"password\": \"$PASSWORD\"}")

TOKEN=$(echo $LOGIN_RES | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Login Failed${NC}"
  echo "Response: $LOGIN_RES"
  exit 1
else
  echo -e "${GREEN}✅ Login Success${NC}"
fi

# Function to test endpoint
test_endpoint() {
  METHOD=$1
  PATH=$2
  DESC=$3
  
  RES=$(/usr/bin/curl -s -o /dev/null -w "%{http_code}" -X $METHOD "$BASE_URL$PATH" -H "Authorization: Bearer $TOKEN")
  
  if [[ "$RES" =~ ^2 ]]; then
    echo -e "${GREEN}✅ [$RES] $METHOD $PATH - $DESC${NC}"
  else
    echo -e "${RED}⚠️ [$RES] $METHOD $PATH - $DESC${NC}"
  fi
}

# --- Users ---
test_endpoint "GET" "/users" "List all users"
test_endpoint "GET" "/users/profile?email=$EMAIL" "Get User Profile"

# --- Roles ---
test_endpoint "GET" "/roles" "List all roles"

# --- Organizations ---
test_endpoint "GET" "/organizations" "List organizations"
test_endpoint "GET" "/organizations/tree" "Get organization tree"

# --- Business Profile ---
test_endpoint "GET" "/business/my-business" "Get My Business Profile"

# --- Accounting ---
test_endpoint "GET" "/accounting/accounts" "List Accounts"
test_endpoint "GET" "/accounting/accounts/tree" "Get Chart of Accounts Tree"
test_endpoint "GET" "/accounting/journals" "List Journal Entries"

# --- Settings ---
test_endpoint "GET" "/settings" "List Settings"

# --- Reconciliation ---
test_endpoint "GET" "/reconciliation/basket" "Get Reconciliation Basket"
test_endpoint "GET" "/reconciliation/transactions/pending" "Get Pending Transactions"
