from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from models import Certificate, Transaction, get_db
from pydantic import BaseModel
from typing import List, Optional
import json
import pandas as pd
from io import StringIO
import datetime
from web3 import Web3
# import pinata  # For IPFS
from auth import get_current_user
from config import settings

# Connect to Ganache
w3 = Web3(Web3.HTTPProvider(settings.blockchain_rpc_url))
if not w3.is_connected():
    print("Warning: Not connected to Ganache")

# Load contract details
try:
    with open('contract_address.txt', 'r') as f:
        contract_address = f.read().strip()
        # Ensure address is in checksum format
        if w3.is_connected():
            contract_address = w3.to_checksum_address(contract_address)
    with open('contract_abi.json', 'r') as f:
        contract_abi = json.load(f)
    contract = w3.eth.contract(address=contract_address, abi=contract_abi)
    print(f"Contract loaded successfully at: {contract_address}")
except FileNotFoundError:
    print("Contract files not found, using mock")
    contract_address = None
    contract_abi = None
    contract = None
except Exception as e:
    print(f"Error loading contract: {e}")
    contract_address = None
    contract_abi = None
    contract = None

# Set up account using private key from settings
try:
    if hasattr(settings, 'private_key') and settings.private_key:
        account = w3.eth.account.from_key(settings.private_key)
        account_address = account.address
        print(f"Account loaded from private key: {account_address}")
        
        # Check if the account has sufficient balance for transactions
        if w3.is_connected():
            balance = w3.eth.get_balance(account_address)
            print(f"Private key account balance: {balance} wei ({w3.from_wei(balance, 'ether')} ETH)")
            
            # If balance is too low, fallback to Ganache accounts
            if balance < w3.to_wei(0.1, 'ether'):  # Less than 0.1 ETH
                print("Private key account has insufficient balance, falling back to Ganache account")
                account_address = w3.eth.accounts[0] if w3.eth.accounts else None
                account = None
                if account_address:
                    ganache_balance = w3.eth.get_balance(account_address)
                    print(f"Using Ganache account: {account_address} with balance: {ganache_balance} wei ({w3.from_wei(ganache_balance, 'ether')} ETH)")
    else:
        # Fallback to Ganache accounts
        account_address = w3.eth.accounts[0] if w3.eth.accounts else None
        account = None
        if account_address:
            ganache_balance = w3.eth.get_balance(account_address)
            print(f"Using Ganache account: {account_address} with balance: {ganache_balance} wei ({w3.from_wei(ganache_balance, 'ether')} ETH)")
