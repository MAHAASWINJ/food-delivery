import { useState, useEffect } from 'react';
import API from '../api/axios';
import RestaurantCard from '../components/RestaurantCard';
import { HiSearch, HiSparkles } from 'react-icons/hi';

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await API.get('/restaurants');
      setRestaurants(res.data);
    } catch (err) {
      console.error('Failed to fetch restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.cuisine && r.cuisine.toLowerCase().includes(search.toLowerCase())) ||
      r.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-secondary-light to-secondary">
        {/* Decorative elements */}
        <div className="absolute top-10 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-primary-light text-sm font-semibold px-4 py-2 rounded-full mb-6 border border-white/10">
              <HiSparkles className="w-4 h-4" />
              Fast & Fresh Delivery
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
              Delicious food,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                delivered fast
              </span>
            </h1>
            <p className="mt-5 text-lg text-gray-400 max-w-2xl mx-auto">
              Discover the best restaurants and cuisines in your city. Order from a curated selection
              of top-rated places with just a few clicks.
            </p>

            {/* Search Bar */}
            <div className="mt-8 max-w-xl mx-auto">
              <div className="relative group">
                <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Search restaurants, cuisines, or locations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 backdrop-blur-md text-white placeholder-gray-400
                             border border-white/20 focus:border-primary focus:ring-2 focus:ring-primary/30 outline-none
                             transition-all duration-300 text-sm"
                  id="search-restaurants"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Restaurants Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-text">
              {search ? 'Search Results' : 'Popular Restaurants'}
            </h2>
            <p className="text-sm text-text-muted mt-1">
              {filtered.length} restaurant{filtered.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <div className="h-48 animate-shimmer rounded-t-2xl"></div>
                <div className="p-4 space-y-3 bg-white">
                  <div className="h-5 w-3/4 animate-shimmer rounded"></div>
                  <div className="h-4 w-1/2 animate-shimmer rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-text">No restaurants found</h3>
            <p className="text-text-muted mt-2">Try a different search term</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {filtered.map((restaurant) => (
              <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
