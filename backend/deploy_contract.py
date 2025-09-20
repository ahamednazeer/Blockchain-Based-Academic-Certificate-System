from web3 import Web3
import json
import solcx
from pathlib import Path

# Connect to Ganache
w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))

# Check connection
if not w3.is_connected():
    print("Not connected to Ganache")
    exit()

# Compile contract
contract_path = Path(__file__).parent.parent / 'contracts' / 'Certificate.sol'
if not contract_path.exists():
    print("Contract file not found")
    exit()

solcx.install_solc('0.8.0')
compiled_sol = solcx.compile_files([str(contract_path)], output_values=['abi', 'bin'])

# Get contract name
contract_id = list(compiled_sol.keys())[0]
abi = compiled_sol[contract_id]['abi']
bytecode = compiled_sol[contract_id]['bin']

# Get account
account = w3.eth.accounts[0]

# Deploy contract
CertificateContract = w3.eth.contract(abi=abi, bytecode=bytecode)
tx_hash = CertificateContract.constructor().transact({'from': account})
tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
contract_address = tx_receipt.contractAddress

print(f"Contract deployed at: {contract_address}")
print(f"ABI: {json.dumps(abi)}")

# Save to file
with open('contract_address.txt', 'w') as f:
    f.write(contract_address)

with open('contract_abi.json', 'w') as f:
    json.dump(abi, f)