import os

DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', 'root'),  # Updated with actual password
    'database': os.environ.get('DB_NAME', 'food_delivery'),
    'port': int(os.environ.get('DB_PORT', 3306)),
    'unix_socket': os.environ.get('DB_SOCKET', '/tmp/mysqld.sock'),
    'autocommit': True,
}

FLASK_HOST = os.environ.get('FLASK_HOST', '0.0.0.0')
FLASK_PORT = int(os.environ.get('FLASK_PORT', 5000))
FLASK_DEBUG = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
