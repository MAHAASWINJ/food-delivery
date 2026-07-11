import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiTrash, HiPlus, HiMinus, HiArrowLeft, HiShoppingCart } from 'react-icons/hi';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Cart() {
  const {
    cartItems,
    cartRestaurant,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();
  const { currentUser } = useUser();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const deliveryFee = cartTotal > 500 ? 0 : 40;
  const grandTotal = cartTotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!currentUser) {
      toast.error('Please select a user from the menu');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setPlacing(true);
    try {
      const orderData = {
        user_id: currentUser.user_id,
        restaurant_id: cartRestaurant.restaurant_id,
        items: cartItems.map((item) => ({
          item_id: item.item_id,
          quantity: item.quantity,
        })),
      };

      const res = await API.post('/orders', orderData);
      toast.success('Order placed successfully! 🎉');
      clearCart();
      navigate(`/order-success/${res.data.order_id}`);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to place order';
      const details = err.response?.data?.details;
      if (details && Array.isArray(details)) {
        details.forEach((d) => toast.error(d));
      } else {
        toast.error(msg);
      }
    } finally {
      setPlacing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <HiShoppingCart className="w-12 h-12 text-primary/40" />
          </div>
          <h2 className="text-2xl font-bold text-text">Your cart is empty</h2>
          <p className="text-text-muted mt-2">Add items from a restaurant to get started</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-6 bg-primary text-white px-6 py-3 rounded-xl font-semibold
                       hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
          >
            <HiArrowLeft className="w-4 h-4" />
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 animate-fade-in-up">
          <Link
            to={`/restaurant/${cartRestaurant?.restaurant_id}`}
            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:bg-primary/10 hover:border-primary/30 transition-all"
          >
            <HiArrowLeft className="w-5 h-5 text-text" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-text">Your Cart</h1>
            <p className="text-sm text-text-muted">
              from <span className="font-semibold text-primary">{cartRestaurant?.name}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 stagger-children">
            {cartItems.map((item) => (
              <div
                key={item.item_id}
                className="bg-surface rounded-2xl p-4 border border-gray-100 flex items-center gap-4 hover:border-primary/20 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-text text-sm truncate">{item.name}</h3>
                  <p className="text-sm text-text-muted mt-0.5">₹{parseFloat(item.price).toFixed(0)} each</p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.item_id, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center
                               hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all"
                  >
                    <HiMinus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.item_id, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center
                               hover:bg-primary-dark transition-all"
                  >
                    <HiPlus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right w-20">
                  <p className="font-bold text-sm text-text">
                    ₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
                  </p>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeFromCart(item.item_id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-300
                             hover:text-danger hover:bg-danger/10 transition-all"
                >
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>
            ))}

            <button
              onClick={clearCart}
              className="text-sm text-danger font-semibold hover:text-red-700 transition-colors mt-2"
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <div className="animate-slide-in-right">
            <div className="bg-surface rounded-2xl p-6 border border-gray-100 shadow-lg sticky top-24">
              <h3 className="text-lg font-bold text-text mb-4">Order Summary</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-text-muted">
                  <span>Subtotal ({cartCount} items)</span>
                  <span className="font-semibold text-text">₹{cartTotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-text-muted">
                  <span>Delivery Fee</span>
                  <span className={`font-semibold ${deliveryFee === 0 ? 'text-success' : 'text-text'}`}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-xs text-text-light">Free delivery on orders above ₹500</p>
                )}
                <div className="border-t border-gray-100 pt-3 flex justify-between">
                  <span className="font-bold text-text">Total</span>
                  <span className="font-bold text-lg text-primary">₹{grandTotal.toFixed(0)}</span>
                </div>
              </div>

              {/* User Info */}
              {currentUser && (
                <div className="mt-4 p-3 rounded-xl bg-primary/5 border border-primary/10">
                  <p className="text-xs font-semibold text-text-muted mb-1">Delivering to</p>
                  <p className="text-sm font-semibold text-text">{currentUser.name}</p>
                  <p className="text-xs text-text-muted">{currentUser.address || 'No address set'}</p>
                </div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={placing || !currentUser}
                className="w-full mt-6 bg-gradient-to-r from-primary to-primary-dark text-white py-3.5 rounded-xl
                           font-bold text-sm hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98]
                           disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                id="place-order-btn"
              >
                {placing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Placing Order...
                  </span>
                ) : (
                  `Place Order — ₹${grandTotal.toFixed(0)}`
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
