#!/usr/bin/env python3
"""
Migration script to add token_id column to certificates table
"""

import sqlite3
import os
from config import settings

def migrate_database():
    """Add token_id column to certificates table if it doesn't exist"""
    
    # Extract database path from database URL
    db_path = settings.database_url.replace('sqlite:///', '')
    
    if not os.path.exists(db_path):
        print(f"Database file not found: {db_path}")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if token_id column already exists
        cursor.execute("PRAGMA table_info(certificates)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'token_id' not in columns:
            print("Adding token_id column to certificates table...")
            cursor.execute("ALTER TABLE certificates ADD COLUMN token_id INTEGER")
            conn.commit()
            print("Successfully added token_id column")
        else:
            print("token_id column already exists")
            
    except Exception as e:
        print(f"Error during migration: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_database()