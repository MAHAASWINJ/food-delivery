"""
Users API Routes
- GET    /api/users          → List all users
- GET    /api/users/<id>     → Get user by ID
- POST   /api/users          → Create a new user
- PUT    /api/users/<id>     → Update a user
- DELETE /api/users/<id>     → Delete a user
"""

from flask import Blueprint, request, jsonify
from db import execute_query
import mysql.connector

users_bp = Blueprint('users', __name__)


@users_bp.route('', methods=['GET'])
def get_users():
    """Fetch all users."""
    users = execute_query("SELECT * FROM Users ORDER BY created_at DESC", fetch_all=True)
    return jsonify(users), 200


@users_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Fetch a single user by ID."""
    user = execute_query("SELECT * FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(user), 200


@users_bp.route('', methods=['POST'])
def create_user():
    """Create a new user with validation."""
    data = request.get_json()

    # Validation
    errors = []
    if not data.get('name', '').strip():
        errors.append('Name is required')
    if not data.get('email', '').strip():
        errors.append('Email is required')
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    try:
        user_id = execute_query(
            "INSERT INTO Users (name, email, phone, address) VALUES (%s, %s, %s, %s)",
            (data['name'].strip(), data['email'].strip(),
             data.get('phone', '').strip(), data.get('address', '').strip())
        )
        user = execute_query("SELECT * FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
        return jsonify(user), 201
    except mysql.connector.IntegrityError as e:
        if 'Duplicate' in str(e):
            return jsonify({'error': 'A user with this email already exists'}), 409
        return jsonify({'error': str(e)}), 400


@users_bp.route('/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    """Update an existing user."""
    data = request.get_json()

    existing = execute_query("SELECT * FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
    if not existing:
        return jsonify({'error': 'User not found'}), 404

    name = data.get('name', existing['name']).strip()
    email = data.get('email', existing['email']).strip()
    phone = data.get('phone', existing['phone'] or '').strip()
    address = data.get('address', existing['address'] or '').strip()

    try:
        execute_query(
            "UPDATE Users SET name=%s, email=%s, phone=%s, address=%s WHERE user_id=%s",
            (name, email, phone, address, user_id)
        )
        user = execute_query("SELECT * FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
        return jsonify(user), 200
    except mysql.connector.IntegrityError as e:
        if 'Duplicate' in str(e):
            return jsonify({'error': 'A user with this email already exists'}), 409
        return jsonify({'error': str(e)}), 400


@users_bp.route('/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    """Delete a user (will fail if user has orders due to RESTRICT)."""
    existing = execute_query("SELECT * FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
    if not existing:
        return jsonify({'error': 'User not found'}), 404

    try:
        execute_query("DELETE FROM Users WHERE user_id = %s", (user_id,))
        return jsonify({'message': 'User deleted successfully'}), 200
    except mysql.connector.IntegrityError:
        return jsonify({'error': 'Cannot delete user with existing orders. Cancel orders first.'}), 409
