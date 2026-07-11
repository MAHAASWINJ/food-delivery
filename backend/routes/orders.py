"""
Orders API Routes
- GET    /api/orders                 → List all orders
- GET    /api/orders/<id>            → Get order details with items
- GET    /api/orders/user/<user_id>  → Get order history for a user
- POST   /api/orders                 → Place a new order (with items)
- PUT    /api/orders/<id>/status     → Update order status
"""

from flask import Blueprint, request, jsonify
from db import execute_query, get_connection
import mysql.connector

orders_bp = Blueprint('orders', __name__)


@orders_bp.route('', methods=['GET'])
def get_orders():
    """Fetch all orders with user and restaurant info."""
    orders = execute_query(
        """SELECT o.*, u.name AS user_name, u.email AS user_email,
                  r.name AS restaurant_name
           FROM Orders o
           JOIN Users u ON o.user_id = u.user_id
           JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
           ORDER BY o.created_at DESC""",
        fetch_all=True
    )
    return jsonify(orders), 200


@orders_bp.route('/<int:order_id>', methods=['GET'])
def get_order(order_id):
    """Fetch a single order with all its items."""
    order = execute_query(
        """SELECT o.*, u.name AS user_name, u.email AS user_email, u.phone AS user_phone,
                  u.address AS delivery_address,
                  r.name AS restaurant_name, r.location AS restaurant_location
           FROM Orders o
           JOIN Users u ON o.user_id = u.user_id
           JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
           WHERE o.order_id = %s""",
        (order_id,), fetch_one=True
    )
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    items = execute_query(
        """SELECT oi.*, mi.name AS item_name, mi.description AS item_description
           FROM Order_Items oi
           JOIN Menu_Items mi ON oi.item_id = mi.item_id
           WHERE oi.order_id = %s""",
        (order_id,), fetch_all=True
    )

    order['items'] = items
    return jsonify(order), 200


@orders_bp.route('/user/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    """Fetch order history for a specific user."""
    # Verify user exists
    user = execute_query("SELECT user_id FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    orders = execute_query(
        """SELECT o.*, r.name AS restaurant_name, r.cuisine AS restaurant_cuisine
           FROM Orders o
           JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
           WHERE o.user_id = %s
           ORDER BY o.created_at DESC""",
        (user_id,), fetch_all=True
    )

    # Fetch items for each order
    for order in orders:
        items = execute_query(
            """SELECT oi.*, mi.name AS item_name
               FROM Order_Items oi
               JOIN Menu_Items mi ON oi.item_id = mi.item_id
               WHERE oi.order_id = %s""",
            (order['order_id'],), fetch_all=True
        )
        order['items'] = items

    return jsonify(orders), 200


@orders_bp.route('', methods=['POST'])
def place_order():
    """
    Place a new order.
    Expected JSON:
    {
        "user_id": 1,
        "restaurant_id": 1,
        "items": [
            {"item_id": 1, "quantity": 2},
            {"item_id": 3, "quantity": 1}
        ]
    }
    """
    data = request.get_json()

    # ---- Validation ----
    errors = []
    if not data.get('user_id'):
        errors.append('User ID is required')
    if not data.get('restaurant_id'):
        errors.append('Restaurant ID is required')
    if not data.get('items') or not isinstance(data['items'], list) or len(data['items']) == 0:
        errors.append('At least one item is required')
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    user_id = data['user_id']
    restaurant_id = data['restaurant_id']
    items = data['items']

    # Verify user exists
    user = execute_query("SELECT user_id FROM Users WHERE user_id = %s", (user_id,), fetch_one=True)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Verify restaurant exists
    restaurant = execute_query(
        "SELECT restaurant_id FROM Restaurants WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    # Validate all items exist and belong to the same restaurant
    total_amount = 0
    validated_items = []

    for item_entry in items:
        if not item_entry.get('item_id') or not item_entry.get('quantity'):
            errors.append(f'Each item must have item_id and quantity')
            continue

        qty = int(item_entry['quantity'])
        if qty <= 0:
            errors.append(f'Quantity must be positive for item {item_entry["item_id"]}')
            continue

        menu_item = execute_query(
            "SELECT * FROM Menu_Items WHERE item_id = %s AND restaurant_id = %s AND is_available = TRUE",
            (item_entry['item_id'], restaurant_id), fetch_one=True
        )

        if not menu_item:
            errors.append(
                f'Item ID {item_entry["item_id"]} not found, unavailable, or does not belong to this restaurant'
            )
            continue

        validated_items.append({
            'item_id': menu_item['item_id'],
            'quantity': qty,
            'unit_price': float(menu_item['price'])
        })
        total_amount += float(menu_item['price']) * qty

    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    # ---- Execute order in a transaction ----
    conn = None
    cursor = None
    try:
        conn = get_connection()
        conn.autocommit = False
        cursor = conn.cursor(dictionary=True)

        # Insert order
        cursor.execute(
            "INSERT INTO Orders (user_id, restaurant_id, total_amount, status) VALUES (%s, %s, %s, 'Pending')",
            (user_id, restaurant_id, total_amount)
        )
        order_id = cursor.lastrowid

        # Insert order items
        for vi in validated_items:
            cursor.execute(
                "INSERT INTO Order_Items (order_id, item_id, quantity, unit_price) VALUES (%s, %s, %s, %s)",
                (order_id, vi['item_id'], vi['quantity'], vi['unit_price'])
            )

        conn.commit()

        # Fetch complete order
        order = execute_query(
            """SELECT o.*, u.name AS user_name, r.name AS restaurant_name
               FROM Orders o
               JOIN Users u ON o.user_id = u.user_id
               JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
               WHERE o.order_id = %s""",
            (order_id,), fetch_one=True
        )
        order_items = execute_query(
            """SELECT oi.*, mi.name AS item_name
               FROM Order_Items oi
               JOIN Menu_Items mi ON oi.item_id = mi.item_id
               WHERE oi.order_id = %s""",
            (order_id,), fetch_all=True
        )
        order['items'] = order_items

        return jsonify(order), 201

    except mysql.connector.IntegrityError as e:
        if conn:
            conn.rollback()
        return jsonify({'error': f'Order failed: {str(e)}'}), 400
    except Exception as e:
        if conn:
            conn.rollback()
        return jsonify({'error': f'Order failed: {str(e)}'}), 500
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@orders_bp.route('/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    """Update order status."""
    data = request.get_json()
    new_status = data.get('status', '').strip()

    valid_statuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled']
    if new_status not in valid_statuses:
        return jsonify({
            'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
        }), 400

    existing = execute_query(
        "SELECT * FROM Orders WHERE order_id = %s", (order_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Order not found'}), 404

    execute_query(
        "UPDATE Orders SET status = %s WHERE order_id = %s",
        (new_status, order_id)
    )

    order = execute_query(
        """SELECT o.*, u.name AS user_name, r.name AS restaurant_name
           FROM Orders o
           JOIN Users u ON o.user_id = u.user_id
           JOIN Restaurants r ON o.restaurant_id = r.restaurant_id
           WHERE o.order_id = %s""",
        (order_id,), fetch_one=True
    )
    return jsonify(order), 200