except Exception as e:
    print(f"Error setting up account: {e}")
    account = None
    account_address = w3.eth.accounts[0] if w3.eth.accounts else None
    if account_address:
        try:
            ganache_balance = w3.eth.get_balance(account_address)
            print(f"Fallback to Ganache account: {account_address} with balance: {ganache_balance} wei ({w3.from_wei(ganache_balance, 'ether')} ETH)")
        except:
            print(f"Using Ganache account: {account_address} (balance check failed)")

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
    token_id: Optional[int] = None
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
    print(f"Starting certificate issuance for {cert.student_name}")

    # Blockchain mint to student's wallet
    token_id = None
    if w3.is_connected() and contract and (account or account_address):
        try:
            print(f"Issuing certificate to {cert.student_wallet} for {cert.student_name}")
            
            # Ensure student wallet is in checksum format
            student_wallet_checksum = w3.to_checksum_address(cert.student_wallet)
            print(f"Student wallet (checksum): {student_wallet_checksum}")
            
            # Determine which account to use
            from_address = account.address if account else account_address
            print(f"Using account: {from_address}")
            
            # Build transaction with proper gas settings
            transaction = contract.functions.issueCertificate(
                student_wallet_checksum, 
                cert.student_name, 
                cert.degree, 
                cert.year, 
                ipfs_hash
            ).build_transaction({
                'from': from_address,
                'gas': 2000000,
                'gasPrice': w3.to_wei('20', 'gwei'),
                'nonce': w3.eth.get_transaction_count(from_address)
            })
            
            print(f"Transaction built successfully, sending...")
            
            # Send transaction (different methods for private key vs Ganache)
            if account:  # Using private key
                signed_txn = account.sign_transaction(transaction)
                tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
                print(f"Transaction signed and sent with private key")
            else:  # Using Ganache account
                tx_hash = w3.eth.send_transaction(transaction)
                print(f"Transaction sent via Ganache")
            
            blockchain_tx = w3.to_hex(tx_hash)
            print(f"Transaction hash: {blockchain_tx}")
            
            # Wait for receipt with timeout
            print("Waiting for transaction confirmation...")
            receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)  # Increased timeout
            print(f"Transaction confirmed in block {receipt['blockNumber']}")
            
            # Extract token ID from transaction receipt logs
            if receipt['logs']:
                # Parse the CertificateIssued event to get the token ID
                for log in receipt['logs']:
                    try:
                        decoded_log = contract.events.CertificateIssued().process_log(log)
                        token_id = decoded_log['args']['tokenId']
                        print(f"Certificate issued with token ID: {token_id}")
                        break
                    except:
                        continue
            
        except Exception as e:
            print(f"Blockchain error: {e}")
            import traceback
            traceback.print_exc()
            # Don't fail the entire request, just mark as error
            blockchain_tx = "error_" + cert.student_name
    else:
        print("Using mock transaction (blockchain not connected or contract not loaded)")
        blockchain_tx = "mock_tx_hash_" + cert.student_name

    new_cert = Certificate(
        student_name=cert.student_name,
        degree=cert.degree,
        year=cert.year,
        wallet_address=cert.student_wallet,
        ipfs_hash=ipfs_hash,
        blockchain_tx=blockchain_tx,
        token_id=token_id,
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
    
    # Update certificate status in database
    cert.status = "revoked"
    cert.revoked_at = datetime.datetime.utcnow()
    db.commit()
    
    # Handle blockchain revocation
    revoke_tx = None
    if cert.token_id is not None:
        # Certificate has token_id, can be revoked on blockchain
        if w3.is_connected() and contract and (account or account_address):
            try:
                print(f"Revoking certificate {cert_id} with token ID {cert.token_id}")
                
                # Determine which account to use
                from_address = account.address if account else account_address
                print(f"Using account for revoke: {from_address}")
                
                # Build transaction with proper gas settings using token_id
                transaction = contract.functions.revokeCertificate(cert.token_id).build_transaction({
                    'from': from_address,
                    'gas': 2000000,
                    'gasPrice': w3.to_wei('20', 'gwei'),
                    'nonce': w3.eth.get_transaction_count(from_address)
                })
                
                # Send transaction (different methods for private key vs Ganache)
                if account:  # Using private key
                    signed_txn = account.sign_transaction(transaction)
                    tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
                    print(f"Revoke transaction signed and sent with private key")
                else:  # Using Ganache account
                    tx_hash = w3.eth.send_transaction(transaction)
                    print(f"Revoke transaction sent via Ganache")
                
                revoke_tx = w3.to_hex(tx_hash)
                print(f"Revoke transaction sent: {revoke_tx}")
                
                # Wait for receipt with timeout
                receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)
                print(f"Revoke transaction confirmed in block {receipt['blockNumber']}")
                
            except Exception as e:
                print(f"Blockchain error: {e}")
                import traceback
                traceback.print_exc()
                revoke_tx = "error_revoke_" + str(cert_id)
        else:
            revoke_tx = "mock_revoke_tx_" + str(cert_id)
    else:
        # Legacy certificate without token_id - can only be revoked in database
        print(f"Certificate {cert_id} is a legacy certificate without token_id - revoked in database only")
        revoke_tx = "legacy_revoke_" + str(cert_id)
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
        token_id = None
        if w3.is_connected() and contract and (account or account_address):
            try:
                print(f"Bulk issuing certificate to {row['student_wallet']} for {row['student_name']}")
                
                # Ensure student wallet is in checksum format
                student_wallet_checksum = w3.to_checksum_address(row['student_wallet'])
                print(f"Student wallet (checksum): {student_wallet_checksum}")
                
                # Determine which account to use
                from_address = account.address if account else account_address
                print(f"Using account for bulk: {from_address}")
                
                # Build transaction with proper gas settings
                transaction = contract.functions.issueCertificate(
                    student_wallet_checksum, 
                    row['student_name'], 
                    row['degree'], 
                    str(row['year']), 
                    ipfs_hash
                ).build_transaction({
                    'from': from_address,
                    'gas': 2000000,
                    'gasPrice': w3.to_wei('20', 'gwei'),
                    'nonce': w3.eth.get_transaction_count(from_address)
                })
                
                # Send transaction (different methods for private key vs Ganache)
                if account:  # Using private key
                    signed_txn = account.sign_transaction(transaction)
                    tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
                    print(f"Bulk transaction signed and sent with private key")
                else:  # Using Ganache account
                    tx_hash = w3.eth.send_transaction(transaction)
                    print(f"Bulk transaction sent via Ganache")
                
                blockchain_tx = w3.to_hex(tx_hash)
                print(f"Bulk transaction sent: {blockchain_tx}")
                
                # Wait for receipt with timeout
                receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)
                print(f"Bulk transaction confirmed in block {receipt['blockNumber']}")
                
                # Extract token ID from transaction receipt logs
                if receipt['logs']:
                    # Parse the CertificateIssued event to get the token ID
                    for log in receipt['logs']:
                        try:
                            decoded_log = contract.events.CertificateIssued().process_log(log)
                            token_id = decoded_log['args']['tokenId']
                            print(f"Bulk certificate issued with token ID: {token_id}")
                            break
                        except:
                            continue
                
            except Exception as e:
                print(f"Blockchain error for {row['student_name']}: {e}")
                import traceback
                traceback.print_exc()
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
            token_id=token_id,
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