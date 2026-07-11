import { HiStar } from 'react-icons/hi';

export default function StarRating({ rating, size = 'md', interactive = false, onRate = null }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onRate && onRate(star)}
          className={`${interactive ? 'cursor-pointer hover:scale-125' : 'cursor-default'} transition-transform duration-200`}
        >
          <HiStar
            className={`${sizes[size]} ${
              star <= rating ? 'text-star' : 'text-gray-200'
            } transition-colors duration-200`}
          />
        </button>
      ))}
    </div>
  );
}
