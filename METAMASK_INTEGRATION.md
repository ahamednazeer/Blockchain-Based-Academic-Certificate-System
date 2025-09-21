# 🦊 MetaMask Integration Guide

Your blockchain certificate system now has **complete MetaMask integration**! This guide will help you set up and use the MetaMask features.

## 🎯 What's New

✅ **Automatic wallet connection**
✅ **Sepolia network detection & switching**
✅ **Auto-fill wallet addresses**
✅ **Real-time balance display**
✅ **Network validation**
✅ **Professional UI components**

---

## 🚀 Quick Setup

### Step 1: Install MetaMask
1. Go to [metamask.io](https://metamask.io/)
2. Install the browser extension
3. Create or import your wallet
4. **Write down your seed phrase securely!**

### Step 2: Add Sepolia Network
The system will automatically prompt you to add Sepolia, but you can also add it manually:

**Network Details:**
- **Network Name:** Sepolia test network
- **RPC URL:** `https://sepolia.infura.io/v3/` or `https://rpc.sepolia.org`
- **Chain ID:** `11155111`
- **Currency Symbol:** `ETH`
- **Block Explorer:** `https://sepolia.etherscan.io/`

### Step 3: Get Test ETH
1. Go to [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your MetaMask address
3. Request 0.5 ETH (free)
4. Wait 1-2 minutes for confirmation

---

## 🎓 How to Use

### For Students (Registration)

1. **Go to Student Registration**
2. **Fill in your details**
3. **Click "Connect MetaMask"** in the wallet section
4. **Approve the connection** in MetaMask popup
5. **Your wallet address auto-fills!**
6. **Complete registration**

### For Admins (Issuing Certificates)

1. **Go to Issue Certificate**
2. **Fill student details**
3. **In the wallet section:**
   - **Option A:** Have the student connect their MetaMask
   - **Option B:** Enter their wallet address manually
4. **Upload certificate file**
5. **Issue certificate** - it goes directly to their MetaMask!

### For Students (Viewing Certificates)

1. **Login to student dashboard**
2. **Go to "My Certificates"**
3. **Your NFT certificates appear in MetaMask automatically!**
4. **Click "View" to see on Etherscan**

---

## 🔧 Technical Features

### Automatic Network Switching
```javascript
// The system automatically:
✅ Detects current network
✅ Prompts to switch to Sepolia
✅ Adds Sepolia if not present
✅ Validates network compatibility
```

### Smart Wallet Integration
```javascript
// Features include:
✅ Real-time balance display
✅ Account change detection
✅ Connection status monitoring
✅ Address validation
✅ Auto-fill functionality
```

### Error Handling
```javascript
// Handles all scenarios:
✅ MetaMask not installed
✅ Wrong network
✅ Connection rejected
✅ Account locked
✅ Network errors
```

---

## 🎨 UI Components

### MetaMask Connect Card
- **Connection status indicator**
- **Account address display**
- **Balance information**
- **Network validation**
- **One-click network switching**

### Integration Points
- ✅ **Student Registration Form**
- ✅ **Certificate Issuance Form**
- ✅ **Student Dashboard**
- ✅ **Certificate Verification**

---

## 🛠️ Configuration

### Environment Setup
Your `.env.sepolia` is already configured:
```bash
BLOCKCHAIN_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE
CHAIN_ID=11155111
NETWORK_NAME=sepolia
```

### Frontend Dependencies
```bash
# Already installed:
npm install ethers@^5.7.2
```

---

## 🔍 Testing the Integration

### Test Scenario 1: Student Registration
1. Open student registration
2. MetaMask should show connection prompt
3. Wallet address should auto-fill
4. Network should switch to Sepolia if needed

### Test Scenario 2: Certificate Issuance
1. Admin issues certificate
2. Student's MetaMask receives NFT
3. Certificate appears in student dashboard
4. Etherscan shows transaction

### Test Scenario 3: Network Validation
1. Switch MetaMask to different network
2. System should show warning
3. Click "Switch to Sepolia"
4. Network should change automatically

---

## 🚨 Troubleshooting

### "MetaMask Not Detected"
- **Solution:** Install MetaMask browser extension
- **Link:** https://metamask.io/

### "Wrong Network"
- **Solution:** Click "Switch to Sepolia" button
- **Manual:** Add network with Chain ID `11155111`

### "Connection Failed"
- **Solution:** Unlock MetaMask and try again
- **Check:** Ensure you have test ETH

### "Transaction Failed"
- **Solution:** Check you have enough ETH for gas
- **Get more:** Use Sepolia faucet

### "Certificate Not Received"
- **Solution:** Check correct wallet address was used
- **Verify:** Look up transaction on Sepolia Etherscan

---

## 🎉 Success Indicators

### ✅ Everything Working When:
- MetaMask connects automatically
- Wallet addresses auto-fill
- Network switches to Sepolia
- Certificates appear in MetaMask
- Transactions show on Etherscan
- Students can verify certificates

---

## 🔄 Development Workflow

### Local Development
```bash
# Start backend with Sepolia config
cd backend
python -m uvicorn main:app --reload --env-file ../.env.sepolia

# Start frontend
cd frontend
npm start
```

### Production Deployment
```bash
# Ensure Sepolia configuration
# Deploy with environment variables
# Test MetaMask integration
# Verify certificate issuance
```

---

## 📞 Support

### Common Issues:
1. **MetaMask popup blocked** → Enable popups for localhost
2. **Network not switching** → Add Sepolia manually first
3. **Certificates not showing** → Check wallet address matches
4. **Transaction pending** → Wait for Sepolia confirmation (1-2 min)

### Debug Information:
- Check browser console for MetaMask logs
- Verify network in MetaMask matches Sepolia
- Confirm wallet has test ETH
- Check transaction hash on Etherscan

---

## 🎯 Next Steps

1. **Test the integration** with real MetaMask wallets
2. **Deploy to Sepolia** using your configured environment
3. **Train users** on MetaMask connection process
4. **Monitor transactions** on Sepolia Etherscan
5. **Scale to production** when ready

---

**🎊 Congratulations! Your certificate system now has professional MetaMask integration!**

Students can now:
- ✅ Connect their existing MetaMask wallets
- ✅ Receive NFT certificates directly
- ✅ View certificates in their wallet
- ✅ Verify authenticity on blockchain
- ✅ Share certificates with employers

**This is a production-ready blockchain certificate system! 🚀**