// MetaMask Integration Utilities
import { ethers } from 'ethers';

// Sepolia Network Configuration
const SEPOLIA_NETWORK = {
  chainId: '0xAA36A7', // 11155111 in hex
  chainName: 'Sepolia test network',
  nativeCurrency: {
    name: 'SepoliaETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://sepolia.infura.io/v3/', 'https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io/'],
};

class MetaMaskService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    this.isConnected = false;
  }

  // Check if MetaMask is installed
  isMetaMaskInstalled() {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  }

  // Get MetaMask provider
  getProvider() {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask is not installed');
    }
    
    if (!this.provider) {
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
    }
    return this.provider;
  }

  // Connect to MetaMask
  async connect() {
    try {
      if (!this.isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed. Please install MetaMask extension.');
      }

      console.log('🦊 Connecting to MetaMask...');
      
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please unlock MetaMask.');
      }

      this.account = accounts[0];
      this.provider = this.getProvider();
      this.signer = this.provider.getSigner();
      this.isConnected = true;

      console.log('✅ Connected to MetaMask:', this.account);

      // Check if we're on Sepolia network
      const network = await this.provider.getNetwork();
      console.log('🌐 Current network:', network.name, 'Chain ID:', network.chainId);

      if (network.chainId !== 11155111) {
        console.log('⚠️ Not on Sepolia network, attempting to switch...');
        await this.switchToSepolia();
      }

      return {
        success: true,
        account: this.account,
        network: network.name,
        chainId: network.chainId,
      };
    } catch (error) {
      console.error('❌ MetaMask connection failed:', error);
      this.isConnected = false;
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Switch to Sepolia network
  async switchToSepolia() {
    try {
      console.log('🔄 Switching to Sepolia network...');
      
      // Try to switch to Sepolia
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_NETWORK.chainId }],
      });

      console.log('✅ Switched to Sepolia network');
      return { success: true };
    } catch (switchError) {
      // If Sepolia is not added to MetaMask, add it
      if (switchError.code === 4902) {
        try {
          console.log('➕ Adding Sepolia network to MetaMask...');
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [SEPOLIA_NETWORK],
          });
          console.log('✅ Sepolia network added successfully');
          return { success: true };
        } catch (addError) {
          console.error('❌ Failed to add Sepolia network:', addError);
          return { success: false, error: addError.message };
        }
      } else {
        console.error('❌ Failed to switch to Sepolia:', switchError);
        return { success: false, error: switchError.message };
      }
    }
  }

  // Get current account
  async getCurrentAccount() {
    try {
      if (!this.isMetaMaskInstalled()) {
        return null;
      }

      const accounts = await window.ethereum.request({
        method: 'eth_accounts',
      });

      if (accounts.length > 0) {
        this.account = accounts[0];
        this.isConnected = true;
        return accounts[0];
      }

      return null;
    } catch (error) {
      console.error('Error getting current account:', error);
      return null;
    }
  }

  // Get network info
  async getNetworkInfo() {
    try {
      if (!this.provider) {
        this.provider = this.getProvider();
      }

      const network = await this.provider.getNetwork();
      return {
        name: network.name,
        chainId: network.chainId,
        isSupported: network.chainId === 11155111, // Sepolia
      };
    } catch (error) {
      console.error('Error getting network info:', error);
      return null;
    }
  }

  // Get account balance
  async getBalance(address = null) {
    try {
      const account = address || this.account;
      if (!account) return null;

      if (!this.provider) {
        this.provider = this.getProvider();
      }

      const balance = await this.provider.getBalance(account);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      return null;
    }
  }

  // Listen for account changes
  onAccountsChanged(callback) {
    if (!this.isMetaMaskInstalled()) return;

    window.ethereum.on('accountsChanged', (accounts) => {
      console.log('🔄 MetaMask accounts changed:', accounts);
      if (accounts.length === 0) {
        this.disconnect();
      } else {
        this.account = accounts[0];
      }
      callback(accounts);
    });
  }

  // Listen for network changes
  onChainChanged(callback) {
    if (!this.isMetaMaskInstalled()) return;

    window.ethereum.on('chainChanged', (chainId) => {
      console.log('🔄 MetaMask network changed:', chainId);
      // Reload the page to avoid any issues
      window.location.reload();
    });
  }

  // Disconnect (Note: MetaMask doesn't support programmatic disconnect)
  disconnect() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    this.isConnected = false;
    console.log('🔌 Cleared MetaMask connection state');
    
    // Note: To fully disconnect, users need to manually disconnect in MetaMask
    // This just clears our local connection state
    return {
      success: true,
      message: 'Connection cleared. To fully disconnect, please disconnect manually in MetaMask extension.'
    };
  }

  // Format address for display
  formatAddress(address) {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }

  // Validate Ethereum address
  isValidAddress(address) {
    try {
      return ethers.utils.isAddress(address);
    } catch {
      return false;
    }
  }
}

// Create singleton instance
const metaMaskService = new MetaMaskService();

export default metaMaskService;

// Export utility functions
export const {
  isMetaMaskInstalled,
  connect,
  switchToSepolia,
  getCurrentAccount,
  getNetworkInfo,
  getBalance,
  onAccountsChanged,
  onChainChanged,
  disconnect,
  formatAddress,
  isValidAddress,
} = metaMaskService;