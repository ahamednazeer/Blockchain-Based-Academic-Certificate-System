from web3 import Web3
import json
import solcx
from pathlib import Path
from config import settings

def deploy_contract():
    try:
        # Connect to Ganache
        w3 = Web3(Web3.HTTPProvider(settings.blockchain_rpc_url))
        
        # Check connection
        if not w3.is_connected():
            print("Not connected to Ganache")
            return False
        
        print(f"Connected to blockchain at {settings.blockchain_rpc_url}")
        print(f"Chain ID: {w3.eth.chain_id}")
        
        # Get accounts
        accounts = w3.eth.accounts
        if not accounts:
            print("No accounts available")
            return False
            
        account = accounts[0]
        print(f"Deploying from account: {account}")
        print(f"Account balance: {w3.from_wei(w3.eth.get_balance(account), 'ether')} ETH")
        
        # Compile contract
        contract_path = Path(__file__).parent.parent / 'contracts' / 'Certificate.sol'
        if not contract_path.exists():
            print(f"Contract file not found at: {contract_path}")
            return False
        
        print(f"Compiling contract: {contract_path}")
        
        # Set up import remappings for OpenZeppelin
        node_modules_path = Path(__file__).parent.parent / 'node_modules'
        import_remappings = [f"@openzeppelin/={node_modules_path}/@openzeppelin/"]
        
        # Install and set Solidity compiler version
        try:
            solcx.install_solc('0.8.20')
            solcx.set_solc_version('0.8.20')
        except Exception as e:
            print(f"Error setting up Solidity compiler: {e}")
            return False
        
        # Compile the contract
        try:
            compiled_sol = solcx.compile_files(
                [str(contract_path)], 
                output_values=['abi', 'bin'],
                import_remappings=import_remappings,
                optimize=False,  # Disable optimization to avoid issues
                evm_version='london'  # Use London EVM version for better compatibility
            )
        except Exception as e:
            print(f"Compilation error: {e}")
            return False
        
        # Get contract interface
        contract_id = list(compiled_sol.keys())[0]
        abi = compiled_sol[contract_id]['abi']
        bytecode = compiled_sol[contract_id]['bin']
        
        print(f"Contract compiled successfully")
        print(f"Bytecode length: {len(bytecode)} characters")
        
        # Create contract instance
        CertificateContract = w3.eth.contract(abi=abi, bytecode=bytecode)
        
        # Estimate gas for deployment
        try:
            gas_estimate = CertificateContract.constructor().estimate_gas({'from': account})
            print(f"Estimated gas for deployment: {gas_estimate}")
        except Exception as e:
            print(f"Gas estimation failed: {e}")
            # Use a reasonable default gas limit
            gas_estimate = 3000000
            print(f"Using default gas limit: {gas_estimate}")
        
        # Get current gas price
        gas_price = w3.eth.gas_price
        print(f"Current gas price: {gas_price} wei ({w3.from_wei(gas_price, 'gwei')} gwei)")
        
        # Deploy contract with explicit gas parameters
        print("Deploying contract...")
        try:
            tx_hash = CertificateContract.constructor().transact({
                'from': account,
                'gas': gas_estimate + 100000,  # Add buffer
                'gasPrice': gas_price
            })
            
            print(f"Transaction hash: {tx_hash.hex()}")
            print("Waiting for transaction receipt...")
            
            tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
            
            if tx_receipt.status == 1:
                contract_address = tx_receipt.contractAddress
                print(f"Contract deployed successfully!")
                print(f"Contract address: {contract_address}")
                print(f"Gas used: {tx_receipt.gasUsed}")
                
                # Convert address to checksum format
                contract_address = w3.to_checksum_address(contract_address)
                
                # Save to files
                with open('contract_address.txt', 'w') as f:
                    f.write(contract_address)
                
                with open('contract_abi.json', 'w') as f:
                    json.dump(abi, f, indent=2)
                
                # Update .env file with new contract address
                env_path = Path('.env')
                if env_path.exists():
                    with open(env_path, 'r') as f:
                        env_content = f.read()
                    
                    # Replace CONTRACT_ADDRESS line
                    import re
                    env_content = re.sub(
                        r'CONTRACT_ADDRESS=.*',
                        f'CONTRACT_ADDRESS={contract_address}',
                        env_content
                    )
                    
                    with open(env_path, 'w') as f:
                        f.write(env_content)
                    
                    print(f"Updated .env file with new contract address")
                
                print(f"Contract address saved to contract_address.txt")
                print(f"ABI saved to contract_abi.json")
                
                return True
            else:
                print("Transaction failed!")
                return False
                
        except Exception as e:
            print(f"Deployment transaction failed: {e}")
            return False
            
    except Exception as e:
        print(f"Deployment failed with error: {e}")
        return False

if __name__ == "__main__":
    success = deploy_contract()
    if success:
        print("\n✅ Contract deployment completed successfully!")
    else:
        print("\n❌ Contract deployment failed!")