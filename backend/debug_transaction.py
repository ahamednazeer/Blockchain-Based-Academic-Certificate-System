#!/usr/bin/env python3
"""
Debug script to test certificate issuance transaction
"""
import json
import time
from web3 import Web3
from config import settings

def test_certificate_transaction():
    print("=== Certificate Transaction Debug ===")
    
    # Connect to blockchain
    w3 = Web3(Web3.HTTPProvider(settings.blockchain_rpc_url))
    print(f"Connected to blockchain: {w3.is_connected()}")
    print(f"RPC URL: {settings.blockchain_rpc_url}")
    
    if not w3.is_connected():
        print("❌ Not connected to blockchain!")
        return
    
    # Load contract
    try:
        with open('contract_address.txt', 'r') as f:
            contract_address = f.read().strip()
        with open('contract_abi.json', 'r') as f:
            contract_abi = json.load(f)
        
        contract = w3.eth.contract(address=contract_address, abi=contract_abi)
        print(f"✅ Contract loaded: {contract_address}")
        
    except Exception as e:
        print(f"❌ Error loading contract: {e}")
        return
    
    # Get account
    account = w3.eth.accounts[0] if w3.eth.accounts else None
    if not account:
        print("❌ No accounts available!")
        return
    
    print(f"✅ Using account: {account}")
    print(f"Account balance: {w3.from_wei(w3.eth.get_balance(account), 'ether')} ETH")
    
    # Test transaction parameters
    student_wallet = "0x3B6a637cb0C25d7FCA426e3302878A43564DcB86"  # Ganache account
    student_name = "Test Student"
    degree = "Test Degree"
    year = "2024"
    ipfs_hash = "QmTestHash123"
    
    print(f"\n=== Transaction Parameters ===")
    print(f"Student Wallet: {student_wallet}")
    print(f"Student Name: {student_name}")
    print(f"Degree: {degree}")
    print(f"Year: {year}")
    print(f"IPFS Hash: {ipfs_hash}")
    
    try:
        print(f"\n=== Building Transaction ===")
        
        # Build transaction
        transaction = contract.functions.issueCertificate(
            student_wallet, 
            student_name, 
            degree, 
            year, 
            ipfs_hash
        ).build_transaction({
            'from': account,
            'gas': 2000000,
            'gasPrice': w3.to_wei('20', 'gwei'),
            'nonce': w3.eth.get_transaction_count(account)
        })
        
        print(f"✅ Transaction built successfully")
        print(f"Gas: {transaction['gas']}")
        print(f"Gas Price: {transaction['gasPrice']}")
        print(f"Nonce: {transaction['nonce']}")
        
        # Send transaction
        print(f"\n=== Sending Transaction ===")
        tx_hash = w3.eth.send_transaction(transaction)
        print(f"✅ Transaction sent: {w3.to_hex(tx_hash)}")
        
        # Wait for receipt with timeout
        print(f"⏳ Waiting for transaction receipt...")
        start_time = time.time()
        timeout = 30  # 30 seconds timeout
        
        while time.time() - start_time < timeout:
            try:
                receipt = w3.eth.get_transaction_receipt(tx_hash)
                print(f"✅ Transaction confirmed!")
                print(f"Block Number: {receipt['blockNumber']}")
                print(f"Gas Used: {receipt['gasUsed']}")
                print(f"Status: {'Success' if receipt['status'] == 1 else 'Failed'}")
                return receipt
            except:
                print(".", end="", flush=True)
                time.sleep(1)
        
        print(f"\n❌ Transaction timeout after {timeout} seconds")
        print(f"Transaction hash: {w3.to_hex(tx_hash)}")
        
        # Check if transaction is still pending
        try:
            tx = w3.eth.get_transaction(tx_hash)
            print(f"Transaction status: Pending")
            print(f"Block Number: {tx.get('blockNumber', 'Pending')}")
        except Exception as e:
            print(f"Error checking transaction: {e}")
            
    except Exception as e:
        print(f"❌ Transaction error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_certificate_transaction()