# Admin MetaMask Integration Guide

## How MetaMask Works in the Certificate System

### Understanding the Two-Wallet System

The certificate system uses a **two-wallet approach**:

1. **Student Wallet**: Where the certificate NFT is sent
2. **Admin Wallet**: Used for signing blockchain transactions (optional)

### ❌ Common Misconception

**Admins DO NOT connect to student MetaMask wallets directly.** This is impossible and would be a security risk.

### ✅ How It Actually Works

## For Students (Registration)

1. **Student Registration Process**:
   - Student visits the registration page
   - Student connects their own MetaMask wallet
   - Their wallet address is automatically filled in the form
   - Wallet address is stored in the database with their profile

## For Admins (Certificate Issuance)

### Method 1: Student Lookup (Recommended)

1. **Search for Student**:
   - Use the "Student Lookup" feature on the certificate issuance page
   - Search by student name, ID, or email
   - Select the student from the search results
   - Student information (including wallet address) is auto-filled

2. **Issue Certificate**:
   - Upload the certificate file
   - Click "Issue Certificate"
   - The NFT is sent to the student's registered wallet address

### Method 2: Manual Entry

1. **Manual Process**:
   - Manually enter student details
   - Enter the student's wallet address (they must provide this to you)
   - Upload certificate and issue

### Method 3: Admin Wallet Connection (Optional)

1. **Admin MetaMask Connection**:
   - Connect your own MetaMask wallet in the "Admin Wallet Connection" section
   - This allows you to sign transactions from your wallet instead of the system wallet
   - Useful for audit trails and personal transaction management

## Step-by-Step Admin Workflow

### 1. Access Certificate Issuance
- Log in as admin
- Navigate to "Issue Certificate"

### 2. Find Student Information
**Option A - Student Lookup:**
```
1. Use the search box to find the student
2. Search by: Name, Student ID, or Email
3. Click on the student from results
4. Information auto-fills including wallet address
```

**Option B - Manual Entry:**
```
1. Ask student for their wallet address
2. Manually enter all student details
3. Enter the wallet address they provided
```

### 3. Connect Admin Wallet (Optional)
```
1. Scroll to "Admin Wallet Connection" section
2. Click "Connect Admin Wallet"
3. Approve connection in MetaMask
4. Your wallet will be used for transaction signing
```

### 4. Upload and Issue Certificate
```
1. Upload the certificate file (PDF/Image)
2. Review all information
3. Click "Issue Certificate"
4. Wait for blockchain transaction to complete
```

## Important Notes

### Security
- **Students control their own wallets** - you cannot access them
- **Admin wallets are separate** - used only for transaction signing
- **Wallet addresses are public** - safe to share and store

### Network Requirements
- **Sepolia Testnet**: Both admin and student wallets must be on Sepolia
- **Automatic Switching**: MetaMask will prompt to switch networks if needed

### Troubleshooting

#### "Student not found"
- Ensure the student has registered in the system
- Check spelling of name/ID/email
- Ask student to complete registration first

#### "Invalid wallet address"
- Ensure address starts with "0x"
- Address should be 42 characters long
- Ask student to double-check their wallet address

#### "Wrong network"
- Click "Switch to Sepolia" when prompted
- Or manually switch in MetaMask to Sepolia testnet

#### "Transaction failed"
- Check if admin wallet has enough ETH for gas fees
- Ensure student wallet address is correct
- Try again after a few minutes

## Best Practices

### For Admins
1. **Always use Student Lookup** when possible - reduces errors
2. **Verify wallet addresses** before issuing certificates
3. **Keep admin wallet funded** with small amount of Sepolia ETH
4. **Double-check student information** before final submission

### For Students
1. **Complete registration first** with MetaMask connected
2. **Provide correct wallet address** to admin if asked
3. **Keep wallet on Sepolia network** to receive certificates
4. **Save transaction hash** for certificate verification

## FAQ

**Q: Can I issue certificates without MetaMask?**
A: Yes, you can manually enter wallet addresses. MetaMask is optional for admins.

**Q: What if a student doesn't have MetaMask?**
A: They can create a wallet address manually and provide it to you, but MetaMask is recommended for the best experience.

**Q: Can I send certificates to multiple students at once?**
A: Currently, certificates are issued one at a time. Batch processing may be added in future updates.

**Q: What happens if I enter the wrong wallet address?**
A: The certificate NFT will be sent to that address and cannot be recovered. Always verify addresses carefully.

**Q: Do I need ETH to issue certificates?**
A: If using your admin wallet, you need a small amount of Sepolia ETH for gas fees. If using the system wallet, no personal ETH is required.

## Support

If you encounter issues:
1. Check this guide first
2. Verify network settings (Sepolia testnet)
3. Ensure all wallet addresses are correct
4. Contact technical support with specific error messages

---

**Remember**: The system is designed to be secure and user-friendly. Students manage their own wallets, and admins simply specify where to send the certificates.