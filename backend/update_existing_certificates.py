#!/usr/bin/env python3
"""
Script to handle existing certificates without token_id
"""

import sqlite3
import os
from config import settings

def update_existing_certificates():
    """Update existing certificates to handle missing token_id"""
    
    # Extract database path from database URL
    db_path = settings.database_url.replace('sqlite:///', '')
    
    if not os.path.exists(db_path):
        print(f"Database file not found: {db_path}")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check how many certificates have NULL token_id
        cursor.execute("SELECT COUNT(*) FROM certificates WHERE token_id IS NULL")
        null_count = cursor.fetchone()[0]
        
        print(f"Found {null_count} certificates without token_id")
        
        if null_count > 0:
            print("These certificates were issued before the token_id fix.")
            print("They cannot be revoked on the blockchain but can still be marked as revoked in the database.")
            
            # Optionally, you could set a special status for these certificates
            # cursor.execute("UPDATE certificates SET status = 'legacy' WHERE token_id IS NULL AND status = 'issued'")
            # conn.commit()
            # print("Updated legacy certificates status")
            
    except Exception as e:
        print(f"Error during update: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    update_existing_certificates()