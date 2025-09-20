import pytest
from fastapi.testclient import TestClient
from main import app
from models import create_db_and_tables
import asyncio
import json

# Run database setup
asyncio.run(create_db_and_tables())

client = TestClient(app)

def test_create_admin():
    data = {
        "username": "admin",
        "password": "password123"
    }
    response = client.post("/admins/", json=data)
    assert response.status_code == 200
    assert response.json()["username"] == "admin"

def test_login():
    data = {
        "username": "admin",
        "password": "password123"
    }
    response = client.post("/admins/login", json=data)
    assert response.status_code == 200
    assert "access_token" in response.json()

def test_get_admins():
    response = client.get("/admins/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_issue_certificate():
    # First, get token from login
    login_data = {"username": "admin", "password": "password123"}
    login_response = client.post("/admins/login", json=login_data)
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    cert_data = {
        "student_name": "John Doe",
        "degree": "Bachelor of Science",
        "year": "2023",
        "student_wallet": "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
        "ipfs_hash": "QmTestHash"
    }
    response = client.post("/certificates/issue", json=cert_data, headers=headers)
    assert response.status_code == 200
    assert "id" in response.json()

def test_get_certificates():
    response = client.get("/certificates/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_revoke_certificate():
    # Assume certificate id 1 exists
    login_data = {"username": "admin", "password": "password123"}
    login_response = client.post("/admins/login", json=login_data)
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.put("/certificates/revoke/1", headers=headers)
    assert response.status_code == 200

def test_bulk_issue():
    login_data = {"username": "admin", "password": "password123"}
    login_response = client.post("/admins/login", json=login_data)
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create a CSV string
    csv_data = "student_name,degree,year,student_wallet,ipfs_hash\nJane Doe,Master of Arts,2024,0x1234567890abcdef,ipfs://hash2"
    files = {"file": ("certificates.csv", csv_data, "text/csv")}
    response = client.post("/certificates/bulk_issue", files=files, headers=headers)
    assert response.status_code == 200

def test_get_transactions():
    response = client.get("/transactions/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_verify_certificate():
    # Assume certificate id 1
    response = client.get("/verify/1")
    assert response.status_code == 200
    assert "certificate" in response.json()

if __name__ == "__main__":
    pytest.main([__file__])