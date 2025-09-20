from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from models import Certificate, Transaction, get_db
from pydantic import BaseModel
from typing import List
import json
import pandas as pd
from io import StringIO
import datetime
from web3 import Web3
# import pinata  # For IPFS
from auth import get_current_user

# Connect to Ganache
w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))
if not w3.is_connected():
    print("Warning: Not connected to Ganache")

# Load contract details
try:
    with open('contract_address.txt', 'r') as f:
        contract_address = f.read().strip()
    with open('contract_abi.json', 'r') as f:
        contract_abi = json.load(f)
    contract = w3.eth.contract(address=contract_address, abi=contract_abi)
except FileNotFoundError:
    print("Contract files not found, using mock")
    contract_address = None
    contract_abi = None
    contract = None

account = w3.eth.accounts[0] if w3.eth.accounts else None

router = APIRouter()

class CertificateCreate(BaseModel):
    student_name: str
    degree: str
    year: str
    student_wallet: str
    ipfs_hash: str

class CertificateResponse(BaseModel):
    id: int
    student_name: str
    degree: str
    year: str
    wallet_address: str
    ipfs_hash: str
    blockchain_tx: str
    status: str

@router.get("/dashboard", dependencies=[])
def get_dashboard(db: Session = Depends(get_db)):
    issued = db.query(Certificate).filter(Certificate.status == "issued").count()
    revoked = db.query(Certificate).filter(Certificate.status == "revoked").count()
    pending = db.query(Certificate).filter(Certificate.status == "pending").count()
    return {"issued": issued, "revoked": revoked, "pending": pending}

@router.post("/issue", response_model=CertificateResponse, dependencies=[Depends(get_current_user)])
def issue_certificate(cert: CertificateCreate, db: Session = Depends(get_db)):
    ipfs_hash = cert.ipfs_hash

    # Blockchain mint to student's wallet
    if w3.is_connected() and contract and account:
        try:
            tx = contract.functions.issueCertificate(cert.student_wallet, cert.student_name, cert.degree, cert.year, ipfs_hash).transact({'from': account})
            blockchain_tx = w3.to_hex(tx)
            w3.eth.wait_for_transaction_receipt(tx)
        except Exception as e:
            print(f"Blockchain error: {e}")
            blockchain_tx = "error_" + cert.student_name
    else:
        blockchain_tx = "mock_tx_hash_" + cert.student_name

    new_cert = Certificate(
        student_name=cert.student_name,
        degree=cert.degree,
        year=cert.year,
        wallet_address=cert.student_wallet,
        ipfs_hash=ipfs_hash,
        blockchain_tx=blockchain_tx,
        status="issued"
    )
    db.add(new_cert)
    db.commit()
    db.refresh(new_cert)
    # Add transaction
    tx_record = Transaction(tx_hash=blockchain_tx, type="issue", certificate_id=new_cert.id)
    db.add(tx_record)
    db.commit()
    return new_cert

@router.put("/revoke/{cert_id}", dependencies=[Depends(get_current_user)])
def revoke_certificate(cert_id: int, db: Session = Depends(get_db)):
    cert = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    cert.status = "revoked"
    cert.revoked_at = datetime.datetime.utcnow()
    db.commit()
    # Revoke on blockchain
    if w3.is_connected() and contract and account:
        try:
            tx = contract.functions.revokeCertificate(cert_id).transact({'from': account})
            revoke_tx = w3.to_hex(tx)
            w3.eth.wait_for_transaction_receipt(tx)
        except Exception as e:
            print(f"Blockchain error: {e}")
            revoke_tx = "error_revoke_" + str(cert_id)
    else:
        revoke_tx = "mock_revoke_tx_" + str(cert_id)
    tx_record = Transaction(tx_hash=revoke_tx, type="revoke", certificate_id=cert_id)
    db.add(tx_record)
    db.commit()
    return {"message": "Certificate revoked"}

@router.post("/bulk_issue", dependencies=[Depends(get_current_user)])
def bulk_issue_certificates(file: UploadFile = File(...), db: Session = Depends(get_db)):
    contents = file.file.read().decode("utf-8")
    df = pd.read_csv(StringIO(contents))
    certs = []
    for _, row in df.iterrows():
        ipfs_hash = row['ipfs_hash']
        if w3.is_connected() and contract and account:
            try:
                tx = contract.functions.issueCertificate(row['student_wallet'], row['student_name'], row['degree'], str(row['year']), ipfs_hash).transact({'from': account})
                blockchain_tx = w3.to_hex(tx)
                w3.eth.wait_for_transaction_receipt(tx)
            except Exception as e:
                print(f"Blockchain error for {row['student_name']}: {e}")
                blockchain_tx = "error_" + row['student_name']
        else:
            blockchain_tx = "mock_tx_hash_" + row['student_name']
        new_cert = Certificate(
            student_name=row['student_name'],
            degree=row['degree'],
            year=str(row['year']),
            wallet_address=row['student_wallet'],
            ipfs_hash=ipfs_hash,
            blockchain_tx=blockchain_tx,
            status="issued"
        )
        certs.append((new_cert, blockchain_tx))
        db.add(new_cert)
    db.commit()
    for cert, blockchain_tx in certs:
        db.refresh(cert)
        tx_record = Transaction(tx_hash=blockchain_tx, type="issue", certificate_id=cert.id)
        db.add(tx_record)
    db.commit()
    return {"message": "Bulk issue completed"}

@router.get("/", response_model=List[CertificateResponse])
def get_certificates(db: Session = Depends(get_db)):
    certs = db.query(Certificate).all()
    return certs