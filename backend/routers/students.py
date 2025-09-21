from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from models import Student, Certificate, get_db
from pydantic import BaseModel
from typing import List, Optional
from auth import get_current_student, get_current_admin, create_access_token, pwd_context
import qrcode
import io
import base64
from datetime import timedelta

router = APIRouter()

class StudentLogin(BaseModel):
    username: str
    password: str

class StudentResponse(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    wallet_address: str

class CertificateResponse(BaseModel):
    id: int
    student_name: str
    degree: str
    year: str
    wallet_address: str
    ipfs_hash: str
    blockchain_tx: str
    token_id: Optional[int] = None
    status: str
    created_at: str

class StudentRegister(BaseModel):
    username: str
    password: str
    email: str
    full_name: str
    wallet_address: str

@router.post("/register")
def register_student(student_data: StudentRegister, db: Session = Depends(get_db)):
    # Check if student already exists
    existing_student = db.query(Student).filter(Student.username == student_data.username).first()
    if existing_student:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Check if wallet address is already used
    existing_wallet = db.query(Student).filter(Student.wallet_address == student_data.wallet_address).first()
    if existing_wallet:
        raise HTTPException(status_code=400, detail="Wallet address already registered")
    
    # Create new student
    hashed_password = pwd_context.hash(student_data.password)
    new_student = Student(
        username=student_data.username,
        hashed_password=hashed_password,
        email=student_data.email,
        full_name=student_data.full_name,
        wallet_address=student_data.wallet_address,
        is_active=True
    )
    
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    
    return {"message": "Student registered successfully", "student_id": new_student.id}

@router.post("/login")
def login_student(student_login: StudentLogin, db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.username == student_login.username).first()
    if not student or not pwd_context.verify(student_login.password, student.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not student.is_active:
        raise HTTPException(status_code=401, detail="Account is inactive")
    
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": student.username, "user_type": "student"}, 
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": "student",
        "student": {
            "id": student.id,
            "username": student.username,
            "email": student.email,
            "full_name": student.full_name,
            "wallet_address": student.wallet_address
        }
    }

@router.get("/profile", response_model=StudentResponse)
def get_student_profile(current_student: Student = Depends(get_current_student)):
    return current_student

@router.get("/certificates", response_model=List[CertificateResponse])
def get_student_certificates(current_student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    certificates = db.query(Certificate).filter(
        Certificate.wallet_address == current_student.wallet_address
    ).all()
    
    # Convert datetime to string for JSON serialization
    result = []
    for cert in certificates:
        cert_dict = {
            "id": cert.id,
            "student_name": cert.student_name,
            "degree": cert.degree,
            "year": cert.year,
            "wallet_address": cert.wallet_address,
            "ipfs_hash": cert.ipfs_hash,
            "blockchain_tx": cert.blockchain_tx,
            "token_id": cert.token_id,
            "status": cert.status,
            "created_at": cert.created_at.isoformat() if cert.created_at else ""
        }
        result.append(cert_dict)
    
    return result

@router.get("/certificates/{cert_id}/qr")
def generate_certificate_qr(cert_id: int, current_student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    certificate = db.query(Certificate).filter(
        Certificate.id == cert_id,
        Certificate.wallet_address == current_student.wallet_address
    ).first()
    
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    # Generate QR code with verification URL
    verification_url = f"http://localhost:3000/verify/{cert_id}"
    
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(verification_url)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_str = base64.b64encode(buffer.getvalue()).decode()
    
    return {
        "qr_code": f"data:image/png;base64,{img_str}",
        "verification_url": verification_url
    }

@router.get("/dashboard")
def get_student_dashboard(current_student: Student = Depends(get_current_student), db: Session = Depends(get_db)):
    total_certificates = db.query(Certificate).filter(
        Certificate.wallet_address == current_student.wallet_address
    ).count()
    
    issued_certificates = db.query(Certificate).filter(
        Certificate.wallet_address == current_student.wallet_address,
        Certificate.status == "issued"
    ).count()
    
    revoked_certificates = db.query(Certificate).filter(
        Certificate.wallet_address == current_student.wallet_address,
        Certificate.status == "revoked"
    ).count()
    
    return {
        "total_certificates": total_certificates,
        "issued_certificates": issued_certificates,
        "revoked_certificates": revoked_certificates,
        "student_name": current_student.full_name,
        "wallet_address": current_student.wallet_address
    }

@router.get("/search")
def search_students(
    q: str = Query(..., description="Search query for student name, username, or email"),
    db: Session = Depends(get_db),
    current_admin = Depends(get_current_admin)  # Only admins can search students
):
    """
    Search for students by name, username, or email.
    Only accessible by authenticated admins.
    """
    if not q or len(q.strip()) < 2:
        raise HTTPException(status_code=400, detail="Search query must be at least 2 characters long")
    
    search_term = f"%{q.strip()}%"
    
    # Search in full_name, username, and email fields
    students = db.query(Student).filter(
        or_(
            Student.full_name.ilike(search_term),
            Student.username.ilike(search_term),
            Student.email.ilike(search_term)
        ),
        Student.is_active == True  # Only return active students
    ).limit(20).all()  # Limit to 20 results
    
    # Convert to response format
    student_list = []
    for student in students:
        student_list.append({
            "id": student.id,
            "username": student.username,
            "email": student.email,
            "full_name": student.full_name,
            "wallet_address": student.wallet_address
        })
    
    return {
        "students": student_list,
        "count": len(student_list),
        "query": q
    }