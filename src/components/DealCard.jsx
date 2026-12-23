import { Link } from 'react-router-dom';

export default function DealCard({ product, onAddToCart }) {
  return (
    <Link to={`/product/${product.id}`} className="flash-deal-card">
      <div className="flash-deal-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.discountPercentage > 0 && (
          <span className="flash-deal-badge">{product.discountPercentage}% off</span>
        )}
      </div>
      <div className="flash-deal-info">
        <p className="flash-deal-title">{product.name}</p>
        {product.rating && (
          <div className="flash-deal-rating">
            <span className="amz-stars">
              {[...Array(5)].map((_, index) => (
                <span
                  key={index}
                  className={`amz-star ${
                    index < Math.floor(product.rating)
                      ? 'full'
                      : index < product.rating
                        ? 'half'
                        : 'empty'
                  }`}
                >
                  ★
                </span>
              ))}
            </span>
            <span className="rating-value">{product.rating.toFixed(1)}</span>
          </div>
        )}
        <div className="flash-deal-price-row">
          <span className="flash-deal-current-price">
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.oldPrice > product.price && (
            <span className="flash-deal-original-price">
              ₹{product.oldPrice.toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <div className="flash-deal-savings">
          Save ₹{(product.oldPrice - product.price).toLocaleString('en-IN')}
        </div>
        <div className="flash-deal-actions">
          <button
            type="button"
            className="flash-deal-add-cart"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (onAddToCart) onAddToCart(product, 1);
            }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </Link>
  );
}