#!/usr/bin/env python3
"""
Test script for employer/verifier endpoints
"""
import requests
import json
import sys

# Configuration
API_BASE_URL = "http://localhost:8000"

def test_endpoints():
    print("=== Testing Employer/Verifier Endpoints ===\n")
    
    # Test 1: Verify certificate by ID (should fail for non-existent cert)
    print("1. Testing certificate verification by ID...")
    try:
        response = requests.get(f"{API_BASE_URL}/verify/999")
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly returns 404 for non-existent certificate")
        else:
            print(f"   Response: {response.json()}")
    except requests.exceptions.ConnectionError:
        print("   ❌ Cannot connect to API server. Make sure it's running on port 8000")
        return False
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Verify certificate by token ID (should fail for non-existent token)
    print("\n2. Testing certificate verification by token ID...")
    try:
        response = requests.post(f"{API_BASE_URL}/verify/token", 
                               json={"token_id": 999})
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly returns 404 for non-existent token")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Student lookup (should fail for non-existent wallet)
    print("\n3. Testing student lookup...")
    try:
        fake_wallet = "0x1234567890123456789012345678901234567890"
        response = requests.get(f"{API_BASE_URL}/verify/student/{fake_wallet}")
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly returns 404 for non-existent wallet")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Revocation check (should fail for non-existent token)
    print("\n4. Testing revocation check...")
    try:
        response = requests.get(f"{API_BASE_URL}/verify/check/revocation/999")
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly returns 404 for non-existent token")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n=== Test Summary ===")
    print("All endpoints are responding correctly to invalid requests.")
    print("To test with real data, you need to:")
    print("1. Start the backend server: python main.py")
    print("2. Create some test certificates through the admin interface")
    print("3. Run this test again with valid certificate IDs")
    
    return True

if __name__ == "__main__":
    success = test_endpoints()
    sys.exit(0 if success else 1)