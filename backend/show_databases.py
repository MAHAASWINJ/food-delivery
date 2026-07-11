#!/usr/bin/env python
"""
Show MySQL databases and current database info
"""

import mysql.connector
from mysql.connector import Error

def show_databases():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='root'
        )
        cursor = conn.cursor()
        
        print("=" * 60)
        print("  MySQL Databases")
        print("=" * 60)
        
        # Show all databases
        cursor.execute("SHOW DATABASES;")
        databases = cursor.fetchall()
        
        print("\nAvailable Databases:")
        for db in databases:
            print(f"  • {db[0]}")
        
        print("\n" + "=" * 60)
        print("  Food Delivery Database Info")
        print("=" * 60)
        
        # Switch to food_delivery database
        cursor.execute("USE food_delivery;")
        
        # Show tables
        cursor.execute("SHOW TABLES;")
        tables = cursor.fetchall()
        
        print("\nDatabase: food_delivery")
        print(f"Tables ({len(tables)}):")
        for table in tables:
            print(f"  • {table[0]}")
            
            # Count rows in each table
            table_name = table[0]
            cursor.execute(f"SELECT COUNT(*) FROM {table_name};")
            row_count = cursor.fetchone()[0]
            print(f"    └─ {row_count} rows")
        
        cursor.close()
        conn.close()
        
    except Error as e:
        print(f"✗ Error: {e}")

if __name__ == "__main__":
    show_databases()
