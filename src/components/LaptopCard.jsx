import { Link } from 'react-router-dom';
import { formatCategoryLabel } from '../api';
import StarRating from './StarRating';

function trackRecentlyViewed(product) {
  try {
    const existing = JSON.parse(localStorage.getItem('shophub_recently_viewed') || '[]');
    const filtered = existing.filter((p) => p.id !== product.id);
    const next = [product, ...filtered].slice(0, 12);
    localStorage.setItem('shophub_recently_viewed', JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export default function LaptopCard({ laptop, onAdd, onBuyNow, onRemoveFromWishlist }) {
  const price = Number(laptop.price) || 0;
  const oldPrice = Number(laptop.oldPrice) || 0;
  const hasDiscount = oldPrice > price && oldPrice > 0;
  const discount =
    laptop.discountPercentage > 0
      ? laptop.discountPercentage
      : hasDiscount
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : 0;
  const stock = Number(laptop.stock ?? 0);
  const reviewCount = Array.isArray(laptop.reviews) ? laptop.reviews.length : 0;

  const handleClick = () => {
    trackRecentlyViewed(laptop);
  };

  return (
    <article className="card amz-card amz-product-card h-full">
      <Link to={`/product/${laptop.id}`} className="card-img amz-card-img" onClick={handleClick}>
        <img
          src={laptop.image || laptop.imageUrl || ''}
          alt={`${laptop.brand || ''} ${laptop.name || 'Product'}`}
          loading="lazy"
        />
        {discount >= 15 ? (
          <span className="amz-card-tag deal">Limited time deal</span>
        ) : laptop.rating >= 4.7 ? (
          <span className="amz-card-tag best">Best seller</span>
        ) : null}
      </Link>

      {onRemoveFromWishlist && (
        <button
          type="button"
          className="amz-wishlist-remove"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onRemoveFromWishlist(laptop);
          }}
          aria-label={`Remove ${laptop.name} from wishlist`}
          title="Remove from wishlist"
        >
          ♥️
        </button>
      )}

      <div className="card-body amz-card-body">
        <small className="amz-card-brand">
          {laptop.brand} · {formatCategoryLabel(laptop.category || laptop.use)}
        </small>
        <h3 className="amz-card-title">
          <Link to={`/product/${laptop.id}`} className="card-title-link">
            {laptop.name}
          </Link>
        </h3>

        <div className="amz-card-rating">
          <StarRating rating={laptop.rating} size={15} />
          <span className="amz-rating-num">{Number(laptop.rating || 0).toFixed(1)}</span>
          {reviewCount > 0 && <span className="rating-count">({reviewCount})</span>}
        </div>

        <div className="amz-price-block">
          {discount > 0 && <span className="amz-discount-pct">-{discount}%</span>}
          <span className="amz-price-main">
            <sup>₹</sup>
            <strong>{price.toLocaleString('en-IN')}</strong>
          </span>
        </div>
        <div className="amz-mrp-line">
          {hasDiscount && (
            <>
              M.R.P.: <s>₹{oldPrice.toLocaleString('en-IN')}</s>
            </>
          )}
        </div>

        <div className="amz-delivery-line" title={laptop.shippingInformation || 'FREE Delivery'}>
          <span className="amz-prime-check">✓ FREE Delivery</span>
          {laptop.shippingInformation && (
            <span className="amz-ship-sub"> · {laptop.shippingInformation}</span>
          )}
        </div>

        <div className={`amz-stock-line ${stock <= 0 ? 'out' : stock <= 5 ? 'low' : 'in'}`}>
          {stock <= 0
            ? 'Out of stock'
            : stock <= 5
              ? `Only ${stock} left in stock`
              : 'In stock'}
        </div>

        <div className="amz-card-actions">
          <button
            type="button"
            className="amz-btn-primary full"
            onClick={() => onAdd(laptop, 1)}
            disabled={stock <= 0}
          >
            {stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
          {onBuyNow && (
            <button
              type="button"
              className="amz-btn-orange amz-buy-now"
              onClick={() => onBuyNow(laptop, 1)}
              disabled={stock <= 0}
            >
              Buy Now
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
