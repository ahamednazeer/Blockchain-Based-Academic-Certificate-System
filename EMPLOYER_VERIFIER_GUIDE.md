# Employer/Verifier Features Guide

This guide explains how to use the Employer/Verifier features of the Blockchain Certificate System.

## Overview

The Employer/Verifier interface allows employers, HR departments, and other third parties to verify the authenticity of academic certificates without needing to log in or have special access to the system.

## Features

### 1. Certificate Verification
- **By Certificate ID**: Enter the certificate ID to verify authenticity
- **By Token ID**: Verify using the blockchain token ID
- **QR Code Scanning**: Scan QR codes from certificates for quick verification

### 2. Revocation Check
- Real-time verification against blockchain
- Check if certificates have been revoked
- View revocation dates and reasons

### 3. Student Lookup
- Search for all certificates belonging to a student
- Use wallet address to find student records
- View comprehensive certificate history

## How to Access

### Public Access
Navigate to: `http://localhost:3000/employer/verify`

No login required - this is a public verification portal.

### From Landing Page
1. Go to the main website
2. Click on "Employer/Verifier" card
3. Click "Start Verification"

## Using the Verification Portal

### Method 1: Certificate ID Verification
1. Select the "Certificate ID" tab
2. Enter the certificate ID number
3. Click "Verify Certificate"
4. View the detailed verification results

### Method 2: Token ID Verification
1. Select the "Token ID" tab
2. Enter the blockchain token ID
3. Click "Verify by Token ID"
4. Review blockchain verification status

### Method 3: QR Code Verification
1. Select the "Certificate ID" tab
2. Click "Scan QR" button
3. Paste the QR code content
4. The system will automatically extract and verify the certificate

### Method 4: Student Lookup
1. Select the "Student Lookup" tab
2. Enter the student's wallet address
3. Click "Lookup Student"
4. View all certificates for that student

## API Endpoints

### Backend Endpoints

#### 1. Verify Certificate by ID
```
GET /verify/{cert_id}
```
Returns detailed certificate information and verification status.

#### 2. Verify Certificate by Token ID
```
POST /verify/token
Body: {"token_id": 123}
```
Verifies certificate using blockchain token ID.

#### 3. Student Certificate Lookup
```
GET /verify/student/{wallet_address}
```
Returns all certificates for a given wallet address.

#### 4. Revocation Status Check
```
GET /verify/check/revocation/{token_id}
```
Checks if a certificate is revoked on the blockchain.

### Response Format

#### Certificate Data
```json
{
  "certificate": {
    "id": 1,
    "token_id": 123,
    "is_valid": true,
    "student_name": "John Doe",
    "degree": "Bachelor of Science",
    "year": "2023",
    "ipfs_hash": "QmHash...",
    "status": "issued",
    "wallet_address": "0x123...",
    "blockchain_tx": "0xabc...",
    "qr_code": "base64_encoded_image",
    "revoked_at": null
  }
}
```

#### Student Lookup Response
```json
{
  "certificates": [...],
  "student_info": {
    "wallet_address": "0x123...",
    "full_name": "John Doe",
    "email": "john@example.com",
    "total_certificates": 3,
    "valid_certificates": 3
  }
}
```

## Verification Process

### What Gets Verified
1. **Database Check**: Certificate exists in the system
2. **Blockchain Verification**: Token exists and is not revoked on blockchain
3. **Status Check**: Certificate status is "issued" (not revoked in database)
4. **Cross-Reference**: Database and blockchain data match

### Verification Results
- ✅ **VALID**: Certificate is authentic and active
- ❌ **INVALID/REVOKED**: Certificate has been revoked or is fraudulent
- ⚠️ **WARNING**: Blockchain unavailable, relying on database only

## Security Features

### Blockchain Integration
- All certificates are stored as NFTs on Ethereum blockchain
- Immutable record of issuance and revocation
- Public verification without exposing private data

### QR Code Security
- QR codes contain verification URLs, not sensitive data
- Each QR code links to a unique verification page
- Tamper-evident through blockchain verification

### Privacy Protection
- No personal data exposed beyond what's on the certificate
- Wallet addresses are pseudonymous
- Verification logs are not stored

## Testing the Features

### 1. Start the Backend
```bash
cd backend
python main.py
```

### 2. Start the Frontend
```bash
cd frontend
npm start
```

### 3. Test Endpoints
```bash
cd backend
python test_employer_verify.py
```

### 4. Create Test Data
1. Login as admin at `/login`
2. Issue some test certificates
3. Try verifying them using the employer portal

## Integration Examples

### For HR Systems
```javascript
// Verify a certificate programmatically
const verifyCertificate = async (certId) => {
  const response = await fetch(`/verify/${certId}`);
  const data = await response.json();
  return data.certificate.is_valid;
};
```

### For Mobile Apps
```javascript
// QR Code scanning integration
const handleQRScan = (qrData) => {
  const match = qrData.match(/\/verify\/(\d+)/);
  if (match) {
    const certId = match[1];
    verifyCertificate(certId);
  }
};
```

## Troubleshooting

### Common Issues

#### "Certificate not found"
- Check if the certificate ID is correct
- Ensure the certificate was properly issued
- Verify the backend is running

#### "Blockchain connection failed"
- Check if the blockchain RPC URL is accessible
- Verify the contract address is correct
- Ensure the contract ABI is up to date

#### "Student not found"
- Verify the wallet address format (0x...)
- Check if the student has any issued certificates
- Ensure the wallet address is correct

### Debug Mode
Set environment variable for detailed logging:
```bash
export DEBUG=true
python main.py
```

## Best Practices

### For Employers
1. Always verify certificates before making hiring decisions
2. Check both the certificate ID and blockchain token ID
3. Verify the student's identity matches the certificate
4. Keep records of verification for compliance

### For Integration
1. Handle API errors gracefully
2. Implement retry logic for blockchain calls
3. Cache verification results appropriately
4. Validate input data before API calls

## Support

For technical support or questions about the verification system:
1. Check the main README.md for setup instructions
2. Review the API documentation
3. Test with the provided test scripts
4. Check blockchain connectivity if verification fails