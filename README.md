# Online Food Delivery Management System 🍕

A full-stack DBMS project built with **Flask** (Python), **MySQL**, and **React** (Tailwind CSS).

## 📁 Project Structure

```
food-delivery/
├── backend/
│   ├── app.py                  # Flask application entry point
│   ├── config.py               # Database & server configuration
│   ├── db.py                   # Database connection helper
│   ├── requirements.txt        # Python dependencies
│   ├── schema.sql              # Database schema (normalized to 3NF)
│   ├── seed.sql                # Sample data
│   └── routes/
│       ├── __init__.py
│       ├── users.py            # Users CRUD API
│       ├── restaurants.py      # Restaurants CRUD API
│       ├── menu_items.py       # Menu Items CRUD API
│       ├── orders.py           # Orders & order placement API
│       └── reviews.py          # Reviews API
├── frontend/
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Root component with routing
│   │   ├── index.css           # Tailwind CSS + custom styles
│   │   ├── api/
│   │   │   └── axios.js        # Axios API client
│   │   ├── context/
│   │   │   ├── UserContext.jsx  # User state management
│   │   │   └── CartContext.jsx  # Cart state management
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── RestaurantCard.jsx
│   │   │   ├── MenuItemCard.jsx
│   │   │   ├── StarRating.jsx
│   │   │   └── ReviewCard.jsx
│   │   └── pages/
│   │       ├── Home.jsx         # Restaurant listing
│   │       ├── Restaurant.jsx   # Menu & reviews
│   │       ├── Cart.jsx         # Cart & checkout
│   │       ├── OrderHistory.jsx # Past orders
│   │       └── OrderSuccess.jsx # Order confirmation
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── venv/                        # Python virtual environment
└── README.md
```

## 🛠️ Tech Stack

| Layer      | Technology               |
|------------|--------------------------|
| Backend    | Flask (Python)           |
| Database   | MySQL / MariaDB          |
| Frontend   | React + Tailwind CSS v4  |
| API Client | Axios                    |
| Connector  | mysql-connector-python   |

## 📐 Database Design (3NF)

### ER Diagram (Tables)

| Table       | Primary Key     | Foreign Keys                              |
|-------------|-----------------|-------------------------------------------|
| Users       | user_id         | —                                         |
| Restaurants | restaurant_id   | —                                         |
| Menu_Items  | item_id         | restaurant_id → Restaurants (CASCADE)     |
| Orders      | order_id        | user_id → Users (RESTRICT), restaurant_id → Restaurants (RESTRICT) |
| Order_Items | order_item_id   | order_id → Orders (CASCADE), item_id → Menu_Items (RESTRICT) |
| Reviews     | review_id       | user_id → Users (CASCADE), restaurant_id → Restaurants (CASCADE) |

### Constraints

- **Primary Keys**: All tables have auto-increment PKs
- **Foreign Keys**: Full referential integrity with appropriate CASCADE/RESTRICT
- **CHECK constraints**: price > 0, quantity > 0, rating 1–5
- **UNIQUE**: email (Users), (user_id, restaurant_id) in Reviews
- **ENUM**: Order status values enforced at DB level

## 🚀 Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL / MariaDB

### 1. Start MySQL Server

```bash
sudo systemctl start mariadb
# or
sudo systemctl start mysql
```

### 2. Create Database & Load Schema

```bash
mysql -u root < backend/schema.sql
mysql -u root < backend/seed.sql
```

### 3. Setup Backend

```bash
# Create virtual environment (if not exists)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt
```

Backend runs at: **http://localhost:5000**

### 4. Setup Frontend

```bash
cd frontend
npm install
```

For development with Vite:

```bash
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 5. Run integrated app from a single local server

Build the frontend and serve it from Flask:

```bash
cd frontend
npm run build
cd ../backend
python app.py
```

Then open: **http://localhost:5000**

## 🔗 API Endpoints

### Users
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| GET    | /api/users         | List all users     |
| GET    | /api/users/:id     | Get user by ID     |
| POST   | /api/users         | Create user        |
| PUT    | /api/users/:id     | Update user        |
| DELETE | /api/users/:id     | Delete user        |

### Restaurants
| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| GET    | /api/restaurants       | List with avg ratings    |
| GET    | /api/restaurants/:id   | Get with menu & reviews  |
| POST   | /api/restaurants       | Create restaurant        |
| PUT    | /api/restaurants/:id   | Update restaurant        |
| DELETE | /api/restaurants/:id   | Delete (cascades menu)   |

### Menu Items
| Method | Endpoint                        | Description         |
|--------|---------------------------------|---------------------|
| GET    | /api/menu-items?restaurant_id=  | List / filter       |
| GET    | /api/menu-items/:id             | Get single item     |
| POST   | /api/menu-items                 | Create item         |
| PUT    | /api/menu-items/:id             | Update item         |
| DELETE | /api/menu-items/:id             | Delete item         |

### Orders
| Method | Endpoint                    | Description          |
|--------|-----------------------------|----------------------|
| GET    | /api/orders                 | List all orders      |
| GET    | /api/orders/:id             | Get order + items    |
| GET    | /api/orders/user/:userId    | User order history   |
| POST   | /api/orders                 | Place an order       |
| PUT    | /api/orders/:id/status      | Update order status  |

### Reviews
| Method | Endpoint                            | Description       |
|--------|-------------------------------------|-------------------|
| GET    | /api/reviews                        | List all reviews  |
| GET    | /api/reviews/restaurant/:id         | Restaurant reviews|
| POST   | /api/reviews                        | Add review        |
| DELETE | /api/reviews/:id                    | Delete review     |

## 📦 Place Order Request Format

```json
{
  "user_id": 1,
  "restaurant_id": 1,
  "items": [
    { "item_id": 1, "quantity": 2 },
    { "item_id": 3, "quantity": 1 }
  ]
}
```

## ✨ Features

- 🏠 **Home page** with restaurant listing and search
- 🍽️ **Restaurant page** with categorized menu
- 🛒 **Cart system** with quantity management
- 📦 **Order placement** with full validation
- 📜 **Order history** with status tracking
- ⭐ **Review system** with star ratings
- 🎨 **Modern UI** with glassmorphism and animations
- ✅ **Validation** at both frontend and backend
- 🛡️ **Referential integrity** enforced at DB level

## 📝 License

This project is for educational purposes (DBMS course project).
