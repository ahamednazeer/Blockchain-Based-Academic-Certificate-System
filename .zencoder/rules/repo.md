---
description: Repository Information Overview
alwaysApply: true
---

# Blockchain-Based Academic Certificate System Information

## Summary
A blockchain-based system for issuing, managing, and verifying academic certificates. The system uses Ethereum smart contracts to store certificate data, with a FastAPI backend and React frontend.

## Structure
- **backend/**: FastAPI server with certificate management logic
- **contracts/**: Solidity smart contracts for blockchain integration
- **frontend/**: React-based web interface for the system

## Backend

### Language & Runtime
**Language**: Python
**Version**: 3.10+
**Framework**: FastAPI 0.104.1
**Database**: SQLite with SQLAlchemy

### Dependencies
**Main Dependencies**:
- fastapi==0.104.1
- uvicorn[standard]==0.24.0
- web3==6.15.1
- pydantic==2.5.0
- sqlalchemy==2.0.23
- python-jose[cryptography]==3.3.0
- qrcode[pil]==7.4.2
- py-solc-x==2.0.4

### Build & Installation
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Testing
**Framework**: pytest 7.4.3
**Test Location**: backend/test_all.py
**Run Command**:
```bash
cd backend
pytest
```

## Frontend

### Language & Runtime
**Language**: JavaScript
**Framework**: React 18.2.0
**Package Manager**: npm

### Dependencies
**Main Dependencies**:
- react: ^18.2.0
- react-dom: ^18.2.0
- axios: ^1.6.0
- ethers: ^6.8.1
- react-router-dom: ^6.8.0

### Build & Installation
```bash
cd frontend
npm install
npm start
```

## Smart Contracts

### Language & Runtime
**Language**: Solidity
**Version**: ^0.8.0
**Framework**: OpenZeppelin (ERC721, Ownable)

### Key Components
**Main Contract**: CertificateNFT
**Features**:
- Issue certificates as NFTs
- Store certificate metadata
- Revoke certificates
- Query certificate data

### Deployment
```bash
# Using backend deployment script
cd backend
python deploy_contract.py
```

## Integration Points
- Backend connects to Ethereum via Web3.py
- Frontend connects to backend via REST API
- MetaMask required for blockchain interaction
- Ganache used for local blockchain development