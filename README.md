# Blockchain-Based Academic Certificate System

## Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js (for frontend)
- Ganache (local Ethereum blockchain)
- MetaMask browser extension

### Backend Setup
1. Navigate to backend directory:
   ```
   cd backend
   ```
2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
3. Start the FastAPI server:
   ```
   python main.py
   ```
   Server will run on http://localhost:8000

### Frontend Setup
1. Navigate to frontend directory:
   ```
   cd frontend
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Start the React app:
   ```
   npm start
   ```
   App will run on http://localhost:3000

### Blockchain Setup
1. Start Ganache (local blockchain on port 8545)
2. Deploy the Certificate.sol contract using Remix or Truffle, or update deploy_contract.py with actual bytecode/ABI
3. Update contract_address and contract_abi in backend/routers/certificates.py
4. Connect MetaMask to Ganache (http://127.0.0.1:8545)

### Usage
- Admin login: Use basic auth (username: admin, password: password) - update as needed
- Issue certificates to student wallet addresses
- View dashboard, transactions, manage users
- Verify certificates: Use /verify/{cert_id} endpoint or QR code

### Verification Feature
- Public endpoint to verify certificates by ID
- Checks blockchain state for validity
- Generates QR codes for easy sharing
- Displays certificate details and status

### Features
- Admin dashboard with statistics
- Issue single/bulk certificates
- Revoke certificates
- Transaction history
- User management
- Blockchain integration with Ganache
- IPFS mock (integrate Pinata for real uploads)