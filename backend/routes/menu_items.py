"""
Menu Items API Routes
- GET    /api/menu-items                    → List all menu items (optional ?restaurant_id=)
- GET    /api/menu-items/<id>               → Get single item
- POST   /api/menu-items                    → Create an item
- PUT    /api/menu-items/<id>               → Update an item
- DELETE /api/menu-items/<id>               → Delete an item
"""

from flask import Blueprint, request, jsonify
from db import execute_query
import mysql.connector

menu_items_bp = Blueprint('menu_items', __name__)


@menu_items_bp.route('', methods=['GET'])
def get_menu_items():
    """Fetch menu items, optionally filtered by restaurant_id."""
    restaurant_id = request.args.get('restaurant_id')

    if restaurant_id:
        items = execute_query(
            "SELECT * FROM Menu_Items WHERE restaurant_id = %s ORDER BY category, name",
            (restaurant_id,), fetch_all=True
        )
    else:
        items = execute_query(
            "SELECT mi.*, r.name AS restaurant_name FROM Menu_Items mi "
            "JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id "
            "ORDER BY r.name, mi.category, mi.name",
            fetch_all=True
        )
    return jsonify(items), 200


@menu_items_bp.route('/<int:item_id>', methods=['GET'])
def get_menu_item(item_id):
    """Fetch a single menu item."""
    item = execute_query(
        "SELECT mi.*, r.name AS restaurant_name FROM Menu_Items mi "
        "JOIN Restaurants r ON mi.restaurant_id = r.restaurant_id "
        "WHERE mi.item_id = %s",
        (item_id,), fetch_one=True
    )
    if not item:
        return jsonify({'error': 'Menu item not found'}), 404
    return jsonify(item), 200


@menu_items_bp.route('', methods=['POST'])
def create_menu_item():
    """Create a new menu item with validation."""
    data = request.get_json()

    errors = []
    if not data.get('restaurant_id'):
        errors.append('Restaurant ID is required')
    if not data.get('name', '').strip():
        errors.append('Item name is required')
    if not data.get('price') or float(data.get('price', 0)) <= 0:
        errors.append('Price must be greater than 0')
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    # Verify restaurant exists
    restaurant = execute_query(
        "SELECT restaurant_id FROM Restaurants WHERE restaurant_id = %s",
        (data['restaurant_id'],), fetch_one=True
    )
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    try:
        item_id = execute_query(
            """INSERT INTO Menu_Items (restaurant_id, name, description, price, category, image_url)
               VALUES (%s, %s, %s, %s, %s, %s)""",
            (data['restaurant_id'], data['name'].strip(),
             data.get('description', '').strip(), float(data['price']),
             data.get('category', 'Main Course').strip(),
             data.get('image_url', '').strip())
        )
        item = execute_query(
            "SELECT * FROM Menu_Items WHERE item_id = %s", (item_id,), fetch_one=True
        )
        return jsonify(item), 201
    except mysql.connector.IntegrityError as e:
        return jsonify({'error': str(e)}), 400


@menu_items_bp.route('/<int:item_id>', methods=['PUT'])
def update_menu_item(item_id):
    """Update a menu item."""
    data = request.get_json()

    existing = execute_query(
        "SELECT * FROM Menu_Items WHERE item_id = %s", (item_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Menu item not found'}), 404

    price = float(data.get('price', existing['price']))
    if price <= 0:
        return jsonify({'error': 'Price must be greater than 0'}), 400

    execute_query(
        """UPDATE Menu_Items SET name=%s, description=%s, price=%s,
           category=%s, image_url=%s, is_available=%s WHERE item_id=%s""",
        (
            data.get('name', existing['name']).strip(),
            data.get('description', existing['description'] or '').strip(),
            price,
            data.get('category', existing['category'] or 'Main Course').strip(),
            data.get('image_url', existing['image_url'] or '').strip(),
            data.get('is_available', existing['is_available']),
            item_id
        )
    )
    item = execute_query("SELECT * FROM Menu_Items WHERE item_id = %s", (item_id,), fetch_one=True)
    return jsonify(item), 200


@menu_items_bp.route('/<int:item_id>', methods=['DELETE'])
def delete_menu_item(item_id):
    """Delete a menu item (RESTRICT if in existing orders)."""
    existing = execute_query(
        "SELECT * FROM Menu_Items WHERE item_id = %s", (item_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Menu item not found'}), 404

    try:
        execute_query("DELETE FROM Menu_Items WHERE item_id = %s", (item_id,))
        return jsonify({'message': 'Menu item deleted successfully'}), 200
    except mysql.connector.IntegrityError:
        return jsonify({
            'error': 'Cannot delete this item as it exists in orders. Mark it as unavailable instead.'
        }), 409
