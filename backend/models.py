from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
import datetime

class Base(DeclarativeBase):
    pass

class Certificate(Base):
    __tablename__ = "certificates"
    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String, index=True)
    degree = Column(String)
    year = Column(String)
    wallet_address = Column(String)
    ipfs_hash = Column(String)
    blockchain_tx = Column(String)
    status = Column(String, default="issued")  # issued, revoked, pending
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    revoked_at = Column(DateTime, nullable=True)

class Admin(Base):
    __tablename__ = "admins"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    email = Column(String, default="")
    is_active = Column(Boolean, default=True)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    tx_hash = Column(String)
    type = Column(String)  # issue, revoke
    certificate_id = Column(Integer)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

# Database setup
DATABASE_URL = "sqlite:///./certificate_system.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def create_db_and_tables():
    Base.metadata.create_all(bind=engine)

# Run it immediately
import asyncio
asyncio.run(create_db_and_tables())