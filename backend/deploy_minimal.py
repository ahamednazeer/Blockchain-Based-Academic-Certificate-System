#!/usr/bin/env python3
"""
Deploy a minimal contract for testing
"""
import requests
import json

def deploy_minimal_contract():
    rpc_url = 'http://127.0.0.1:7545'
    
    # Get accounts
    response = requests.post(rpc_url, json={
        'jsonrpc': '2.0',
        'method': 'eth_accounts',
        'params': [],
        'id': 1
    })
    
    accounts = response.json()['result']
    deployer_account = accounts[0]
    print(f"Deploying from account: {deployer_account}")
    
    # Simple storage contract bytecode (much smaller)
    # This is a basic contract that can store and retrieve values
    contract_bytecode = "0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff16021790555061017c806100606000396000f3fe608060405234801561001057600080fd5b50600436106100415760003560e01c80632e64cec11461004657806360fe47b1146100645780636057361d14610080575b600080fd5b61004e61009c565b60405161005b91906100d1565b60405180910390f35b61006c6100a5565b60405161007791906100d1565b60405180910390f35b61009a6004803603810190610095919061011d565b6100ab565b005b60008054905090565b60015481565b8060018190555050565b6000819050919050565b6100cb816100b8565b82525050565b60006020820190506100e660008301846100c2565b92915050565b600080fd5b6100fa816100b8565b811461010557600080fd5b50565b600081359050610117816100f1565b92915050565b600060208284031215610133576101326100ec565b5b600061014184828501610108565b9150509291505056fea2646970667358221220a1b2c3d4e5f6789012345678901234567890123456789012345678901234567890abcdef64736f6c63430008140033"
    
    # Get nonce
    response = requests.post(rpc_url, json={
        'jsonrpc': '2.0',
        'method': 'eth_getTransactionCount',
        'params': [deployer_account, 'latest'],
        'id': 2
    })
    
    nonce = response.json()['result']
    
    # Deploy contract with reasonable gas limit
    tx_data = {
        'from': deployer_account,
        'data': contract_bytecode,
        'gas': '0x76C00',  # 485,376 gas (reasonable for small contract)
        'gasPrice': '0x4A817C800',  # 20 gwei
        'nonce': nonce
    }
    
    response = requests.post(rpc_url, json={
        'jsonrpc': '2.0',
        'method': 'eth_sendTransaction',
        'params': [tx_data],
        'id': 3
    })
    
    response_data = response.json()
    print(f"Deploy response: {response_data}")
    
    if 'error' in response_data:
        print(f"Error: {response_data['error']}")
        return None
        
    tx_hash = response_data['result']
    print(f"Transaction sent: {tx_hash}")
    
    # Wait for transaction receipt
    import time
    for i in range(30):
        response = requests.post(rpc_url, json={
            'jsonrpc': '2.0',
            'method': 'eth_getTransactionReceipt',
            'params': [tx_hash],
            'id': 4
        })
        
        receipt = response.json().get('result')
        if receipt:
            contract_address = receipt['contractAddress']
            print(f"Contract deployed at: {contract_address}")
            
            # Save to file
            with open('contract_address.txt', 'w') as f:
                f.write(contract_address)
            
            return contract_address
        
        time.sleep(1)
    
    print("Transaction timeout")
    return None

if __name__ == "__main__":
    deploy_minimal_contract()