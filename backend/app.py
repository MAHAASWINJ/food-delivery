"""
Online Food Delivery Management System - Flask Backend
"""

import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from routes.users import users_bp
from routes.restaurants import restaurants_bp
from routes.menu_items import menu_items_bp
from routes.orders import orders_bp
from routes.reviews import reviews_bp
from config import FLASK_HOST, FLASK_PORT, FLASK_DEBUG

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIST = os.path.join(BASE_DIR, '../frontend/dist')

app = Flask(
    __name__,
    static_folder=FRONTEND_DIST,
    static_url_path='',
)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Register Blueprints
app.register_blueprint(users_bp,       url_prefix='/api/users')
app.register_blueprint(restaurants_bp, url_prefix='/api/restaurants')
app.register_blueprint(menu_items_bp,  url_prefix='/api/menu-items')
app.register_blueprint(orders_bp,      url_prefix='/api/orders')
app.register_blueprint(reviews_bp,     url_prefix='/api/reviews')


@app.route('/api')
def api_index():
    return jsonify({
        'message': 'Online Food Delivery Management System API',
        'version': '1.0.0',
        'endpoints': {
            'users':       '/api/users',
            'restaurants': '/api/restaurants',
            'menu_items':  '/api/menu-items',
            'orders':      '/api/orders',
            'reviews':     '/api/reviews',
        }
    })


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if path != '' and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')


@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(e):
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    app.run(host=FLASK_HOST, port=FLASK_PORT, debug=FLASK_DEBUG)
