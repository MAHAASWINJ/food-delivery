"""
Restaurants API Routes
- GET    /api/restaurants          → List all restaurants
- GET    /api/restaurants/<id>     → Get restaurant with menu + reviews
- POST   /api/restaurants          → Create restaurant
- PUT    /api/restaurants/<id>     → Update restaurant
- DELETE /api/restaurants/<id>     → Delete restaurant (cascades to menu)
"""

from flask import Blueprint, request, jsonify
from db import execute_query

restaurants_bp = Blueprint('restaurants', __name__)


@restaurants_bp.route('', methods=['GET'])
def get_restaurants():
    """Fetch all restaurants with average rating."""
    query = """
        SELECT r.*,
               COALESCE(ROUND(AVG(rv.rating), 1), r.rating) AS avg_rating,
               COUNT(rv.review_id) AS review_count
        FROM Restaurants r
        LEFT JOIN Reviews rv ON r.restaurant_id = rv.restaurant_id
        GROUP BY r.restaurant_id
        ORDER BY avg_rating DESC
    """
    restaurants = execute_query(query, fetch_all=True)
    return jsonify(restaurants), 200


@restaurants_bp.route('/<int:restaurant_id>', methods=['GET'])
def get_restaurant(restaurant_id):
    """Fetch a restaurant with its menu items and reviews."""
    restaurant = execute_query(
        "SELECT * FROM Restaurants WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    # Fetch menu items
    menu = execute_query(
        "SELECT * FROM Menu_Items WHERE restaurant_id = %s ORDER BY category, name",
        (restaurant_id,), fetch_all=True
    )

    # Fetch reviews with user names
    reviews = execute_query(
        """SELECT rv.*, u.name AS user_name
           FROM Reviews rv
           JOIN Users u ON rv.user_id = u.user_id
           WHERE rv.restaurant_id = %s
           ORDER BY rv.created_at DESC""",
        (restaurant_id,), fetch_all=True
    )

    # Average rating
    avg = execute_query(
        "SELECT ROUND(AVG(rating),1) AS avg_rating, COUNT(*) AS count FROM Reviews WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )

    restaurant['menu'] = menu
    restaurant['reviews'] = reviews
    restaurant['avg_rating'] = avg['avg_rating'] if avg['avg_rating'] else restaurant['rating']
    restaurant['review_count'] = avg['count']

    return jsonify(restaurant), 200


@restaurants_bp.route('', methods=['POST'])
def create_restaurant():
    """Create a new restaurant."""
    data = request.get_json()

    errors = []
    if not data.get('name', '').strip():
        errors.append('Restaurant name is required')
    if not data.get('location', '').strip():
        errors.append('Location is required')
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    rid = execute_query(
        "INSERT INTO Restaurants (name, location, cuisine, image_url) VALUES (%s, %s, %s, %s)",
        (data['name'].strip(), data['location'].strip(),
         data.get('cuisine', 'General').strip(), data.get('image_url', '').strip())
    )
    restaurant = execute_query(
        "SELECT * FROM Restaurants WHERE restaurant_id = %s", (rid,), fetch_one=True
    )
    return jsonify(restaurant), 201


@restaurants_bp.route('/<int:restaurant_id>', methods=['PUT'])
def update_restaurant(restaurant_id):
    """Update a restaurant."""
    data = request.get_json()
    existing = execute_query(
        "SELECT * FROM Restaurants WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Restaurant not found'}), 404

    execute_query(
        "UPDATE Restaurants SET name=%s, location=%s, cuisine=%s, image_url=%s WHERE restaurant_id=%s",
        (
            data.get('name', existing['name']).strip(),
            data.get('location', existing['location']).strip(),
            data.get('cuisine', existing['cuisine'] or 'General').strip(),
            data.get('image_url', existing['image_url'] or '').strip(),
            restaurant_id
        )
    )
    restaurant = execute_query(
        "SELECT * FROM Restaurants WHERE restaurant_id = %s", (restaurant_id,), fetch_one=True
    )
    return jsonify(restaurant), 200


@restaurants_bp.route('/<int:restaurant_id>', methods=['DELETE'])
def delete_restaurant(restaurant_id):
    """Delete a restaurant (cascades to menu items and reviews)."""
    existing = execute_query(
        "SELECT * FROM Restaurants WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Restaurant not found'}), 404

    try:
        execute_query("DELETE FROM Restaurants WHERE restaurant_id = %s", (restaurant_id,))
        return jsonify({'message': 'Restaurant deleted successfully'}), 200
    except Exception as e:
        return jsonify({'error': f'Cannot delete restaurant: {str(e)}'}), 409
