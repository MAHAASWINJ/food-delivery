import { Link } from 'react-router-dom';
import { HiStar, HiLocationMarker } from 'react-icons/hi';

export default function RestaurantCard({ restaurant }) {
  const rating = restaurant.avg_rating || restaurant.rating || 0;
  const reviewCount = restaurant.review_count || 0;

  return (
    <Link
      to={`/restaurant/${restaurant.restaurant_id}`}
      className="group block bg-surface rounded-2xl overflow-hidden shadow-md hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2 border border-gray-100"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={restaurant.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400'}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Rating Badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full px-2.5 py-1 shadow-md">
          <HiStar className="w-4 h-4 text-star" />
          <span className="text-sm font-bold text-gray-800">{Number(rating).toFixed(1)}</span>
        </div>

        {/* Cuisine Tag */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-primary/90 text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm">
            {restaurant.cuisine || 'General'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-text group-hover:text-primary transition-colors duration-300 truncate">
          {restaurant.name}
        </h3>
        <div className="flex items-center gap-1.5 mt-1.5 text-text-muted text-sm">
          <HiLocationMarker className="w-4 h-4 text-primary/60 flex-shrink-0" />
          <span className="truncate">{restaurant.location}</span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-text-muted">
            {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
          </span>
          <span className="text-xs font-semibold text-primary group-hover:translate-x-1 transition-transform duration-300">
            View Menu →
          </span>
        </div>
      </div>
    </Link>
  );
}
