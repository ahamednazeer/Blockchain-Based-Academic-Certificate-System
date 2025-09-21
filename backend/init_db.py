#!/usr/bin/env python3
"""
Database initialization script for the Blockchain Certificate System.
This script creates the default admin user if it doesn't exist.
"""

from sqlalchemy.orm import Session
from models import Admin, get_db, engine, Base
from auth import pwd_context

def init_database():
    """Initialize the database with default admin user."""
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Create a database session
    db = Session(bind=engine)
    
    try:
        # Check if admin user already exists
        existing_admin = db.query(Admin).filter(Admin.username == "admin").first()
        
        if not existing_admin:
            # Create default admin user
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
            print("   Username: admin")
            print("   Password: password123")
        else:
            print("ℹ️  Admin user already exists.")
            
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 Initializing database...")
    init_database()
    print("✨ Database initialization complete!")