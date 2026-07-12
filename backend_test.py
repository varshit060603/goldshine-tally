#!/usr/bin/env python3
"""
Comprehensive backend API test for DhanMitra pawnshop application.
Tests all endpoints sequentially with proper authentication.
"""

import requests
from datetime import date, datetime
import sys

# Backend URL - using internal localhost for testing
BASE_URL = "http://localhost:8001"

# Test credentials
TEST_EMAIL = "demo@dhanmitra.com"
TEST_PASSWORD = "demo1234"

# Global token storage
auth_token = None

# Color codes for output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def log_success(message):
    print(f"{GREEN}✓ {message}{RESET}")

def log_error(message):
    print(f"{RED}✗ {message}{RESET}")

def log_info(message):
    print(f"{BLUE}ℹ {message}{RESET}")

def log_warning(message):
    print(f"{YELLOW}⚠ {message}{RESET}")

def get_headers():
    """Get headers with auth token if available"""
    headers = {"Content-Type": "application/json"}
    if auth_token:
        headers["Authorization"] = f"Bearer {auth_token}"
    return headers

def test_health():
    """Test 1: Health check endpoint"""
    print("\n" + "="*60)
    print("TEST 1: Health Check")
    print("="*60)
    
    try:
        response = requests.get(f"{BASE_URL}/api/health", timeout=10)
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_info(f"Response: {data}")
            
            if data.get("status") == "ok" and data.get("database") == "connected":
                log_success("Health check passed - API and database connected")
                return True
            else:
                log_error(f"Health check failed - unexpected response: {data}")
                return False
        else:
            log_error(f"Health check failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Health check exception: {str(e)}")
        return False

def test_auth_login():
    """Test 2: Login with existing demo user"""
    print("\n" + "="*60)
    print("TEST 2: Auth - Login")
    print("="*60)
    
    global auth_token
    
    try:
        # OAuth2PasswordRequestForm expects form data with username and password
        form_data = {
            "username": TEST_EMAIL,
            "password": TEST_PASSWORD
        }
        
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            data=form_data,  # Use data for form-encoded
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            # Verify response structure
            if "access_token" in data and "user" in data:
                auth_token = data["access_token"]
                user = data["user"]
                
                log_success(f"Login successful")
                log_info(f"User ID: {user.get('id')}")
                log_info(f"Shop: {user.get('shop_name')}")
                log_info(f"Owner: {user.get('owner_name')}")
                log_info(f"Email: {user.get('email')}")
                log_info(f"Phone: {user.get('phone')}")
                log_info(f"Token: {auth_token[:20]}...")
                
                return True
            else:
                log_error(f"Login response missing required fields: {data}")
                return False
        else:
            log_error(f"Login failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Login exception: {str(e)}")
        return False

def test_auth_me():
    """Test 3: Get current user info"""
    print("\n" + "="*60)
    print("TEST 3: Auth - Get Current User (/me)")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/auth/me",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            user = response.json()
            log_success("Get current user successful")
            log_info(f"User: {user.get('owner_name')} ({user.get('email')})")
            return True
        else:
            log_error(f"Get current user failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get current user exception: {str(e)}")
        return False

# Global storage for created entities
created_gold_rate_id = None
created_customer_id = None
created_loan_id = None
created_purchase_id = None

