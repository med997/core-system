import requests
import json
import sys

BASE_URL = "http://localhost:3000/api"
EMAIL = "admin@core.com" # Using the user from seed
PASSWORD = "password123" # Default password

def login():
    url = f"{BASE_URL}/auth/login"
    payload = {"email": EMAIL, "password": PASSWORD}
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 201 or response.status_code == 200:
            print(f"✅ Auth Login Success")
            return response.json().get("access_token")
        else:
            print(f"❌ Auth Login Failed: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        print(f"❌ Auth Login Error: {e}")
        return None

def test_endpoint(method, path, token, payload=None, description=""):
    url = f"{BASE_URL}{path}"
    headers = {"Authorization": f"Bearer {token}"}
    try:
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=payload)
        elif method == "PUT":
            response = requests.put(url, headers=headers, json=payload)
        elif method == "PATCH":
            response = requests.patch(url, headers=headers, json=payload)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        
        status = response.status_code
        if 200 <= status < 300:
            print(f"✅ [{status}] {method} {path} - {description}")
        else:
            print(f"⚠️ [{status}] {method} {path} - {description} (Body: {response.text[:100]}...)")
    except Exception as e:
        print(f"❌ ERROR {method} {path}: {e}")

def run_tests():
    print("🚀 Starting API Verification...")
    token = login()
    if not token:
        sys.exit(1)
    
    # --- Users ---
    test_endpoint("GET", "/users", token, description="List all users")
    test_endpoint("GET", f"/users/profile?email={EMAIL}", token, description="Get User Profile")
    
    # --- Roles ---
    test_endpoint("GET", "/roles", token, description="List all roles")
    
    # --- Organizations ---
    test_endpoint("GET", "/organizations", token, description="List organizations")
    test_endpoint("GET", "/organizations/tree", token, description="Get organization tree")
    
    # --- Business Profile ---
    test_endpoint("GET", "/business/my-business", token, description="Get My Business Profile")
    
    # --- Accounting ---
    test_endpoint("GET", "/accounting/accounts", token, description="List Accounts")
    test_endpoint("GET", "/accounting/accounts/tree", token, description="Get Chart of Accounts Tree")
    test_endpoint("GET", "/accounting/journals", token, description="List Journal Entries")
    
    # --- Settings ---
    test_endpoint("GET", "/settings", token, description="List Settings")
    
    # --- Reconciliation ---
    test_endpoint("GET", "/reconciliation/basket", token, description="Get Reconciliation Basket")
    test_endpoint("GET", "/reconciliation/transactions/pending", token, description="Get Pending Transactions")

if __name__ == "__main__":
    run_tests()
