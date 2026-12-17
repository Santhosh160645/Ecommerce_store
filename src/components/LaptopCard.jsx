import { Link } from 'react-router-dom';
import { formatCategoryLabel } from '../api';
import StarRating from './StarRating';

export default function LaptopCard({ laptop, onAdd }) {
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

  return (
    <article className="card amz-card h-full">
      <Link to={`/product/${laptop.id}`} className="card-img amz-card-img">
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
        {hasDiscount && (
          <div className="amz-mrp-line">
            M.R.P.: <s>₹{oldPrice.toLocaleString('en-IN')}</s>
          </div>
        )}

        <div className="amz-delivery-line">
          <span className="amz-prime-check">✓ FREE Delivery</span>
          {laptop.shippingInformation && (
            <span className="amz-ship-sub"> · {laptop.shippingInformation}</span>
          )}
        </div>

        {stock > 0 && stock <= 5 && (
          <div className="amz-stock-warn">Only {stock} left in stock</div>
        )}

        <div className="row amz-card-footer">
          <button
            type="button"
            className="amz-btn-primary full"
            onClick={() => onAdd(laptop, 1)}
            disabled={stock <= 0}
          >
            {stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </article>
  );
}
