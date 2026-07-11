"""
Database initialization script
Reads schema.sql and seed.sql, and sets up the database
"""

import mysql.connector
from mysql.connector import Error
from config import DB_CONFIG
import os

def init_database(password=None):
    """Initialize the database with schema and sample data."""
    conn = None
    cursor = None
    try:
        # Connect without specifying database (to create it)
        db_config = DB_CONFIG.copy()
        db_name = db_config.pop('database')
        
        # If password provided, use it
        if password is not None:
            db_config['password'] = password
        
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()
        
        print("Connected to MySQL Server...")
        
        # Read and execute schema.sql
        with open('schema.sql', 'r') as f:
            schema_content = f.read()
        
        # Split schema by semicolon and execute each statement
        statements = schema_content.split(';')
        for statement in statements:
            statement = statement.strip()
            if statement:
                try:
                    cursor.execute(statement)
                    conn.commit()
                except Error as e:
                    print(f"Error executing statement: {e}")
        
        print("✓ Database schema created successfully")
        
        # Read and execute seed.sql
        with open('seed.sql', 'r') as f:
            seed_content = f.read()
        
        # Split seed by semicolon and execute each statement
        statements = seed_content.split(';')
        for statement in statements:
            statement = statement.strip()
            if statement:
                try:
                    cursor.execute(statement)
                    conn.commit()
                except Error as e:
                    print(f"Error executing seed: {e}")
        
        print("✓ Sample data inserted successfully")
        print("\n✓ Database initialization complete!")
        print(f"✓ Database '{db_name}' is ready to use")
        
    except Error as e:
        print(f"✗ Database connection error: {e}")
        
        # If authentication failed, ask for password
        if "Access denied" in str(e):
            print("\nMySQL root account requires a password.")
            password = input("Enter MySQL root password: ")
            return init_database(password=password)
        
        print("\nMake sure MySQL is installed and running!")
        print("Windows Service: net start MySQL80")
        return False
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
    
    return True

if __name__ == '__main__':
    success = init_database()
    exit(0 if success else 1)
