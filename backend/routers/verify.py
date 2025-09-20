from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from models import Certificate, get_db
from pydantic import BaseModel
import qrcode
import io
from base64 import b64encode

router = APIRouter()

class CertificateData(BaseModel):
    id: int
    is_valid: bool
    student_name: str
    degree: str
    year: str
    ipfs_hash: str
    status: str
    qr_code: str  # base64 encoded

class VerifyResponse(BaseModel):
    certificate: CertificateData

@router.get("/{cert_id}", response_model=VerifyResponse)
def verify_certificate(cert_id: int, db: Session = Depends(get_db)):
    cert = db.query(Certificate).filter(Certificate.id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")

    # Check blockchain if connected
    is_valid = True
    if w3.is_connected() and contract:
        try:
            cert_data = contract.functions.getCertificate(cert_id).call()
            is_valid = not cert_data[4]  # not revoked
        except:
            pass  # If error, rely on DB

    # Generate QR code
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(f"http://localhost:3000/verify/{cert_id}")
    qr.make(fit=True)
    img = qr.make_image(fill='black', back_color='white')
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    qr_code = b64encode(buf.getvalue()).decode()

    return VerifyResponse(
        certificate=CertificateData(
            id=cert.id,
            is_valid=is_valid and cert.status == "issued",
            student_name=cert.student_name,
            degree=cert.degree,
            year=cert.year,
            ipfs_hash=cert.ipfs_hash,
            status=cert.status,
            qr_code=qr_code
        )
    )

# Need to import w3 and contract
from .certificates import w3, contract