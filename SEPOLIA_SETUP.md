# 🌟 Sepolia Testnet Setup Guide

This guide will help you deploy your certificate system to Sepolia testnet for **real MetaMask integration**.

## 🎯 Why Sepolia is the Best Choice

- ✅ **Real MetaMask addresses work directly**
- ✅ **Free test ETH (no cost)**
- ✅ **Public blockchain verification**
- ✅ **Production-ready testing**
- ✅ **Etherscan explorer support**

## 📋 Prerequisites

### 1. Get Infura API Key (Free)
1. Go to [infura.io](https://infura.io/)
2. Sign up for free account
3. Create new project
4. Copy your Project ID

### 2. Get Test ETH
1. Go to [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your MetaMask address
3. Get free test ETH (0.5 ETH)

### 3. Export MetaMask Private Key
1. Open MetaMask
2. Click account menu → Account Details
3. Click "Export Private Key"
4. Enter password and copy the key
⚠️ **Never share this key or use it on mainnet!**

## 🚀 Deployment Steps

### Step 1: Configure Environment
Edit `.env.sepolia` file:
```bash
# Replace with your actual values
BLOCKCHAIN_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_metamask_private_key_here
```

### Step 2: Deploy Contract
```bash
cd backend
python deploy_sepolia.py
```

### Step 3: Update Backend Config
The deployment script automatically updates your configuration. Just restart your backend:
```bash
# Stop current backend (Ctrl+C)
# Then restart with Sepolia config
python -m uvicorn main:app --reload --env-file ../.env.sepolia
```

## 🎉 Success! 

Your system now works with **real MetaMask addresses**!

### What Students Can Do:
1. **Use their existing MetaMask wallet**
2. **Receive NFT certificates directly**
3. **View certificates in MetaMask**
4. **Verify on Etherscan**

### Example MetaMask Address:
```
0x742d35Cc6634C0532925a3b8D4C9db96590c6C87
```

## 🔍 Verification

After deployment, you can:
- View contract on [Sepolia Etherscan](https://sepolia.etherscan.io/)
- Check transactions in real-time
- Verify certificate authenticity
- Students can see NFTs in MetaMask

## 🛠️ Troubleshooting

### "Not connected to Sepolia"
- Check your Infura URL
- Verify internet connection

### "Low balance" warning
- Get more test ETH from faucet
- Wait for faucet cooldown (24 hours)

### "Compilation failed"
- Ensure OpenZeppelin is installed: `npm install @openzeppelin/contracts`

## 🔄 Switch Back to Ganache

To switch back to local development:
```bash
python -m uvicorn main:app --reload
```

## 📞 Support

If you encounter issues:
1. Check the deployment logs
2. Verify your .env.sepolia configuration
3. Ensure you have test ETH
4. Confirm Infura API key is correct

---

**🎯 Result: Professional blockchain certificate system with real MetaMask integration!**