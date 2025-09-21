#!/usr/bin/env python3
"""
Deploy Certificate Contract to Sepolia Testnet
"""
import os
from web3 import Web3
import json
import solcx
from pathlib import Path
from dotenv import load_dotenv

# Load Sepolia environment
load_dotenv('.env.sepolia')

def deploy_to_sepolia():
    # Configuration
    RPC_URL = os.getenv('BLOCKCHAIN_RPC_URL')
    PRIVATE_KEY = os.getenv('PRIVATE_KEY')
    
    if not RPC_URL or not PRIVATE_KEY:
        print("❌ Error: Please set BLOCKCHAIN_RPC_URL and PRIVATE_KEY in .env.sepolia")
        print("\n📋 Setup Instructions:")
        print("1. Get free Infura API key: https://infura.io/")
        print("2. Get Sepolia test ETH: https://sepoliafaucet.com/")
        print("3. Export your MetaMask private key (Account Details > Export Private Key)")
        return False
    
    # Connect to Sepolia
    print("🔗 Connecting to Sepolia testnet...")
    w3 = Web3(Web3.HTTPProvider(RPC_URL))
    
    if not w3.is_connected():
        print("❌ Failed to connect to Sepolia")
        return False
    
    print(f"✅ Connected to Sepolia (Chain ID: {w3.eth.chain_id})")
    
    # Set up account
    account = w3.eth.account.from_key(PRIVATE_KEY)
    print(f"📝 Deploying from account: {account.address}")
    
    # Check balance
    balance = w3.eth.get_balance(account.address)
    balance_eth = w3.from_wei(balance, 'ether')
    print(f"💰 Account balance: {balance_eth:.4f} ETH")
    
    if balance_eth < 0.01:
        print("⚠️  Warning: Low balance. Get test ETH from https://sepoliafaucet.com/")
    
    # Compile contract
    print("🔨 Compiling contract...")
    contract_path = Path(__file__).parent.parent / 'contracts' / 'Certificate.sol'
    
    if not contract_path.exists():
        print(f"❌ Contract file not found: {contract_path}")
        return False
    
    # Set up import remappings for OpenZeppelin
    node_modules_path = Path(__file__).parent.parent / 'node_modules'
    import_remappings = [f"@openzeppelin/={node_modules_path}/@openzeppelin/"]
    
    try:
        solcx.install_solc('0.8.20')
        solcx.set_solc_version('0.8.20')
        compiled_sol = solcx.compile_files(
            [str(contract_path)], 
            output_values=['abi', 'bin'],
            import_remappings=import_remappings
        )
    except Exception as e:
        print(f"❌ Compilation failed: {e}")
        return False
    
    # Get contract details
    contract_id = list(compiled_sol.keys())[0]
    abi = compiled_sol[contract_id]['abi']
    bytecode = compiled_sol[contract_id]['bin']
    
    print("✅ Contract compiled successfully")
    
    # Deploy contract
    print("🚀 Deploying contract to Sepolia...")
    
    try:
        # Create contract instance
        CertificateContract = w3.eth.contract(abi=abi, bytecode=bytecode)
        
        # Build transaction
        constructor_txn = CertificateContract.constructor().build_transaction({
            'from': account.address,
            'nonce': w3.eth.get_transaction_count(account.address),
            'gas': 3000000,
            'gasPrice': w3.to_wei('20', 'gwei')
        })
        
        # Sign and send transaction
        signed_txn = w3.eth.account.sign_transaction(constructor_txn, PRIVATE_KEY)
        tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
        
        print(f"📤 Transaction sent: {w3.to_hex(tx_hash)}")
        print("⏳ Waiting for confirmation...")
        
        # Wait for receipt
        tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=300)
        contract_address = tx_receipt.contractAddress
        
        print(f"🎉 Contract deployed successfully!")
        print(f"📍 Contract Address: {contract_address}")
        print(f"🔗 View on Etherscan: https://sepolia.etherscan.io/address/{contract_address}")
        print(f"💸 Gas Used: {tx_receipt.gasUsed:,}")
        
        # Save contract details
        backend_dir = Path(__file__).parent
        
        with open(backend_dir / 'contract_address.txt', 'w') as f:
            f.write(contract_address)
        
        with open(backend_dir / 'contract_abi.json', 'w') as f:
            json.dump(abi, f, indent=2)
        
        # Update .env.sepolia with contract address
        env_path = Path(__file__).parent.parent / '.env.sepolia'
        with open(env_path, 'r') as f:
            content = f.read()
        
        content = content.replace('CONTRACT_ADDRESS=', f'CONTRACT_ADDRESS={contract_address}')
        
        with open(env_path, 'w') as f:
            f.write(content)
        
        print("✅ Contract details saved to files")
        print("\n🎯 Next Steps:")
        print("1. Update your backend config to use Sepolia")
        print("2. Restart your backend server")
        print("3. Students can now use their MetaMask addresses!")
        
        return True
        
    except Exception as e:
        print(f"❌ Deployment failed: {e}")
        return False

if __name__ == "__main__":
    print("🌟 Sepolia Testnet Deployment")
    print("=" * 40)
    deploy_to_sepolia()