#!/usr/bin/env python
"""
Interactive MySQL setup script for Food Delivery System
"""

import mysql.connector
from mysql.connector import Error
import os
import sys
from pathlib import Path

def setup_mysql():
    print("=" * 60)
    print("  Food Delivery System - MySQL Setup")
    print("=" * 60)
    
    # Get MySQL credentials
    host = input("\nMySQL Host [localhost]: ").strip() or "localhost"
    user = input("MySQL User [root]: ").strip() or "root"
    password = input("MySQL Root Password: ").strip()
    
    # Test connection
    print("\nTesting connection...")
    try:
        conn = mysql.connector.connect(
            host=host,
            user=user,
            password=password
        )
        cursor = conn.cursor()
        print("✓ Connected to MySQL successfully!\n")
        
        # Read schema
        backend_path = Path(__file__).parent
        schema_file = backend_path / "schema.sql"
        seed_file = backend_path / "seed.sql"
        
        if not schema_file.exists():
            print(f"✗ Error: {schema_file} not found")
            return False
        
        # Execute schema
        print("Creating database and tables...")
        with open(schema_file, 'r') as f:
            schema_content = f.read()
        
        statements = schema_content.split(';')
        for statement in statements:
            statement = statement.strip()
            if statement:
                try:
                    cursor.execute(statement)
                    conn.commit()
                except Error as e:
                    # Ignore "already exists" errors
                    if "already exists" not in str(e):
                        print(f"⚠ Warning: {e}")
        
        print("✓ Database schema created\n")
        
        # Execute seed data
        if seed_file.exists():
            print("Inserting sample data...")
            with open(seed_file, 'r') as f:
                seed_content = f.read()
            
            statements = seed_content.split(';')
            for statement in statements:
                statement = statement.strip()
                if statement:
                    try:
                        cursor.execute(statement)
                        conn.commit()
                    except Error as e:
                        # Ignore duplicate entry errors
                        if "Duplicate entry" not in str(e):
                            print(f"⚠ Warning: {e}")
            
            print("✓ Sample data inserted\n")
        
        # Save credentials to .env (for reference)
        print("Setup Credentials:")
        print(f"  Host: {host}")
        print(f"  User: {user}")
        print(f"  Password: {'*' * len(password)}")
        
        print("\n✓ MySQL setup complete!")
        print("\nYou can now run: python app.py")
        
        cursor.close()
        conn.close()
        return True
        
    except Error as e:
        print(f"✗ Connection error: {e}")
        return False

if __name__ == "__main__":
    success = setup_mysql()
    sys.exit(0 if success else 1)
