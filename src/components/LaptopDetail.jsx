import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchDashboardProduct, fetchProductsByCategory, formatCategoryLabel } from '../api';
import StarRating from './StarRating';
import LaptopCard from './LaptopCard';

function getSavedReviews(productId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(`shophub_reviews_${productId}`));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const BRAND_STORE_LINKS = {
  asus: 'https://www.asus.com/in',
  dell: 'https://www.dell.com/en-in',
  hp: 'https://www.hp.com/in-en',
  lenovo: 'https://www.lenovo.com/in/en',
  acer: 'https://www.acer.com/in.en',
  msi: 'https://www.msi.com/Landing/in-en',
  apple: 'https://www.apple.com/in/',
  microsoft: 'https://www.microsoft.com/en-in',
  samsung: 'https://www.samsung.com/in/',
  lg: 'https://www.lg.com/in',
  razer: 'https://www.razer.com/in-en',
  alienware: 'https://www.dell.com/en-us/shop/alienware-laptops',
};

const DEFAULT_SHIPPING_DATE = 'Saturday, 19 December';
const DEFAULT_FASTEST_DATE = 'Tomorrow 8 am - 12 pm';

export default function LaptopDetail({
  user,
  onAdd,
  onBuyNow,
  onSelectCategory,
  onSearchBrand,
}) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [localReviews, setLocalReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    name: user?.name || '',
    comment: '',
  });
  const [reviewNotice, setReviewNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveImage(0);
    setQuantity(1);
    setRelated([]);
    setReviewNotice('');
    setLocalReviews(getSavedReviews(id));

    fetchDashboardProduct(id)
      .then((item) => {
        if (!active) return;
        setProduct(item);
        setLoading(false);
        if (item.category) {
          fetchProductsByCategory(item.category)
            .then((items) => {
              if (active) {
                setRelated(items.filter((entry) => entry.id !== item.id).slice(0, 4));
              }
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Product not found.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <nav className="detail-breadcrumb">
            <Link to="/" className="amz-link">Home</Link>
          </nav>
          <p className="catalog-message">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <nav className="detail-breadcrumb">
            <Link to="/" className="amz-link">‹ Back to results</Link>
          </nav>
          <div className="catalog-message error">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const maxQty = Math.min(product.stock || 1, 10);
  const images = product.images?.length ? product.images : [product.imageUrl || product.image];
  const currentImage = images[activeImage] || images[0];
  const discountPct =
    product.discountPercentage ||
    (product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0);

  const allReviews = [...localReviews, ...(product.reviews || [])];
  const averageRating = allReviews.length
    ? allReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / allReviews.length
    : product.rating;

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = allReviews.filter((r) => Math.round(Number(r.rating)) === star).length;
    const pct = allReviews.length ? Math.round((count / allReviews.length) * 100) : 0;
    return { star, count, pct };
  });

  const specs = [
    { label: 'Brand', value: product.brand },
    { label: 'Colour', value: selectedVariant?.name || (product.variants?.[0]?.name || '—') },
    { label: 'Product Dimensions', value: product.dimensions ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth}` : '—' },
    { label: 'Material', value: product.material || '—' },
    { label: 'Recommended Uses For Product', value: product.recommendedUses || '—' },
    { label: 'Shape', value: product.shape || '—' },
    { label: 'Product Care Instructions', value: product.careInstructions || '—' },
    { label: 'Included Components', value: product.includedComponents || '—' },
    { label: 'Item Weight', value: product.weight || '—' },
    { label: 'SKU', value: product.sku || '—' },
    { label: 'Availability', value: product.availabilityStatus || 'In Stock' },
    { label: 'Warranty', value: product.warrantyInformation || '—' },
    { label: 'Shipping', value: product.shippingInformation || '—' },
    { label: 'Return Policy', value: product.returnPolicy || '—' },
  ];

  const submitReview = (e) => {
    e.preventDefault();
    const reviewerName = (reviewForm.name || user?.name || '').trim();
    const comment = reviewForm.comment.trim();
    if (reviewerName.length < 2 || comment.length < 4) {
      setReviewNotice('Please enter your name and a short review.');
      return;
    }
    const nextReview = {
      rating: Number(reviewForm.rating),
      reviewerName,
      comment,
      date: new Date().toISOString(),
    };
    const updated = [nextReview, ...localReviews];
    setLocalReviews(updated);
    try {
      localStorage.setItem(`shophub_reviews_${id}`, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
    setReviewForm({ rating: 5, name: user?.name || '', comment: '' });
    setReviewNotice('Thank you! Your review has been posted.');
  };

  return (
    <div className="detail-page">
      <div className="detail-container">
        <nav className="detail-breadcrumb amz-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/" className="amz-link">Home</Link>
          <span>›</span>
          <button
            type="button"
            className="amz-link"
            style={{ textTransform: 'capitalize' }}
            onClick={() => onSelectCategory?.(product.category)}
          >
            {formatCategoryLabel(product.category)}
          </button>
          <span>›</span>
          <span className="amz-crumb-current">{product.name}</span>
        </nav>

        <div className="detail-grid">
          <div className="detail-images">
            <div className="amz-gallery-wrap">
              {images.length > 1 && (
                <div className="detail-thumbs amz-thumbs-vertical">
                  {images.map((img, i) => (
                    <button
                      key={img + i}
                      type="button"
                      className={`detail-thumb ${i === activeImage ? 'active' : ''}`}
                      aria-label={`View image ${i + 1}`}
                      onClick={() => setActiveImage(i)}
                    >
                      <img src={img} alt="" />
                    </button>
                  ))}
                </div>
              )}
              <div className="detail-main-image">
                <img src={currentImage} alt={`${product.brand} ${product.name}`} />
              </div>
            </div>
          </div>

          <div className="detail-buy-info">
            <aside className="amz-buy-box" aria-label="Purchase options">
              {discountPct > 0 && (
                <div className="amz-deal-badge">Limited time deal</div>
              )}
              <div className="amz-delivery-info">
                <span className="amz-prime-check">✓ FREE delivery</span>
                <span>{DEFAULT_SHIPPING_DATE}</span>
              </div>
              <div className="amz-delivery-fast">
                Or fastest delivery {DEFAULT_FASTEST_DATE}. Order within 5 hrs 52 mins.
              </div>
              <div className="amz-location">
                Delivering to Hyderabad 500032 -{' '}
                <button type="button" className="amz-link amz-location-update">
                  Update location
                </button>
              </div>

              <div className="amz-price-row">
                {product.oldPrice && product.oldPrice > product.price && (
                  <div className="amz-mrp-discount">
                    <s className="amz-mrp">
                      M.R.P.: ₹{product.oldPrice.toLocaleString('en-IN')}
                    </s>
                    <span className="amz-discount-pct">
                      -{discountPct}% ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="amz-price-main lg">
                  <sup>₹</sup>
                  <strong>{product.price.toLocaleString('en-IN')}</strong>
                  <span className="amz-inclusive">Inclusive of all taxes</span>
                </div>
                {product.coupon && (
                  <div className="amz-coupon">
                    Coupon:{' '}
                    <span className="amz-coupon-apply">Apply {product.coupon} coupon</span>{' '}
                    <span className="amz-coupon-terms">Terms</span>
                  </div>
                )}
              </div>

              <div className={`amz-buy-stock ${inStock ? (product.stock <= 5 ? 'low' : 'in') : 'out'}`}>
                {inStock
                  ? product.stock <= 5
                    ? `Only ${product.stock} left in stock.`
                    : 'In stock'
                  : 'Currently unavailable.'}
              </div>

              {product.variants && product.variants.length > 1 && (
                <div className="amz-variant-select">
                  <span className="amz-variant-label">Colour:</span>
                  <div className="amz-variant-options">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className={`amz-variant-option ${selectedVariant?.id === v.id ? 'selected' : ''}`}
                        onClick={() => setSelectedVariant(v)}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {inStock && (
                <label className="amz-qty-select">
                  <span>Quantity:</span>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    aria-label="Quantity"
                  >
                    {Array.from({ length: maxQty }, (_, idx) => idx + 1).map((num) => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </label>
              )}

              <div className="amz-buy-actions">
                <button
                  type="button"
                  className="amz-btn-primary full"
                  onClick={() => onAdd?.(product, quantity)}
                  disabled={!inStock}
                >
                  {inStock ? 'Add to cart' : 'Out of Stock'}
                </button>
                <button
                  type="button"
                  className="amz-btn-orange full"
                  onClick={() => onBuyNow?.(product, quantity)}
                  disabled={!inStock}
                >
                  Buy Now
                </button>
              </div>

              <div className="amz-buy-meta">
                <div><span>Ships from</span><strong>ShopHub</strong></div>
                <div><span>Sold by</span><strong>{product.brand}</strong></div>
                <div><span>Gift options</span><span>Available at checkout</span></div>
                <div className="amz-secure-note">🔒 Secure transaction</div>
              </div>

              {product.bankOffers && product.bankOffers.length > 0 && (
                <div className="amz-bank-offers">
                  <div className="amz-offer-header">Bank Offer</div>
                  {product.bankOffers.map((offer) => (
                    <div key={offer.id} className="amz-offer-item">
                      <span className="amz-offer-text">{offer.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </aside>

            <div className="detail-info amz-detail-center">
              <Link
                to={BRAND_STORE_LINKS[product.brand?.toLowerCase()] || '/'}
                target="_blank"
                rel="noopener noreferrer"
                className="amz-link amz-store-link"
              >
                Visit the {product.brand} Store
              </Link>
              <h1 className="detail-name">{product.name}</h1>

              <div className="detail-rating">
                <span className="amz-rating-num">{averageRating.toFixed(1)}</span>
                <StarRating rating={averageRating} size={16} />
                <span className="amz-rating-count">
                  {averageRating.toFixed(1)} out of 5 stars{' '}
                  ({allReviews.length} {allReviews.length === 1 ? 'rating' : 'ratings'})
                </span>
                {discountPct > 0 && (
                  <span className="amz-az-choice">Amazon's Choice</span>
                )}
                <span className="amz-bought-past-month">
                  2K+ bought in past month
                </span>
              </div>

              <hr className="amz-divider" />

              <div className="amz-about-item">
                <h2>About this item</h2>
                <ul className="amz-about-list">
                  {product.aboutBullets?.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
                <button type="button" className="amz-link amz-see-more">
                  › See more product details
                </button>
                <button type="button" className="amz-link amz-report">
                  Report an issue with this product
                </button>
              </div>

              <table className="detail-specs amz-product-info">
                <tbody>
                  {specs.map((spec) => (
                    <tr key={spec.label}>
                      <td>{spec.label}</td>
                      <td>{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <section id="reviews" className="detail-reviews amz-reviews-section" aria-label="Customer reviews">
          <div className="amz-reviews-summary">
            <h2>Customer reviews</h2>
            <div className="amz-reviews-overall">
              <StarRating rating={averageRating} size={19} />
              <strong>{averageRating.toFixed(1)} out of 5</strong>
            </div>
            <p className="amz-results-count">{allReviews.length} global ratings</p>

            <div className="amz-rating-bars">
              {ratingCounts.map(({ star, pct }) => (
                <div className="amz-bar-row" key={star}>
                  <span>{star} star</span>
                  <div className="amz-bar-track">
                    <div className="amz-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span>{pct}%</span>
                </div>
              ))}
            </div>

            <form className="amz-review-form" onSubmit={submitReview}>
              <h3>Review this product</h3>
              <label>
                Rating
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                >
                  <option value={5}>5 Stars — Love it</option>
                  <option value={4}>4 Stars — Good</option>
                  <option value={3}>3 Stars — Average</option>
                  <option value={2}>2 Stars — Below average</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </label>
              <label>
                Your name
                <input
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Enter your name"
                />
              </label>
              <label>
                Review
                <textarea
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="What did you like or dislike?"
                />
              </label>
              {reviewNotice && <p className="amz-review-notice">{reviewNotice}</p>}
              <button type="submit" className="amz-btn-secondary full">
                Submit review
              </button>
            </form>
          </div>

          <div className="amz-reviews-list">
            <h3>Top reviews</h3>
            {allReviews.length === 0 ? (
              <p className="cart-empty">No customer reviews yet. Be the first to review this product.</p>
            ) : (
              allReviews.map((review, index) => (
                <article className="review-card" key={`${review.reviewerEmail || index}-${review.date || index}`}>
                  <div className="review-top">
                    <div className="amz-reviewer">
                      <span className="amz-avatar">
                        {(review.reviewerName || 'U')[0].toUpperCase()}
                      </span>
                      <strong>{review.reviewerName || 'Verified buyer'}</strong>
                    </div>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                  <div className="amz-verified-line">
                    <span className="amz-verified-badge">Verified Purchase</span>
                    {review.date && (
                      <small>
                        Reviewed on {new Date(review.date).toLocaleDateString('en-IN')}
                      </small>
                    )}
                  </div>
                  <p>{review.comment}</p>
                </article>
              ))
            )}
          </div>
        </section>

        {related.length > 0 && (
          <section className="amz-related-section" aria-label="Products related to this item">
            <h2>Products related to this item</h2>
            <div className="grid amz-related-grid">
              {related.map((item) => (
                <LaptopCard key={item.id} laptop={item} onAdd={onAdd} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
