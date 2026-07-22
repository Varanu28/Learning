export default function StarRating({ rating = 0, numReviews }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span className="star-rating" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} style={{ color: n <= rounded ? '#eda52e' : '#e3d6c9' }}>
          ★
        </span>
      ))}
      {numReviews !== undefined && (
        <span className="text-muted" style={{ fontSize: '0.78rem', marginLeft: 6 }}>
          ({numReviews})
        </span>
      )}
    </span>
  );
}
