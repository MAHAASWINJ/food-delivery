-- ============================================================
-- Sample Data for Online Food Delivery Management System
-- (Chennai Locations)
-- ============================================================
USE food_delivery;

-- ============================================================
-- Users
-- ============================================================
INSERT INTO Users (name, email, phone, address) VALUES
('Rahul Sharma',   'rahul@example.com',   '9876543210', '12 Anna Nagar, Chennai'),
('Priya Patel',    'priya@example.com',   '9876543211', '45 T. Nagar, Chennai'),
('Amit Kumar',     'amit@example.com',    '9876543212', '78 Adyar, Chennai'),
('Sneha Reddy',    'sneha@example.com',   '9876543213', '23 Velachery, Chennai'),
('Vikram Singh',   'vikram@example.com',  '9876543214', '56 Mylapore, Chennai');

-- ============================================================
-- Restaurants
-- ============================================================
INSERT INTO Restaurants (name, location, cuisine, rating, image_url) VALUES
('Spice Garden',       'Anna Nagar, Chennai',       'Indian',        4.5, 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400'),
('Pizza Paradise',     'T. Nagar, Chennai',         'Italian',       4.2, 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400'),
('Dragon Wok',         'Nungambakkam, Chennai',     'Chinese',       4.0, 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400'),
('Burger Barn',        'Velachery, Chennai',         'American',      4.3, 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=400'),
('Sushi Station',      'Adyar, Chennai',             'Japanese',      4.7, 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=400'),
('Taco Town',          'Mylapore, Chennai',           'Mexican',       3.9, 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400');

-- ============================================================
-- Menu Items
-- ============================================================
-- Spice Garden (restaurant_id = 1)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(1, 'Butter Chicken',      'Creamy tomato-based chicken curry',            299.00, 'Main Course'),
(1, 'Paneer Tikka',        'Grilled cottage cheese with spices',           249.00, 'Starters'),
(1, 'Garlic Naan',         'Freshly baked garlic flatbread',                49.00, 'Breads'),
(1, 'Dal Makhani',         'Slow-cooked black lentils in butter',          199.00, 'Main Course'),
(1, 'Gulab Jamun',         'Deep-fried milk dumplings in syrup',            99.00, 'Desserts'),
(1, 'Mango Lassi',         'Chilled yogurt drink with mango',               79.00, 'Beverages');

-- Pizza Paradise (restaurant_id = 2)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(2, 'Margherita Pizza',    'Classic pizza with mozzarella and basil',       349.00, 'Pizza'),
(2, 'Pepperoni Pizza',     'Loaded with spicy pepperoni slices',            449.00, 'Pizza'),
(2, 'Garlic Bread',        'Crunchy garlic bread with herbs',               149.00, 'Sides'),
(2, 'Pasta Alfredo',       'Creamy white sauce pasta',                      299.00, 'Pasta'),
(2, 'Tiramisu',            'Italian coffee-flavored dessert',               199.00, 'Desserts'),
(2, 'Iced Tea',            'Refreshing lemon iced tea',                      99.00, 'Beverages');

-- Dragon Wok (restaurant_id = 3)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(3, 'Kung Pao Chicken',    'Spicy stir-fried chicken with peanuts',        329.00, 'Main Course'),
(3, 'Veg Manchurian',      'Fried vegetable balls in tangy sauce',         249.00, 'Starters'),
(3, 'Fried Rice',          'Wok-tossed rice with vegetables',              199.00, 'Rice'),
(3, 'Spring Rolls',        'Crispy rolls with vegetable filling',          179.00, 'Starters'),
(3, 'Hot & Sour Soup',     'Spicy soup with tofu and mushrooms',           149.00, 'Soups'),
(3, 'Fortune Cookie',      'Classic Chinese fortune cookie',                 49.00, 'Desserts');

-- Burger Barn (restaurant_id = 4)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(4, 'Classic Burger',      'Juicy beef patty with fresh veggies',          249.00, 'Burgers'),
(4, 'Cheese Burger',       'Double cheese with caramelized onions',        299.00, 'Burgers'),
(4, 'Chicken Wings',       'Crispy fried wings with BBQ sauce',            349.00, 'Sides'),
(4, 'French Fries',        'Golden crispy fries with seasoning',           129.00, 'Sides'),
(4, 'Milkshake',           'Thick chocolate milkshake',                    149.00, 'Beverages'),
(4, 'Onion Rings',         'Crunchy battered onion rings',                 129.00, 'Sides');

-- Sushi Station (restaurant_id = 5)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(5, 'California Roll',     'Crab, avocado, and cucumber roll',             399.00, 'Sushi'),
(5, 'Salmon Nigiri',       'Fresh salmon on pressed rice',                 449.00, 'Sushi'),
(5, 'Miso Soup',           'Traditional Japanese miso soup',               149.00, 'Soups'),
(5, 'Tempura',             'Lightly battered fried shrimp',                349.00, 'Starters'),
(5, 'Edamame',             'Steamed soybeans with sea salt',               129.00, 'Starters'),
(5, 'Matcha Ice Cream',    'Green tea flavored ice cream',                 179.00, 'Desserts');

-- Taco Town (restaurant_id = 6)
INSERT INTO Menu_Items (restaurant_id, name, description, price, category) VALUES
(6, 'Chicken Tacos',       'Soft tortillas with grilled chicken',          279.00, 'Tacos'),
(6, 'Beef Burrito',        'Flour tortilla stuffed with beef',             329.00, 'Burritos'),
(6, 'Nachos Supreme',      'Loaded nachos with cheese and salsa',          249.00, 'Sides'),
(6, 'Quesadilla',          'Grilled tortilla with cheese filling',         229.00, 'Sides'),
(6, 'Churros',             'Fried dough with chocolate sauce',             149.00, 'Desserts'),
(6, 'Horchata',            'Sweet cinnamon rice drink',                    109.00, 'Beverages');

-- ============================================================
-- Sample Orders
-- ============================================================
INSERT INTO Orders (user_id, restaurant_id, total_amount, status) VALUES
(1, 1, 597.00, 'Delivered'),
(2, 2, 797.00, 'Delivered'),
(3, 4, 677.00, 'Preparing'),
(1, 3, 528.00, 'Pending');

-- ============================================================
-- Order Items
-- ============================================================
-- Order 1: Rahul ordered from Spice Garden
INSERT INTO Order_Items (order_id, item_id, quantity, unit_price) VALUES
(1, 1, 1, 299.00),   -- Butter Chicken
(1, 2, 1, 249.00),   -- Paneer Tikka
(1, 3, 1, 49.00);    -- Garlic Naan

-- Order 2: Priya ordered from Pizza Paradise
INSERT INTO Order_Items (order_id, item_id, quantity, unit_price) VALUES
(2, 7, 1, 349.00),   -- Margherita Pizza
(2, 8, 1, 449.00);   -- Pepperoni Pizza

-- Order 3: Amit ordered from Burger Barn
INSERT INTO Order_Items (order_id, item_id, quantity, unit_price) VALUES
(3, 25, 1, 249.00),  -- Classic Burger
(3, 26, 1, 299.00),  -- Cheese Burger
(3, 28, 1, 129.00);  -- French Fries

-- Order 4: Rahul ordered from Dragon Wok
INSERT INTO Order_Items (order_id, item_id, quantity, unit_price) VALUES
(4, 13, 1, 329.00),  -- Kung Pao Chicken
(4, 15, 1, 199.00);  -- Fried Rice

-- ============================================================
-- Sample Reviews
-- ============================================================
INSERT INTO Reviews (user_id, restaurant_id, rating, comment) VALUES
(1, 1, 5, 'Amazing butter chicken! Best in Chennai.'),
(2, 2, 4, 'Great pizzas, fast delivery. Will order again!'),
(3, 4, 4, 'Burgers are juicy and well-made. Loved the fries.'),
(4, 5, 5, 'Sushi was incredibly fresh. Highly recommended!'),
(5, 6, 3, 'Decent tacos, but the salsa could be spicier.'),
(1, 3, 4, 'Good Chinese food. Spring rolls were crispy!');
