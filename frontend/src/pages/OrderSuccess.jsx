import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { HiCheckCircle, HiHome, HiClock } from 'react-icons/hi';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/orders/${orderId}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Failed to fetch order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text">Order not found</h2>
          <Link to="/" className="text-primary font-semibold mt-4 inline-block hover:underline">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="max-w-md w-full text-center animate-fade-in-up">
        {/* Success Icon */}
        <div className="w-24 h-24 mx-auto mb-6 relative">
          <div className="absolute inset-0 bg-success/20 rounded-full animate-ping"></div>
          <div className="relative w-24 h-24 bg-success rounded-full flex items-center justify-center animate-bounce-in">
            <HiCheckCircle className="w-14 h-14 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-text">Order Placed! 🎉</h1>
        <p className="text-text-muted mt-2">Your order has been submitted successfully</p>

        {/* Order Details Card */}
        <div className="bg-surface rounded-2xl p-6 mt-8 border border-gray-100 shadow-lg text-left">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
            <div>
              <p className="text-xs text-text-muted">Order ID</p>
              <p className="text-lg font-bold text-text">#{order.order_id}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-full text-xs font-semibold">
              <HiClock className="w-3.5 h-3.5" />
              {order.status}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Restaurant</span>
              <span className="font-semibold text-text">{order.restaurant_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-muted">Delivery to</span>
              <span className="font-semibold text-text">{order.user_name}</span>
            </div>
          </div>

          {/* Items */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Items</p>
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm py-1">
                <span className="text-text-muted">{item.quantity}× {item.item_name}</span>
                <span className="font-medium text-text">₹{(parseFloat(item.unit_price) * item.quantity).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
            <span className="font-bold text-text">Total Paid</span>
            <span className="font-bold text-xl text-primary">₹{parseFloat(order.total_amount).toFixed(0)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <Link
            to="/orders"
            className="flex-1 bg-white border border-gray-200 text-text py-3 rounded-xl font-semibold text-sm
                       hover:border-primary/30 hover:text-primary transition-all"
          >
            View Orders
          </Link>
          <Link
            to="/"
            className="flex-1 bg-primary text-white py-3 rounded-xl font-semibold text-sm
                       hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
          >
            <HiHome className="w-4 h-4" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
