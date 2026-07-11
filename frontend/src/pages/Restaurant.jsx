import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import MenuItemCard from '../components/MenuItemCard';
import ReviewCard from '../components/ReviewCard';
import StarRating from '../components/StarRating';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { HiArrowLeft, HiStar, HiLocationMarker, HiShoppingCart, HiChat } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Restaurant() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const { cartCount, cartTotal, cartRestaurant } = useCart();
  const { currentUser } = useUser();

  useEffect(() => {
    fetchRestaurant();
  }, [id]);

  const fetchRestaurant = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/restaurants/${id}`);
      setRestaurant(res.data);
    } catch (err) {
      console.error('Failed to fetch restaurant:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please select a user first');
      return;
    }
    if (reviewRating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmittingReview(true);
    try {
      await API.post('/reviews', {
        user_id: currentUser.user_id,
        restaurant_id: parseInt(id),
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Review submitted!');
      setShowReviewForm(false);
      setReviewRating(0);
      setReviewComment('');
      fetchRestaurant();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to submit review';
      toast.error(msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-64 animate-shimmer rounded-2xl mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 animate-shimmer rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-2xl font-bold text-text">Restaurant not found</h2>
        <Link to="/" className="text-primary font-semibold mt-4 inline-block hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const menu = restaurant.menu || [];
  const reviews = restaurant.reviews || [];
  const categories = ['All', ...new Set(menu.map((item) => item.category))];
  const filteredMenu =
    activeCategory === 'All'
      ? menu
      : menu.filter((item) => item.category === activeCategory);

  const isCartFromHere = cartRestaurant?.restaurant_id === restaurant.restaurant_id;

  return (
    <div className="min-h-screen pb-28">
      {/* Restaurant Header */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        <img
          src={restaurant.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Back Button */}
        <Link
          to="/"
          className="absolute top-4 left-4 flex items-center gap-2 bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/30 transition-all"
        >
          <HiArrowLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Restaurant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 animate-fade-in-up">
          <div className="max-w-7xl mx-auto">
            <span className="inline-block bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full mb-3">
              {restaurant.cuisine}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white">{restaurant.name}</h1>
            <div className="flex items-center gap-4 mt-2 text-gray-200 text-sm">
              <div className="flex items-center gap-1">
                <HiLocationMarker className="w-4 h-4" />
                {restaurant.location}
              </div>
              <div className="flex items-center gap-1">
                <HiStar className="w-4 h-4 text-star" />
                <span className="font-semibold">{Number(restaurant.avg_rating).toFixed(1)}</span>
                <span className="text-gray-400">({restaurant.review_count} reviews)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300
                ${activeCategory === cat
                  ? 'bg-primary text-white shadow-md shadow-primary/30'
                  : 'bg-white text-text-muted hover:bg-primary/10 hover:text-primary border border-gray-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
          {filteredMenu.map((item) => (
            <MenuItemCard key={item.item_id} item={item} restaurant={restaurant} />
          ))}
        </div>

        {filteredMenu.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted">No items in this category</p>
          </div>
        )}

        {/* Reviews Section */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-text flex items-center gap-2">
              <HiChat className="w-5 h-5 text-primary" />
              Reviews ({reviews.length})
            </h2>
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
            >
              {showReviewForm ? 'Cancel' : '+ Write a Review'}
            </button>
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <form
              onSubmit={handleSubmitReview}
              className="bg-surface rounded-2xl p-5 border border-primary/20 shadow-lg shadow-primary/5 mb-6 animate-fade-in-up"
            >
              <div className="mb-4">
                <label className="block text-sm font-semibold text-text mb-2">Your Rating</label>
                <StarRating rating={reviewRating} size="lg" interactive onRate={setReviewRating} />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-text mb-2">Comment (optional)</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience..."
                  rows={3}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                  id="review-comment"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview || reviewRating === 0}
                className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold
                           hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed
                           transition-all duration-200 shadow-md shadow-primary/20"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="text-center py-10 bg-surface rounded-2xl border border-gray-100">
              <p className="text-text-muted">No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            <div className="space-y-3 stagger-children">
              {reviews.map((review) => (
                <ReviewCard key={review.review_id} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {cartCount > 0 && isCartFromHere && (
        <div className="fixed bottom-0 left-0 right-0 p-4 z-40 animate-fade-in-up">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/cart"
              className="flex items-center justify-between bg-primary text-white px-6 py-4 rounded-2xl
                         shadow-2xl shadow-primary/40 hover:bg-primary-dark transition-all duration-300
                         hover:shadow-3xl hover:shadow-primary/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <HiShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">
                    {cartCount} item{cartCount !== 1 ? 's' : ''} in cart
                  </p>
                  <p className="text-xs text-white/70">from {restaurant.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">₹{cartTotal.toFixed(0)}</p>
                <p className="text-xs text-white/70">View Cart →</p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
