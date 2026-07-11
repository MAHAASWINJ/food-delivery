import { HiPlus, HiMinus } from 'react-icons/hi';
import { useCart } from '../context/CartContext';

export default function MenuItemCard({ item, restaurant }) {
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();

  const cartItem = cartItems.find((ci) => ci.item_id === item.item_id);
  const quantity = cartItem?.quantity || 0;

  return (
    <div className="group bg-surface rounded-2xl p-4 border border-gray-100 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
      <div className="flex gap-4">
        {/* Item Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="font-semibold text-text text-sm sm:text-base truncate">{item.name}</h4>
              {item.description && (
                <p className="text-xs text-text-muted mt-1 line-clamp-2">{item.description}</p>
              )}
              <span className="inline-block mt-2 text-xs font-medium text-primary/70 bg-primary/5 px-2 py-0.5 rounded-full">
                {item.category}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-text">
              ₹{parseFloat(item.price).toFixed(0)}
            </span>

            {/* Add/Quantity Control */}
            {quantity === 0 ? (
              <button
                onClick={() => addToCart(item, restaurant)}
                className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl text-sm font-semibold
                           hover:bg-primary-dark active:scale-95 transition-all duration-200 shadow-md shadow-primary/20
                           hover:shadow-lg hover:shadow-primary/30"
              >
                <HiPlus className="w-4 h-4" />
                ADD
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-primary/10 rounded-xl p-1 animate-bounce-in">
                <button
                  onClick={() => updateQuantity(item.item_id, quantity - 1)}
                  className="w-8 h-8 rounded-lg bg-white text-primary flex items-center justify-center
                             hover:bg-primary hover:text-white transition-all duration-200 shadow-sm"
                >
                  <HiMinus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center font-bold text-primary text-sm">{quantity}</span>
                <button
                  onClick={() => addToCart(item, restaurant)}
                  className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center
                             hover:bg-primary-dark transition-all duration-200 shadow-sm"
                >
                  <HiPlus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
