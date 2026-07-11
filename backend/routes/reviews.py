"""
Reviews API Routes
- GET    /api/reviews                           → List all reviews
- GET    /api/reviews/restaurant/<restaurant_id> → Reviews for a restaurant
- POST   /api/reviews                           → Add a review
- DELETE /api/reviews/<review_id>               → Delete a review
"""

from flask import Blueprint, request, jsonify
from db import execute_query
import mysql.connector

reviews_bp = Blueprint('reviews', __name__)


@reviews_bp.route('', methods=['GET'])
def get_reviews():
    """Fetch all reviews with user and restaurant info."""
    reviews = execute_query(
        """SELECT rv.*, u.name AS user_name, r.name AS restaurant_name
           FROM Reviews rv
           JOIN Users u ON rv.user_id = u.user_id
           JOIN Restaurants r ON rv.restaurant_id = r.restaurant_id
           ORDER BY rv.created_at DESC""",
        fetch_all=True
    )
    return jsonify(reviews), 200


@reviews_bp.route('/restaurant/<int:restaurant_id>', methods=['GET'])
def get_restaurant_reviews(restaurant_id):
    """Fetch reviews for a specific restaurant."""
    restaurant = execute_query(
        "SELECT restaurant_id FROM Restaurants WHERE restaurant_id = %s",
        (restaurant_id,), fetch_one=True
    )
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    reviews = execute_query(
        """SELECT rv.*, u.name AS user_name
           FROM Reviews rv
           JOIN Users u ON rv.user_id = u.user_id
           WHERE rv.restaurant_id = %s
           ORDER BY rv.created_at DESC""",
        (restaurant_id,), fetch_all=True
    )
    return jsonify(reviews), 200


@reviews_bp.route('', methods=['POST'])
def create_review():
    """
    Add a review for a restaurant.
    One review per user per restaurant (enforced by UNIQUE constraint).
    """
    data = request.get_json()

    errors = []
    if not data.get('user_id'):
        errors.append('User ID is required')
    if not data.get('restaurant_id'):
        errors.append('Restaurant ID is required')
    if not data.get('rating'):
        errors.append('Rating is required')
    else:
        rating = int(data['rating'])
        if rating < 1 or rating > 5:
            errors.append('Rating must be between 1 and 5')
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    # Verify user exists
    user = execute_query(
        "SELECT user_id FROM Users WHERE user_id = %s",
        (data['user_id'],), fetch_one=True
    )
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Verify restaurant exists
    restaurant = execute_query(
        "SELECT restaurant_id FROM Restaurants WHERE restaurant_id = %s",
        (data['restaurant_id'],), fetch_one=True
    )
    if not restaurant:
        return jsonify({'error': 'Restaurant not found'}), 404

    try:
        review_id = execute_query(
            "INSERT INTO Reviews (user_id, restaurant_id, rating, comment) VALUES (%s, %s, %s, %s)",
            (data['user_id'], data['restaurant_id'], int(data['rating']),
             data.get('comment', '').strip())
        )

        review = execute_query(
            """SELECT rv.*, u.name AS user_name, r.name AS restaurant_name
               FROM Reviews rv
               JOIN Users u ON rv.user_id = u.user_id
               JOIN Restaurants r ON rv.restaurant_id = r.restaurant_id
               WHERE rv.review_id = %s""",
            (review_id,), fetch_one=True
        )
        return jsonify(review), 201

    except mysql.connector.IntegrityError as e:
        if 'Duplicate' in str(e) or 'uq_user_restaurant' in str(e):
            return jsonify({'error': 'You have already reviewed this restaurant'}), 409
        return jsonify({'error': str(e)}), 400


@reviews_bp.route('/<int:review_id>', methods=['DELETE'])
def delete_review(review_id):
    """Delete a review."""
    existing = execute_query(
        "SELECT * FROM Reviews WHERE review_id = %s", (review_id,), fetch_one=True
    )
    if not existing:
        return jsonify({'error': 'Review not found'}), 404

    execute_query("DELETE FROM Reviews WHERE review_id = %s", (review_id,))
    return jsonify({'message': 'Review deleted successfully'}), 200
