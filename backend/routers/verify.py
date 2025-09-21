from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from models import Certificate, Student, get_db
from pydantic import BaseModel
from typing import List, Optional
import qrcode
import io
from base64 import b64encode
from config import settings
from web3 import Web3
import json

router = APIRouter()

# Initialize blockchain connection
w3 = None
contract = None

try:
    w3 = Web3(Web3.HTTPProvider(settings.blockchain_rpc_url))
    if w3.is_connected():
        with open(settings.contract_abi_path, 'r') as f:
            contract_abi = json.load(f)
        contract = w3.eth.contract(
            address=settings.contract_address,
            abi=contract_abi
        )
except Exception as e:
    print(f"Blockchain connection failed: {e}")
    w3 = None
    contract = None

class CertificateData(BaseModel):
    id: int
    token_id: Optional[int] = None
    is_valid: bool
    student_name: str
    degree: str
    year: str
    ipfs_hash: str
    status: str
    wallet_address: str
    blockchain_tx: Optional[str] = None
    qr_code: str  # base64 encoded
    revoked_at: Optional[str] = None

class VerifyResponse(BaseModel):
    certificate: CertificateData

class TokenVerifyRequest(BaseModel):
    token_id: int

class StudentLookupResponse(BaseModel):
    certificates: List[CertificateData]
    student_info: dict

def _generate_qr_code(cert_id: int) -> str:
    """Generate QR code for certificate verification"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(f"{settings.frontend_url}/verify/{cert_id}")
    qr.make(fit=True)
    img = qr.make_image(fill='black', back_color='white')
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return b64encode(buf.getvalue()).decode()

def _check_blockchain_validity(token_id: int) -> bool:
    """Check certificate validity on blockchain"""
    if not w3 or not w3.is_connected() or not contract or token_id is None:
        return True  # Default to valid if blockchain unavailable
    
    try:
        cert_data = contract.functions.getCertificate(token_id).call()
        return not cert_data[4]  # not revoked
    except Exception as e:
        print(f"Blockchain check failed for token {token_id}: {e}")
        return True  # Default to valid if error

def _create_certificate_data(cert: Certificate) -> CertificateData:
    """Create CertificateData from database Certificate"""
    is_valid = _check_blockchain_validity(cert.token_id)
    qr_code = _generate_qr_code(cert.id)
    
    return CertificateData(
        id=cert.id,
        token_id=cert.token_id,
        is_valid=is_valid and cert.status == "issued",
        student_name=cert.student_name,
        degree=cert.degree,
        year=cert.year,
        ipfs_hash=cert.ipfs_hash,
        status=cert.status,
        wallet_address=cert.wallet_address,
        blockchain_tx=cert.blockchain_tx,
        qr_code=qr_code,
        revoked_at=cert.revoked_at.isoformat() if cert.revoked_at else None
    )

@router.get("/{cert_id}", response_model=VerifyResponse)
def verify_certificate(cert_id: int, db: Session = Depends(get_db)):
    """Verify certificate by database ID"""
    cert = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")

    return VerifyResponse(certificate=_create_certificate_data(cert))

@router.post("/token", response_model=VerifyResponse)
def verify_certificate_by_token(request: TokenVerifyRequest, db: Session = Depends(get_db)):
    """Verify certificate by blockchain token ID"""
    cert = db.query(Certificate).filter(Certificate.token_id == request.token_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found for this token ID")

    return VerifyResponse(certificate=_create_certificate_data(cert))

@router.get("/student/{wallet_address}", response_model=StudentLookupResponse)
def lookup_student_certificates(wallet_address: str, db: Session = Depends(get_db)):
    """Lookup all certificates for a student by wallet address"""
    # Find student info
    student = db.query(Student).filter(Student.wallet_address == wallet_address).first()
    
    # Find certificates
    certificates = db.query(Certificate).filter(Certificate.wallet_address == wallet_address).all()
    
    if not certificates:
        raise HTTPException(status_code=404, detail="No certificates found for this wallet address")

    certificate_data = [_create_certificate_data(cert) for cert in certificates]
    
    student_info = {
        "wallet_address": wallet_address,
        "full_name": student.full_name if student else "Unknown",
        "email": student.email if student else "Unknown",
        "total_certificates": len(certificates),
        "valid_certificates": len([c for c in certificate_data if c.is_valid])
    }

    return StudentLookupResponse(
        certificates=certificate_data,
        student_info=student_info
    )

@router.get("/check/revocation/{token_id}")
def check_revocation_status(token_id: int, db: Session = Depends(get_db)):
    """Check if a certificate is revoked by token ID"""
    cert = db.query(Certificate).filter(Certificate.token_id == token_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    # Check both database and blockchain
    db_revoked = cert.status == "revoked"
    blockchain_revoked = not _check_blockchain_validity(token_id)
    
    return {
        "token_id": token_id,
        "is_revoked": db_revoked or blockchain_revoked,
        "revoked_in_db": db_revoked,
        "revoked_on_blockchain": blockchain_revoked,
        "revoked_at": cert.revoked_at.isoformat() if cert.revoked_at else None
    }