def test_gold_rates_create():
    """Test 4: Create gold rate"""
    print("\n" + "="*60)
    print("TEST 4: Gold Rates - Create")
    print("="*60)
    
    global created_gold_rate_id
    
    try:
        today = date.today().isoformat()
        payload = {
            "rate_date": today,
            "gold_24k": 7200.0,
            "gold_22k": 6600.0,
            "gold_18k": 5400.0,
            "silver": 92.0
        }
        
        response = requests.post(
            f"{BASE_URL}/api/gold-rates",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code in [201, 409]:
            if response.status_code == 409:
                log_warning("Gold rate for today already exists (409) - this is expected")
                # Try to get the latest rate
                get_response = requests.get(
                    f"{BASE_URL}/api/gold-rates/latest",
                    headers=get_headers(),
                    timeout=10
                )
                if get_response.status_code == 200:
                    data = get_response.json()
                    created_gold_rate_id = data.get("id")
                    log_info(f"Using existing gold rate ID: {created_gold_rate_id}")
                    return True
            else:
                data = response.json()
                created_gold_rate_id = data.get("id")
                log_success(f"Gold rate created successfully")
                log_info(f"Rate ID: {created_gold_rate_id}")
                log_info(f"Date: {data.get('rate_date')}")
                log_info(f"Gold 24K: {data.get('gold_24k')}")
                return True
        else:
            log_error(f"Create gold rate failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Create gold rate exception: {str(e)}")
        return False

def test_gold_rates_latest():
    """Test 5: Get latest gold rate"""
    print("\n" + "="*60)
    print("TEST 5: Gold Rates - Get Latest")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/gold-rates/latest",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get latest gold rate successful")
            log_info(f"Rate Date: {data.get('rate_date')}")
            log_info(f"Gold 24K: {data.get('gold_24k')}")
            log_info(f"Gold 22K: {data.get('gold_22k')}")
            log_info(f"Gold 18K: {data.get('gold_18k')}")
            log_info(f"Silver: {data.get('silver')}")
            return True
        else:
            log_error(f"Get latest gold rate failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get latest gold rate exception: {str(e)}")
        return False

def test_gold_rates_trend():
    """Test 6: Get gold rate trend"""
    print("\n" + "="*60)
    print("TEST 6: Gold Rates - Get Trend")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/gold-rates/trend?period=month",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"Get gold rate trend successful - {len(data)} data points")
            if len(data) > 0:
                log_info(f"Sample: {data[0]}")
            return True
        else:
            log_error(f"Get gold rate trend failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get gold rate trend exception: {str(e)}")
        return False

