-- ============================================================
-- Online Food Delivery Management System
-- Database Schema (Normalized to 3NF)
-- ============================================================

CREATE DATABASE IF NOT EXISTS food_delivery;
USE food_delivery;

-- ============================================================
-- 1. Users Table
-- ============================================================
CREATE TABLE IF NOT EXISTS Users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    phone         VARCHAR(15),
    address       TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. Restaurants Table
-- ============================================================
CREATE TABLE IF NOT EXISTS Restaurants (
    restaurant_id INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    location      VARCHAR(255) NOT NULL,
    cuisine       VARCHAR(100) DEFAULT 'General',
    rating        DECIMAL(2,1) DEFAULT 0.0,
    image_url     VARCHAR(500),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 3. Menu_Items Table
--    FK: restaurant_id → Restaurants (CASCADE on delete)
-- ============================================================
CREATE TABLE IF NOT EXISTS Menu_Items (
    item_id        INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id  INT NOT NULL,
    name           VARCHAR(150) NOT NULL,
    description    TEXT,
    price          DECIMAL(10,2) NOT NULL,
    category       VARCHAR(50) DEFAULT 'Main Course',
    image_url      VARCHAR(500),
    is_available   BOOLEAN DEFAULT TRUE,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_price_positive CHECK (price > 0),
    CONSTRAINT fk_menu_restaurant
        FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 4. Orders Table
--    FK: user_id → Users (RESTRICT on delete – can't delete user with orders)
--    FK: restaurant_id → Restaurants (RESTRICT on delete)
-- ============================================================
CREATE TABLE IF NOT EXISTS Orders (
    order_id       INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL,
    restaurant_id  INT NOT NULL,
    total_amount   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status         ENUM('Pending','Confirmed','Preparing','Out for Delivery','Delivered','Cancelled')
                   DEFAULT 'Pending',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_total_nonneg CHECK (total_amount >= 0),
    CONSTRAINT fk_order_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_order_restaurant
        FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 5. Order_Items Table (Junction / Bridge table)
--    FK: order_id  → Orders    (CASCADE – delete items when order deleted)
--    FK: item_id   → Menu_Items (RESTRICT – can't delete menu item in an order)
-- ============================================================
CREATE TABLE IF NOT EXISTS Order_Items (
    order_item_id  INT AUTO_INCREMENT PRIMARY KEY,
    order_id       INT NOT NULL,
    item_id        INT NOT NULL,
    quantity       INT NOT NULL DEFAULT 1,
    unit_price     DECIMAL(10,2) NOT NULL,

    CONSTRAINT chk_quantity_positive CHECK (quantity > 0),
    CONSTRAINT fk_oi_order
        FOREIGN KEY (order_id) REFERENCES Orders(order_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_oi_item
        FOREIGN KEY (item_id) REFERENCES Menu_Items(item_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 6. Reviews Table
--    FK: user_id       → Users       (CASCADE)
--    FK: restaurant_id → Restaurants  (CASCADE)
--    UNIQUE constraint: one review per user per restaurant
-- ============================================================
CREATE TABLE IF NOT EXISTS Reviews (
    review_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL,
    restaurant_id  INT NOT NULL,
    rating         INT NOT NULL,
    comment        TEXT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_rating_range CHECK (rating >= 1 AND rating <= 5),
    CONSTRAINT uq_user_restaurant UNIQUE (user_id, restaurant_id),
    CONSTRAINT fk_review_user
        FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_review_restaurant
        FOREIGN KEY (restaurant_id) REFERENCES Restaurants(restaurant_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Indexes for performance
-- ============================================================
CREATE INDEX idx_menu_restaurant ON Menu_Items(restaurant_id);
CREATE INDEX idx_orders_user     ON Orders(user_id);
CREATE INDEX idx_orders_restaurant ON Orders(restaurant_id);
CREATE INDEX idx_order_items_order ON Order_Items(order_id);
CREATE INDEX idx_reviews_restaurant ON Reviews(restaurant_id);
