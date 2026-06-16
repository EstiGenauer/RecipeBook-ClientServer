export default function StarRating({ rating = 0, size = 'md', showValue = true }) {
  const filled = Math.round(rating);
  return (
    <div className={`star-display star-display--${size}`} aria-label={`${rating} stars`}>
      <span className="star-display__stars">
        {[1, 2, 3, 4, 5].map((s) => (
          <span key={s} className={s <= filled ? 'star-display__on' : 'star-display__off'}>★</span>
        ))}
      </span>
      {showValue && <span className="star-display__value">{rating > 0 ? rating : '—'}</span>}
    </div>
  );
}
