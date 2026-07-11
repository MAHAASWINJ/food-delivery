import StarRating from './StarRating';

export default function ReviewCard({ review }) {
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-surface rounded-xl p-4 border border-gray-100 hover:border-primary/20 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-primary">
              {review.user_name?.charAt(0) || '?'}
            </span>
          </div>
          <div>
            <p className="font-semibold text-sm text-text">{review.user_name}</p>
            <p className="text-xs text-text-muted">{formatDate(review.created_at)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} size="sm" />
      </div>
      {review.comment && (
        <p className="mt-3 text-sm text-text-muted leading-relaxed">{review.comment}</p>
      )}
    </div>
  );
}
