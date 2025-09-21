#!/usr/bin/env python3
"""
Check Sepolia balance for an address
"""
from web3 import Web3

# Use the working Sepolia RPC URL
SEPOLIA_RPC = "https://sepolia.gateway.tenderly.co"

# Your address
ADDRESS = "0xdB755868E95Cd6C39A91C4dB1a58f3960A67F6F7"

def check_balance():
    print("=== Sepolia Balance Checker ===")
    
    # Connect to Sepolia
    w3 = Web3(Web3.HTTPProvider(SEPOLIA_RPC))
    
    if not w3.is_connected():
        print("❌ Failed to connect to Sepolia")
        return
    
    print("✅ Connected to Sepolia")
    
    # Check network
    try:
        chain_id = w3.eth.chain_id
        print(f"Chain ID: {chain_id}")
        if chain_id != 11155111:
            print(f"⚠️ Warning: Expected Sepolia (11155111), got {chain_id}")
    except Exception as e:
        print(f"Error getting chain ID: {e}")
    
    # Check balance
    try:
        balance_wei = w3.eth.get_balance(ADDRESS)
        balance_eth = w3.from_wei(balance_wei, 'ether')
        
        print(f"\nAddress: {ADDRESS}")
        print(f"Balance: {balance_wei} wei")
        print(f"Balance: {balance_eth} ETH")
        
        if balance_eth > 0:
            print("✅ Address has Sepolia ETH!")
        else:
            print("❌ Address has no Sepolia ETH")
            print("You need to get Sepolia ETH from a faucet")
            
    except Exception as e:
        print(f"❌ Error checking balance: {e}")

if __name__ == "__main__":
    check_balance()