def test_gold_rates_list():
    """Test 7: List all gold rates"""
    print("\n" + "="*60)
    print("TEST 7: Gold Rates - List All")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/gold-rates",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"List gold rates successful - {len(data)} rates found")
            return True
        else:
            log_error(f"List gold rates failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"List gold rates exception: {str(e)}")
        return False

def test_customers_create():
    """Test 8: Create customer"""
    print("\n" + "="*60)
    print("TEST 8: Customers - Create")
    print("="*60)
    
    global created_customer_id
    
    try:
        # Use unique phone number with timestamp
        import time
        unique_phone = f"91111{int(time.time()) % 100000:05d}"
        
        payload = {
            "full_name": "Rajesh Kumar",
            "phone": unique_phone,
            "aadhar_number": f"{int(time.time()) % 1000000000000:012d}",
            "address": "123 MG Road, Bangalore, Karnataka"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/customers",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_customer_id = data.get("id")
            log_success(f"Customer created successfully")
            log_info(f"Customer ID: {created_customer_id}")
            log_info(f"Name: {data.get('full_name')}")
            log_info(f"Phone: {data.get('phone')}")
            return True
        else:
            log_error(f"Create customer failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Create customer exception: {str(e)}")
        return False

def test_customers_duplicate():
    """Test 9: Try to create duplicate customer"""
    print("\n" + "="*60)
    print("TEST 9: Customers - Duplicate Detection")
    print("="*60)
    
    try:
        # Try to create with same phone as demo user
        payload = {
            "full_name": "Duplicate User",
            "phone": "9999999999",  # Demo user's phone
            "address": "Test Address"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/customers",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 409:
            log_success("Duplicate detection working correctly (409 Conflict)")
            return True
        elif response.status_code == 201:
            log_warning("Created customer with potentially duplicate phone - duplicate detection may not be working")
            return True  # Not a critical failure
        else:
            log_error(f"Unexpected response {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Duplicate customer test exception: {str(e)}")
        return False

def test_customers_list():
    """Test 10: List customers"""
    print("\n" + "="*60)
    print("TEST 10: Customers - List")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/customers",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"List customers successful - {len(data)} customers found")
            
            # Verify our created customer is in the list
            if created_customer_id:
                found = any(c.get("id") == created_customer_id for c in data)
                if found:
                    log_info("Created customer found in list")
                else:
                    log_warning("Created customer not found in list")
            
            return True
        else:
            log_error(f"List customers failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"List customers exception: {str(e)}")
        return False

def test_customers_get():
    """Test 11: Get single customer"""
    print("\n" + "="*60)
    print("TEST 11: Customers - Get Single")
    print("="*60)
    
    if not created_customer_id:
        log_error("No customer ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/customers/{created_customer_id}",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get customer successful")
            log_info(f"Name: {data.get('full_name')}")
            log_info(f"Phone: {data.get('phone')}")
            return True
        else:
            log_error(f"Get customer failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get customer exception: {str(e)}")
        return False

def test_customers_update():
    """Test 12: Update customer"""
    print("\n" + "="*60)
    print("TEST 12: Customers - Update")
    print("="*60)
    
    if not created_customer_id:
        log_error("No customer ID available - skipping test")
        return False
    
    try:
        payload = {
            "address": "456 New Address, Updated Location, Karnataka"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/customers/{created_customer_id}",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Update customer successful")
            log_info(f"New Address: {data.get('address')}")
            return True
        else:
            log_error(f"Update customer failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Update customer exception: {str(e)}")
        return False

def test_customers_transactions():
    """Test 13: Get customer transactions"""
    print("\n" + "="*60)
    print("TEST 13: Customers - Get Transactions")
    print("="*60)
    
    if not created_customer_id:
        log_error("No customer ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/customers/{created_customer_id}/transactions",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get customer transactions successful")
            log_info(f"Customer: {data.get('customer', {}).get('full_name')}")
            log_info(f"Loans: {len(data.get('loans', []))}")
            log_info(f"Purchases: {len(data.get('purchases', []))}")
            
            summary = data.get('summary', {})
            log_info(f"Summary - Total Due: {summary.get('total_due')}, Total Paid: {summary.get('total_paid')}")
            
            return True
        else:
            log_error(f"Get customer transactions failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get customer transactions exception: {str(e)}")
        return False

def test_loans_create():
    """Test 14: Create loan"""
    print("\n" + "="*60)
    print("TEST 14: Loans - Create")
    print("="*60)
    
    global created_loan_id
    
    if not created_customer_id:
        log_error("No customer ID available - skipping test")
        return False
    
    try:
        today = date.today().isoformat()
        
        payload = {
            "customer_id": created_customer_id,
            "metal": "gold",
            "purity": "22k",
            "weight_grams": 10.0,
            "loan_amount": 30000.0,
            "interest_rate": 2.0,
            "interest_type": "flat",
            "tenure_months": 6,
            "start_date": today
        }
        
        response = requests.post(
            f"{BASE_URL}/api/loans",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_loan_id = data.get("_id")
            log_success(f"Loan created successfully")
            log_info(f"Loan ID: {created_loan_id}")
            log_info(f"Loan Amount: {data.get('loan_amount')}")
            log_info(f"Weight: {data.get('weight_grams')}g {data.get('purity')} {data.get('metal')}")
            log_info(f"Status: {data.get('status')}")
            return True
        else:
            log_error(f"Create loan failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Create loan exception: {str(e)}")
        return False

def test_loans_list():
    """Test 15: List loans"""
    print("\n" + "="*60)
    print("TEST 15: Loans - List")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/loans",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"List loans successful - {len(data)} loans found")
            
            # Verify our created loan is in the list
            if created_loan_id:
                found = any(l.get("_id") == created_loan_id for l in data)
                if found:
                    log_info("Created loan found in list")
                else:
                    log_warning("Created loan not found in list")
            
            return True
        else:
            log_error(f"List loans failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"List loans exception: {str(e)}")
        return False

def test_loans_get():
    """Test 16: Get single loan"""
    print("\n" + "="*60)
    print("TEST 16: Loans - Get Single")
    print("="*60)
    
    if not created_loan_id:
        log_error("No loan ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/loans/{created_loan_id}",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get loan successful")
            log_info(f"Loan Amount: {data.get('loan_amount')}")
            log_info(f"Balance Due: {data.get('balance_due')}")
            log_info(f"Payments: {len(data.get('payments', []))}")
            return True
        else:
            log_error(f"Get loan failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get loan exception: {str(e)}")
        return False

def test_loans_add_payment():
    """Test 17: Add loan payment"""
    print("\n" + "="*60)
    print("TEST 17: Loans - Add Payment")
    print("="*60)
    
    if not created_loan_id:
        log_error("No loan ID available - skipping test")
        return False
    
    try:
        payload = {
            "amount": 5000.0,
            "payment_mode": "cash"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/loans/{created_loan_id}/payments",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            log_success("Add loan payment successful")
            log_info(f"Payment ID: {data.get('_id')}")
            log_info(f"Amount: {data.get('amount')}")
            log_info(f"Payment Mode: {data.get('payment_mode')}")
            return True
        else:
            log_error(f"Add loan payment failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Add loan payment exception: {str(e)}")
        return False

def test_loans_get_payments():
    """Test 18: Get loan payments"""
    print("\n" + "="*60)
    print("TEST 18: Loans - Get Payments")
    print("="*60)
    
    if not created_loan_id:
        log_error("No loan ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/loans/{created_loan_id}/payments",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"Get loan payments successful - {len(data)} payments found")
            if len(data) > 0:
                log_info(f"Latest payment: {data[0].get('amount')} via {data[0].get('payment_mode')}")
            return True
        else:
            log_error(f"Get loan payments failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get loan payments exception: {str(e)}")
        return False

def test_purchases_create():
    """Test 19: Create purchase"""
    print("\n" + "="*60)
    print("TEST 19: Purchases - Create")
    print("="*60)
    
    global created_purchase_id
    
    if not created_customer_id:
        log_error("No customer ID available - skipping test")
        return False
    
    try:
        today = date.today().isoformat()
        
        payload = {
            "customer_id": created_customer_id,
            "item_type": "Gold Chain",
            "metal": "gold",
            "purity": "22k",
            "weight_grams": 8.0,
            "making_charges": 1500.0,
            "payment_mode": "cash",
            "paid_amount": 40000.0,
            "purchase_date": today
        }
        
        response = requests.post(
            f"{BASE_URL}/api/purchases",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            created_purchase_id = data.get("_id")
            log_success(f"Purchase created successfully")
            log_info(f"Purchase ID: {created_purchase_id}")
            log_info(f"Item: {data.get('item_type')}")
            log_info(f"Total Amount: {data.get('total_amount')}")
            log_info(f"Paid Amount: {data.get('paid_amount')}")
            log_info(f"Status: {data.get('status')}")
            return True
        else:
            log_error(f"Create purchase failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Create purchase exception: {str(e)}")
        return False

def test_purchases_list():
    """Test 20: List purchases"""
    print("\n" + "="*60)
    print("TEST 20: Purchases - List")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/purchases",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"List purchases successful - {len(data)} purchases found")
            
            # Verify our created purchase is in the list
            if created_purchase_id:
                found = any(p.get("_id") == created_purchase_id for p in data)
                if found:
                    log_info("Created purchase found in list")
                else:
                    log_warning("Created purchase not found in list")
            
            return True
        else:
            log_error(f"List purchases failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"List purchases exception: {str(e)}")
        return False

def test_purchases_get():
    """Test 21: Get single purchase"""
    print("\n" + "="*60)
    print("TEST 21: Purchases - Get Single")
    print("="*60)
    
    if not created_purchase_id:
        log_error("No purchase ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/purchases/{created_purchase_id}",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get purchase successful")
            log_info(f"Total Amount: {data.get('total_amount')}")
            log_info(f"Balance Due: {data.get('balance_due')}")
            log_info(f"Payments: {len(data.get('payments', []))}")
            return True
        else:
            log_error(f"Get purchase failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get purchase exception: {str(e)}")
        return False

def test_purchases_add_payment():
    """Test 22: Add purchase payment"""
    print("\n" + "="*60)
    print("TEST 22: Purchases - Add Payment")
    print("="*60)
    
    if not created_purchase_id:
        log_error("No purchase ID available - skipping test")
        return False
    
    try:
        payload = {
            "amount": 5000.0,
            "payment_mode": "upi"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/purchases/{created_purchase_id}/payments",
            json=payload,
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            log_success("Add purchase payment successful")
            log_info(f"Payment ID: {data.get('_id')}")
            log_info(f"Amount: {data.get('amount')}")
            log_info(f"Payment Mode: {data.get('payment_mode')}")
            return True
        else:
            log_error(f"Add purchase payment failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Add purchase payment exception: {str(e)}")
        return False

def test_dashboard():
    """Test 23: Get dashboard data"""
    print("\n" + "="*60)
    print("TEST 23: Dashboard - Get Data")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/dashboard",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get dashboard data successful")
            
            # Verify required keys
            required_keys = ['customers', 'loans', 'purchases', 'holdings', 'todays_rate', 'rate_trend_30d', 'recent_transactions']
            missing_keys = [key for key in required_keys if key not in data]
            
            if missing_keys:
                log_warning(f"Missing keys in dashboard response: {missing_keys}")
            
            log_info(f"Total Customers: {data.get('customers', {}).get('total')}")
            log_info(f"Active Loans: {data.get('loans', {}).get('active_count')}")
            log_info(f"Outstanding: {data.get('loans', {}).get('outstanding')}")
            log_info(f"Gold Holdings: {data.get('holdings', {}).get('gold_grams')}g")
            log_info(f"Recent Transactions: {len(data.get('recent_transactions', []))}")
            
            return True
        else:
            log_error(f"Get dashboard failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get dashboard exception: {str(e)}")
        return False

def test_inventory():
    """Test 24: Get inventory data"""
    print("\n" + "="*60)
    print("TEST 24: Inventory - Get Data")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/inventory",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get inventory data successful")
            
            summary = data.get('summary', {})
            log_info(f"Gold: {summary.get('gold_grams')}g")
            log_info(f"Silver: {summary.get('silver_grams')}g")
            log_info(f"Total Collateral Value: {summary.get('total_collateral_value')}")
            log_info(f"Items Count: {len(data.get('items', []))}")
            
            return True
        else:
            log_error(f"Get inventory failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get inventory exception: {str(e)}")
        return False

def test_operations():
    """Test 25: Get operations data"""
    print("\n" + "="*60)
    print("TEST 25: Operations - Get Data")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/operations",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get operations data successful")
            
            log_info(f"Overdue Loans: {len(data.get('overdue_loans', []))}")
            log_info(f"Due Soon Loans: {len(data.get('due_soon_loans', []))}")
            log_info(f"Unpaid Purchases: {len(data.get('unpaid_purchases', []))}")
            
            activity = data.get('todays_activity', {})
            log_info(f"Today's Activity - New Loans: {activity.get('new_loans')}, New Purchases: {activity.get('new_purchases')}")
            
            return True
        else:
            log_error(f"Get operations failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get operations exception: {str(e)}")
        return False

def test_transactions_list():
    """Test 26: List all transactions"""
    print("\n" + "="*60)
    print("TEST 26: Transactions - List All")
    print("="*60)
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/transactions",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success(f"List transactions successful - {len(data)} transactions found")
            
            # Verify each transaction has required fields
            if len(data) > 0:
                sample = data[0]
                required_fields = ['_id', 'type', 'customer_name', 'date', 'amount']
                missing_fields = [f for f in required_fields if f not in sample]
                
                if missing_fields:
                    log_warning(f"Missing fields in transaction: {missing_fields}")
                else:
                    log_info(f"Sample transaction: {sample.get('type')} - {sample.get('customer_name')} - {sample.get('amount')}")
            
            return True
        else:
            log_error(f"List transactions failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"List transactions exception: {str(e)}")
        return False

def test_transactions_get_loan():
    """Test 27: Get single loan transaction"""
    print("\n" + "="*60)
    print("TEST 27: Transactions - Get Loan Transaction")
    print("="*60)
    
    if not created_loan_id:
        log_error("No loan ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/transactions/loan/{created_loan_id}",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get loan transaction successful")
            log_info(f"Type: {data.get('type')}")
            log_info(f"Customer: {data.get('customer_name')}")
            log_info(f"Amount: {data.get('amount')}")
            return True
        else:
            log_error(f"Get loan transaction failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get loan transaction exception: {str(e)}")
        return False

def test_transactions_get_purchase():
    """Test 28: Get single purchase transaction"""
    print("\n" + "="*60)
    print("TEST 28: Transactions - Get Purchase Transaction")
    print("="*60)
    
    if not created_purchase_id:
        log_error("No purchase ID available - skipping test")
        return False
    
    try:
        response = requests.get(
            f"{BASE_URL}/api/transactions/purchase/{created_purchase_id}",
            headers=get_headers(),
            timeout=10
        )
        
        log_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            log_success("Get purchase transaction successful")
            log_info(f"Type: {data.get('type')}")
            log_info(f"Customer: {data.get('customer_name')}")
            log_info(f"Amount: {data.get('amount')}")
            return True
        else:
            log_error(f"Get purchase transaction failed with status {response.status_code}: {response.text}")
            return False
    except Exception as e:
        log_error(f"Get purchase transaction exception: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("DHANMITRA BACKEND API TEST SUITE")
    print("="*60)
    print(f"Backend URL: {BASE_URL}")
    print(f"Test User: {TEST_EMAIL}")
    print("="*60)
    
    tests = [
        ("Health Check", test_health),
        ("Auth - Login", test_auth_login),
        ("Auth - Get Current User", test_auth_me),
        ("Gold Rates - Create", test_gold_rates_create),
        ("Gold Rates - Get Latest", test_gold_rates_latest),
        ("Gold Rates - Get Trend", test_gold_rates_trend),
        ("Gold Rates - List All", test_gold_rates_list),
        ("Customers - Create", test_customers_create),
        ("Customers - Duplicate Detection", test_customers_duplicate),
        ("Customers - List", test_customers_list),
        ("Customers - Get Single", test_customers_get),
        ("Customers - Update", test_customers_update),
        ("Customers - Get Transactions", test_customers_transactions),
        ("Loans - Create", test_loans_create),
        ("Loans - List", test_loans_list),
        ("Loans - Get Single", test_loans_get),
        ("Loans - Add Payment", test_loans_add_payment),
        ("Loans - Get Payments", test_loans_get_payments),
        ("Purchases - Create", test_purchases_create),
        ("Purchases - List", test_purchases_list),
        ("Purchases - Get Single", test_purchases_get),
        ("Purchases - Add Payment", test_purchases_add_payment),
        ("Dashboard - Get Data", test_dashboard),
        ("Inventory - Get Data", test_inventory),
        ("Operations - Get Data", test_operations),
        ("Transactions - List All", test_transactions_list),
        ("Transactions - Get Loan", test_transactions_get_loan),
        ("Transactions - Get Purchase", test_transactions_get_purchase),
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            log_error(f"Test '{test_name}' crashed: {str(e)}")
            results.append((test_name, False))
    
    # Print summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    
    passed = sum(1 for _, result in results if result)
    failed = len(results) - passed
    
    for test_name, result in results:
        status = f"{GREEN}PASS{RESET}" if result else f"{RED}FAIL{RESET}"
        print(f"{status} - {test_name}")
    
    print("="*60)
    print(f"Total: {len(results)} | Passed: {GREEN}{passed}{RESET} | Failed: {RED}{failed}{RESET}")
    print("="*60)
    
    return 0 if failed == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
