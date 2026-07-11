"""
Database connection helper using mysql-connector-python.
Provides a context manager for safe connection handling.
"""

import mysql.connector
from mysql.connector import Error
from config import DB_CONFIG


def get_connection():
    """Create and return a new database connection."""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Error as e:
        print(f"Database connection error: {e}")
        raise


def execute_query(query, params=None, fetch_one=False, fetch_all=False):
    """
    Execute a query and optionally fetch results.
    Returns:
        - For SELECT: list of dicts (fetch_all) or single dict (fetch_one)
        - For INSERT: lastrowid
        - For UPDATE/DELETE: rowcount
    """
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(query, params or ())

        if fetch_all:
            result = cursor.fetchall()
            return result
        elif fetch_one:
            result = cursor.fetchone()
            return result
        else:
            conn.commit()
            return cursor.lastrowid if cursor.lastrowid else cursor.rowcount
    except Error as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def execute_transaction(queries_with_params):
    """
    Execute multiple queries in a single transaction.
    queries_with_params: list of (query, params) tuples.
    Returns the lastrowid of the last executed query.
    """
    conn = None
    cursor = None
    try:
        conn = get_connection()
        conn.autocommit = False
        cursor = conn.cursor(dictionary=True)

        last_id = None
        for query, params in queries_with_params:
            cursor.execute(query, params or ())
            if cursor.lastrowid:
                last_id = cursor.lastrowid

        conn.commit()
        return last_id
    except Error as e:
        if conn:
            conn.rollback()
        raise e
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
