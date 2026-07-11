import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useUser } from '../context/UserContext';
import { HiClock, HiLocationMarker, HiCheckCircle, HiXCircle, HiTruck } from 'react-icons/hi';

const statusConfig = {
  Pending: { color: 'bg-yellow-100 text-yellow-700', icon: HiClock },
  Confirmed: { color: 'bg-blue-100 text-blue-700', icon: HiCheckCircle },
  Preparing: { color: 'bg-purple-100 text-purple-700', icon: HiClock },
  'Out for Delivery': { color: 'bg-indigo-100 text-indigo-700', icon: HiTruck },
  Delivered: { color: 'bg-green-100 text-green-700', icon: HiCheckCircle },
  Cancelled: { color: 'bg-red-100 text-red-700', icon: HiXCircle },
};

export default function OrderHistory() {
  const { currentUser } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) fetchOrders();
  }, [currentUser]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/orders/user/${currentUser.user_id}`);
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="text-2xl font-bold text-text">Select a user</h2>
          <p className="text-text-muted mt-2">Choose a user from the top menu to view orders</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 animate-fade-in-up">
          <h1 className="text-2xl font-bold text-text">Order History</h1>
          <p className="text-sm text-text-muted mt-1">
            {currentUser.name}'s past orders
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-36 animate-shimmer rounded-2xl"></div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 animate-fade-in-up">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <HiClock className="w-12 h-12 text-primary/40" />
            </div>
            <h2 className="text-xl font-bold text-text">No orders yet</h2>
            <p className="text-text-muted mt-2">Place your first order to see it here</p>
            <Link
              to="/"
              className="inline-block mt-6 bg-primary text-white px-6 py-3 rounded-xl font-semibold
                         hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
            >
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="space-y-4 stagger-children">
            {orders.map((order) => {
              const StatusIcon = statusConfig[order.status]?.icon || HiClock;
              return (
                <div
                  key={order.order_id}
                  className="bg-surface rounded-2xl p-5 border border-gray-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-text">{order.restaurant_name}</h3>
                      <p className="text-xs text-text-muted mt-0.5">
                        Order #{order.order_id} • {formatDate(order.created_at)}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusConfig[order.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {order.status}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-1 mb-3">
                    {(order.items || []).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-text-muted">
                          {item.quantity}× {item.item_name}
                        </span>
                        <span className="text-text font-medium">
                          ₹{(parseFloat(item.unit_price) * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-text-muted">Total</span>
                    <span className="text-lg font-bold text-primary">
                      ₹{parseFloat(order.total_amount).toFixed(0)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
