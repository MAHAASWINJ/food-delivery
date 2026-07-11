import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartRestaurant, setCartRestaurant] = useState(null);

  const addToCart = useCallback((item, restaurant) => {
    setCartItems((prev) => {
      // If cart has items from a different restaurant, clear it first
      if (cartRestaurant && cartRestaurant.restaurant_id !== restaurant.restaurant_id) {
        setCartRestaurant(restaurant);
        return [{ ...item, quantity: 1 }];
      }

      const existing = prev.find((ci) => ci.item_id === item.item_id);
      if (existing) {
        return prev.map((ci) =>
          ci.item_id === item.item_id
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci
        );
      }
      if (!cartRestaurant) setCartRestaurant(restaurant);
      return [...prev, { ...item, quantity: 1 }];
    });
  }, [cartRestaurant]);

  const removeFromCart = useCallback((itemId) => {
    setCartItems((prev) => {
      const updated = prev.filter((ci) => ci.item_id !== itemId);
      if (updated.length === 0) setCartRestaurant(null);
      return updated;
    });
  }, []);

  const updateQuantity = useCallback((itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((ci) =>
        ci.item_id === itemId ? { ...ci, quantity } : ci
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setCartRestaurant(null);
  }, []);

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartRestaurant,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
