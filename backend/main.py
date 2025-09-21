from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from routers import certificates, admins, transactions, verify, students
from auth import get_current_user
from models import Base, engine
from sqlalchemy.orm import Session
from models import Admin, get_db
from auth import pwd_context
from config import settings

app = FastAPI(title=settings.app_name, version="1.0.0")

# Initialize database and create default admin user on startup
@app.on_event("startup")
async def startup_event():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Create default admin user if it doesn't exist
    db = Session(bind=engine)
    try:
        existing_admin = db.query(Admin).filter(Admin.username == "admin").first()
        if not existing_admin:
            hashed_password = pwd_context.hash("password123")
            default_admin = Admin(
                username="admin",
                hashed_password=hashed_password,
                email="admin@example.com",
                is_active=True
            )
            db.add(default_admin)
            db.commit()
            print("✅ Default admin user created successfully!")
    except Exception as e:
        print(f"❌ Error creating default admin: {e}")
        db.rollback()
    finally:
        db.close()

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(certificates.router, prefix="/certificates", tags=["certificates"])
app.include_router(admins.router, prefix="/admins", tags=["admins"])
app.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
app.include_router(verify.router, prefix="/verify", tags=["verify"])
app.include_router(students.router, prefix="/students", tags=["students"])

@app.get("/")
def read_root():
    return {"message": "Blockchain Certificate System API"}

@app.options("/{full_path:path}")
def options_handler(full_path: str):
    return {"message": "OK"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=settings.host, port=settings.port)