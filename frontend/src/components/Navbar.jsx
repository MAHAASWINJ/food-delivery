import { Link, useLocation } from 'react-router-dom';
import { HiShoppingCart, HiUser, HiHome, HiClock, HiUserAdd, HiX } from 'react-icons/hi';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { cartCount } = useCart();
  const { currentUser, users, selectUser, fetchUsers } = useUser();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const isActive = (path) => location.pathname === path;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errors.email = 'Enter a valid email';
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\s/g, '')))
      errors.phone = 'Enter a valid 10-digit number';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await API.post('/users', formData);
      toast.success(`Welcome, ${res.data.name}! 🎉`);
      await fetchUsers();
      selectUser(res.data);
      setShowAddUser(false);
      setShowUserMenu(false);
      setFormData({ name: '', email: '', phone: '', address: '' });
      setFormErrors({});
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create user';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <nav className="glass-dark sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:shadow-primary/40 transition-all duration-300 group-hover:scale-110">
                <span className="text-white text-xl font-black">🍕</span>
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Food<span className="text-primary">Dash</span>
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="flex items-center gap-1">
              <Link
                to="/"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300
                  ${isActive('/') ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
              >
                <HiHome className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>

              <Link
                to="/orders"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300
                  ${isActive('/orders') ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
              >
                <HiClock className="w-4 h-4" />
                <span className="hidden sm:inline">Orders</span>
              </Link>

              <Link
                to="/cart"
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300
                  ${isActive('/cart') ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-gray-300 hover:text-white hover:bg-white/10'}`}
              >
                <HiShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce-in">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Selector */}
              <div className="relative ml-2">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 border border-white/10"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <HiUser className="w-4 h-4 text-white" />
                  </div>
                  <span className="hidden md:inline max-w-[100px] truncate">
                    {currentUser?.name || 'Select User'}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl shadow-2xl glass border border-white/20 overflow-hidden animate-fade-in-up z-50">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Switch User</p>
                      <button
                        onClick={() => {
                          setShowAddUser(true);
                          setShowUserMenu(false);
                        }}
                        className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
                      >
                        <HiUserAdd className="w-3.5 h-3.5" />
                        New User
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {users.map((user) => (
                        <button
                          key={user.user_id}
                          onClick={() => {
                            selectUser(user);
                            setShowUserMenu(false);
                          }}
                          className={`w-full text-left px-4 py-3 text-sm transition-all duration-200 flex items-center gap-3
                            ${currentUser?.user_id === user.user_id
                              ? 'bg-primary/10 text-primary font-semibold'
                              : 'text-text hover:bg-surface-hover'}`}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-primary">
                              {user.name.charAt(0)}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{user.name}</p>
                            <p className="text-xs text-text-muted truncate">{user.email}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAddUser(false)}
          />

          {/* Modal */}
          <div className="relative bg-surface rounded-2xl shadow-2xl w-full max-w-md animate-bounce-in overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <HiUserAdd className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Create Account</h2>
                    <p className="text-xs text-white/70">Join FoodDash to start ordering</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddUser(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <HiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Rahul Sharma"
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200
                    ${formErrors.name
                      ? 'border-danger focus:ring-2 focus:ring-danger/20'
                      : 'border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20'}`}
                  id="add-user-name"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-danger font-medium">{formErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. rahul@example.com"
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200
                    ${formErrors.email
                      ? 'border-danger focus:ring-2 focus:ring-danger/20'
                      : 'border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20'}`}
                  id="add-user-email"
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs text-danger font-medium">{formErrors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. 9876543210"
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200
                    ${formErrors.phone
                      ? 'border-danger focus:ring-2 focus:ring-danger/20'
                      : 'border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20'}`}
                  id="add-user-phone"
                />
                {formErrors.phone && (
                  <p className="mt-1 text-xs text-danger font-medium">{formErrors.phone}</p>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-semibold text-text mb-1.5">
                  Delivery Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g. 42 Anna Nagar, Chennai"
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none transition-all duration-200
                             focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                  id="add-user-address"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddUser(false);
                    setFormData({ name: '', email: '', phone: '', address: '' });
                    setFormErrors({});
                  }}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-text-muted
                             hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-bold
                             hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50
                             disabled:cursor-not-allowed transition-all duration-300"
                  id="add-user-submit"
                >
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Creating...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
