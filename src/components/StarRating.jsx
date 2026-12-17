export default function StarRating({ rating = 0, size = 15 }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.3 && value - full < 0.8;
  const adjustedFull = value - full >= 0.8 ? full + 1 : full;

  return (
    <span className="amz-stars" aria-label={`${value.toFixed(1)} out of 5 stars`} style={{ fontSize: `${size}px` }}>
      {[0, 1, 2, 3, 4].map((idx) => {
        if (idx < adjustedFull) {
          return <span key={idx} className="amz-star full">★</span>;
        }
        if (idx === adjustedFull && hasHalf) {
          return <span key={idx} className="amz-star half">★</span>;
        }
        return <span key={idx} className="amz-star empty">☆</span>;
      })}
    </span>
  );
}
