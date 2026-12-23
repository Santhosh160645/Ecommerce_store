import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchDashboardProduct,
  fetchDashboardProducts,
  fetchProductsByCategory,
  formatCategoryLabel,
  submitReview,
  fetchProductReviews,
} from '../api';
import { addWishlistItem, loadWishlist, removeWishlistItem } from '../wishlist';
import StarRating from './StarRating';
import LaptopCard from './LaptopCard';
import {
  dedupeReviews,
  getDeliverySummary,
  getDiscount,
  getHighlights,
  getProductImages,
  getReviewStats,
  getSpecs,
  getStock,
  normalizeReview,
  sortReviews,
} from '../productDetail';

const MAX_QTY = 10;
const REVIEW_PREVIEW = 4;

function getSavedReviews(productId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(`shophub_reviews_${productId}`));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function trackRecentlyViewed(product) {
  try {
    const existing = JSON.parse(localStorage.getItem('shophub_recently_viewed') || '[]');
    const filtered = existing.filter((item) => item.id !== product.id);
    localStorage.setItem('shophub_recently_viewed', JSON.stringify([product, ...filtered].slice(0, 12)));
  } catch {
    // Ignore storage errors
  }
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

function QtyStepper({ value, max, onChange }) {
  return (
    <div className="qty-stepper">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
      <span className="qty-label">Quantity</span>
    </div>
  );
}

function StarPicker({ value, onChange }) {
  return (
    <div className="review-star-picker" role="group" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? 'selected' : ''}
          onClick={() => onChange(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          aria-pressed={value === star}
        >
          ★
        </button>
      ))}
      <span>{value} of 5</span>
    </div>
  );
}

function ZoomModal({ image, productName, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="image-zoom-backdrop" role="dialog" aria-modal="true" aria-label="Enlarged product image" onClick={onClose}>
      <div className="image-zoom-content" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="image-zoom-close" onClick={onClose} aria-label="Close image preview">
          ×
        </button>
        <img src={image} alt={`${productName} - enlarged image`} />
      </div>
    </div>
  );
}

export default function LaptopDetail({
  user,
  onAdd,
  onBuyNow,
  onSelectCategory,
}) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [localReviews, setLocalReviews] = useState([]);
  const [serverReviews, setServerReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewImage, setReviewImage] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewNotice, setReviewNotice] = useState('');
  const [reviewPending, setReviewPending] = useState(false);
  const [sortOrder, setSortOrder] = useState('recent');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistNotice, setWishlistNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const relatedRef = useRef(null);
  const [canScrollRelated, setCanScrollRelated] = useState({ left: false, right: false });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setProduct(null);
    setRelated([]);
    setActiveImage(0);
    setFailedImages(new Set());
    setQuantity(1);
    setSelectedVariantId(null);
    setLocalReviews([]);
    setServerReviews([]);
    setReviewForm({ rating: 5, comment: '' });
    setReviewImage(null);
    setShowReviewForm(false);
    setReviewNotice('');
    setReviewPending(false);
    setSortOrder('recent');
    setShowAllReviews(false);
    setZoomOpen(false);
    setWishlistItems([]);
    setWishlistNotice('');
    setCanScrollRelated({ left: false, right: false });

    const saved = getSavedReviews(id);
    if (saved.length) setLocalReviews(dedupeReviews(saved));

    fetchProductReviews(id)
      .then((data) => {
        if (!active) return;
        setServerReviews(dedupeReviews((data.reviews || []).map(normalizeReview)).filter(Boolean));
      })
      .catch(() => {
        if (active) setServerReviews([]);
      });

    fetchDashboardProduct(id)
      .then((item) => {
        if (!active) return;
        setProduct(item);
        trackRecentlyViewed(item);
        setLocalReviews(dedupeReviews(getSavedReviews(id)));
        setActiveImage(0);
        setFailedImages(new Set());
        const firstVariant = item.variants?.[0];
        setSelectedVariantId(firstVariant?.id ?? firstVariant?.name ?? null);

        fetchProductsByCategory(item.category)
          .then((items) => {
            if (!active) return;
            const pool = items.filter((entry) => entry.id !== item.id);
            if (pool.length > 0) {
              setRelated(pool.slice(0, 8));
              return;
            }
            return fetchDashboardProducts({ limit: 0 }).then((all) => {
              if (!active) return;
              setRelated(all.filter((entry) => entry.id !== item.id && entry.category === item.category).slice(0, 8));
            });
          })
          .catch(async () => {
            if (!active) return;
            try {
              const all = await fetchDashboardProducts({ limit: 0 });
              if (active) {
                setRelated(all.filter((entry) => entry.id !== item.id && entry.category === item.category).slice(0, 8));
              }
            } catch {
              if (active) setRelated([]);
            }
          });
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Product not found.');
          setLoading(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!product) return undefined;
    let active = true;
    loadWishlist(user, [product])
      .then((items) => {
        if (active) {
          setWishlistItems(items);
          setWishlistNotice('');
        }
      })
      .catch(() => {
        if (active) setWishlistItems([]);
      });
    return () => {
      active = false;
    };
  }, [product, user]);

  useEffect(() => {
    if (!zoomOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setZoomOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [zoomOpen]);

  useEffect(() => {
    const track = relatedRef.current;
    if (!track) return undefined;
    const update = () => {
      setCanScrollRelated({
        left: track.scrollLeft > 4,
        right: track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
      });
    };
    update();
    track.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [related.length]);

  if (loading) {
    return (
      <div className="detail-page">
        <div className="detail-container">
          <nav className="detail-breadcrumb amz-breadcrumbs" aria-label="Breadcrumb">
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
          <nav className="detail-breadcrumb amz-breadcrumbs" aria-label="Breadcrumb">
            <Link to="/" className="amz-link">‹ Back to results</Link>
          </nav>
          <div className="catalog-message error">
            <p>{error || 'Product not found.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const images = getProductImages(product);
  const currentImage = images[activeImage] || '';
  const currentImageFailed = Boolean(currentImage) && failedImages.has(activeImage);
  const discount = getDiscount(product);
  const stock = getStock(product);
  const inStock = stock.inStock;
  const variants = Array.isArray(product.variants)
    ? product.variants.filter((variant) => variant && (variant.name || variant.id))
    : [];
  const selectedVariant =
    variants.find(
      (variant) =>
        String(variant.id ?? variant.name) === String(selectedVariantId ?? variants[0]?.id ?? variants[0]?.name)
    ) || variants[0] || null;
  const specs = getSpecs(product);
  const highlights = getHighlights(product);
  const delivery = getDeliverySummary(product);
  const reviews = dedupeReviews([
    ...localReviews,
    ...serverReviews,
    ...(Array.isArray(product.reviews) ? product.reviews : []),
  ]);
  const stats = getReviewStats(reviews);
  const sortedReviews = sortReviews(reviews, sortOrder);
  const visibleReviews = showAllReviews ? sortedReviews : sortedReviews.slice(0, REVIEW_PREVIEW);
  const maxQty = Math.max(1, Math.min(inStock ? stock.stock : 1, MAX_QTY));

  const scrollToSpecs = () => {
    document.getElementById('product-specs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleImageError = (index) => {
    setFailedImages((previous) => {
      const next = new Set(previous);
      next.add(index);
      return next;
    });
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    const already = wishlistItems.some((item) => String(item.id) === String(product.id));
    try {
      const result = already
        ? await removeWishlistItem(
            product.id,
            user,
            wishlistItems,
            () =>
              setWishlistNotice(
                'Removed locally. Account sync is unavailable until the wishlist database migration is applied.'
              )
          )
        : await addWishlistItem(
            product,
            user,
            wishlistItems,
            () =>
              setWishlistNotice(
                'Saved on this device. Account sync is unavailable until the wishlist database migration is applied.'
              )
          );
      setWishlistItems(result.items);
      if (result.synced) {
        setWishlistNotice(already ? 'Removed from your wishlist.' : 'Added to your wishlist.');
      } else {
        setWishlistNotice(
          already
            ? 'Removed locally. Account sync is unavailable until the wishlist database migration is applied.'
            : 'Saved on this device. Account sync is unavailable until the wishlist database migration is applied.'
        );
      }
    } catch (error) {
      setWishlistNotice(error.message || 'Could not update your wishlist.');
    }
  };

  const handleRemoveRelatedWishlist = async (item) => {
    try {
      const result = await removeWishlistItem(
        item.id,
        user,
        wishlistItems,
        () =>
          setWishlistNotice(
            'Removed locally. Account sync is unavailable until the wishlist database migration is applied.'
          )
      );
      setWishlistItems(result.items);
      setWishlistNotice(
        result.synced
          ? 'Removed from your wishlist.'
          : 'Removed locally. Account sync is unavailable until the wishlist database migration is applied.'
      );
    } catch (error) {
      setWishlistNotice(error.message || 'Could not update your wishlist.');
    }
  };

  const handleReviewImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setReviewNotice('Please choose an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setReviewNotice('Image must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setReviewImage({ url: String(reader.result), name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    if (!user) {
      setReviewNotice('Please sign in to write a review.');
      return;
    }
    if (reviewForm.rating < 1 || reviewForm.comment.trim().length < 4) {
      setReviewNotice('Please select a rating and write a short review (at least 4 characters).');
      return;
    }

    const review = {
      rating: Number(reviewForm.rating),
      reviewerName: user.name || user.email || 'Customer',
      comment: reviewForm.comment.trim(),
      date: new Date().toISOString(),
      variant: selectedVariant?.name || '',
      imageUrl: reviewImage?.url || '',
      verified: false,
      source: 'local',
    };

    setReviewPending(true);
    try {
      await submitReview({
        laptopId: id,
        rating: review.rating,
        comment: review.comment,
        variant: review.variant,
        imageUrl: review.imageUrl,
      });
      setReviewNotice('Thank you! Your review is pending moderation and will appear after approval.');
      try {
        const data = await fetchProductReviews(id);
        if (data?.reviews) {
          setServerReviews(dedupeReviews(data.reviews.map(normalizeReview)).filter(Boolean));
        }
      } catch {
        const updated = [review, ...localReviews];
        setLocalReviews(dedupeReviews(updated));
        try {
          localStorage.setItem(`shophub_reviews_${id}`, JSON.stringify(updated));
        } catch {
          // Ignore storage errors
        }
      }
    } catch (error) {
      const updated = [review, ...localReviews];
      setLocalReviews(dedupeReviews(updated));
      try {
        localStorage.setItem(`shophub_reviews_${id}`, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      setReviewNotice(
        `Your review was saved on this device. The review service is unavailable, so it is not in the database yet. (${error.message})`
      );
    } finally {
      setReviewPending(false);
      setReviewForm({ rating: 5, comment: '' });
      setReviewImage(null);
    }
  };

  const scrollRelated = (direction) => {
    const track = relatedRef.current;
    if (!track) return;
    const card = track.querySelector('.related-card');
    const width = (card?.getBoundingClientRect().width || 260) + 16;
    track.scrollBy({ left: direction * width, behavior: 'smooth' });
  };

  const hasReviews = reviews.length > 0;
  const reviewFormOpen = showReviewForm && Boolean(user);

  return (
    <div className="detail-page">
      <div className="detail-container">
        <nav className="detail-breadcrumb amz-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/" className="amz-link">Home</Link>
          <span className="amz-breadcrumb-sep">›</span>
          <button
            type="button"
            className="amz-link amz-breadcrumb-category"
            style={{ textTransform: 'capitalize' }}
            onClick={() => onSelectCategory?.(product.category || product.use)}
          >
            {formatCategoryLabel(product.category || product.use)}
          </button>
          <span className="amz-breadcrumb-sep">›</span>
          <span className="amz-crumb-current">{product.name}</span>
        </nav>

        <div className="detail-grid detail-grid-three">
          <section className="detail-gallery-col" aria-label="Product images">
            <div className="amz-gallery-wrap">
              {images.length > 1 && (
                <div className="detail-thumbs amz-thumbs-vertical">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`detail-thumb ${index === activeImage ? 'active' : ''} ${failedImages.has(index) ? 'failed' : ''}`}
                      aria-label={`View image ${index + 1}`}
                      aria-pressed={index === activeImage}
                      onClick={() => setActiveImage(index)}
                    >
                      <img
                        src={image}
                        alt={`${product.name} - image ${index + 1}`}
                        loading="lazy"
                        onError={() => handleImageError(index)}
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="detail-main-image">
                {currentImage && !currentImageFailed ? (
                  <button
                    type="button"
                    className="detail-main-button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Enlarge product image"
                  >
                    <img
                      key={currentImage}
                      src={currentImage}
                      alt={`${product.brand} ${product.name} - image ${activeImage + 1}`}
                      onError={() => handleImageError(activeImage)}
                    />
                  </button>
                ) : (
                  <div className="detail-image-placeholder" role="img" aria-label="Product image not available">
                    <span aria-hidden="true">🖼️</span>
                    <p>Image not available</p>
                  </div>
                )}

                {currentImage && !currentImageFailed && (
                  <button
                    type="button"
                    className="detail-zoom-btn"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom product image"
                  >
                    🔍 Zoom
                  </button>
                )}
              </div>
            </div>

            <div className="detail-gallery-foot">
              <span>
                {images.length} {images.length === 1 ? 'image' : 'images'}
              </span>
              <span>Click the image to zoom</span>
            </div>
          </section>

          <div className="detail-info-col">
            <div className="detail-brand">
              {product.brand} · {formatCategoryLabel(product.category || product.use)}
            </div>
            <h1 className="detail-name">{product.name}</h1>

            <div className="detail-rating">
              <StarRating rating={Number(product.rating) || 0} size={18} />
              <span>{Number(product.rating || 0).toFixed(1)}</span>
              <span className="detail-rating-count">
                ({hasReviews ? `${reviews.length} reviews` : 'Product rating'})
              </span>
              <span className="detail-category">{formatCategoryLabel(product.category || product.use)}</span>
            </div>

            {discount > 0 && <div className="detail-deal-badge">{discount}% off</div>}

            {highlights.length > 0 && (
              <div className="amz-highlights-grid">
                {highlights.map((highlight) => (
                  <div className="amz-highlight-item" key={highlight.label}>
                    <span className="amz-highlight-icon" aria-hidden="true">
                      {highlight.icon}
                    </span>
                    <div className="amz-highlight-content">
                      <span className="amz-highlight-label">{highlight.label}</span>
                      <span className="amz-highlight-value">{highlight.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <section className="detail-description-block">
              <h2>About this product</h2>
              {product.description ? (
                <p className="detail-description">{product.description}</p>
              ) : (
                <p className="detail-muted">No description is available for this product.</p>
              )}
              {Array.isArray(product.aboutBullets) && product.aboutBullets.length > 0 && (
                <ul className="amz-about-list">
                  {product.aboutBullets.map((bullet, index) => (
                    <li key={index}>{bullet}</li>
                  ))}
                </ul>
              )}
              <button type="button" className="amz-link detail-see-more" onClick={scrollToSpecs}>
                › See more details
              </button>
            </section>

            <section id="product-specs" className="detail-specs-block">
              <h2>{specs.hardware ? 'Specifications' : 'Product details'}</h2>
              {!specs.hardware && (
                <p className="detail-specs-note">
                  Detailed hardware specifications are not available for this item. The details below are the
                  product information provided by the catalog.
                </p>
              )}
              {specs.rows.length > 0 ? (
                <div className="detail-table-wrap">
                  <table className="detail-specs">
                    <tbody>
                      {specs.rows.map((row) => (
                        <tr key={row.label}>
                          <td>{row.label}</td>
                          <td>{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="detail-muted">No product details are available.</p>
              )}
              <details className="detail-more">
                <summary>Shipping, returns and warranty</summary>
                <div>
                  {product.shippingInformation && (
                    <p>
                      <strong>Shipping:</strong> {product.shippingInformation}
                    </p>
                  )}
                  {product.returnPolicy && (
                    <p>
                      <strong>Returns:</strong> {product.returnPolicy}
                    </p>
                  )}
                  {product.warrantyInformation && (
                    <p>
                      <strong>Warranty:</strong> {product.warrantyInformation}
                    </p>
                  )}
                  {!product.shippingInformation && !product.returnPolicy && !product.warrantyInformation && (
                    <p>Shipping, return and warranty details are confirmed at checkout.</p>
                  )}
                </div>
              </details>
            </section>

            {variants.length > 1 && (
              <div className="detail-variants">
                <span className="detail-variant-label">Colour / Variant:</span>
                <div className="detail-variant-options">
                  {variants.map((variant) => {
                    const active =
                      selectedVariant &&
                      String(variant.id ?? variant.name) === String(selectedVariant.id ?? selectedVariant.name);
                    return (
                      <button
                        key={variant.id ?? variant.name}
                        type="button"
                        className={`detail-variant-option ${active ? 'active' : ''}`}
                        onClick={() => setSelectedVariantId(variant.id ?? variant.name)}
                        aria-pressed={Boolean(active)}
                        title={variant.name}
                      >
                        {(variant.color || variant.hex) && (
                          <span
                            className="detail-variant-swatch"
                            style={{ background: variant.color || variant.hex }}
                            aria-hidden="true"
                          />
                        )}
                        {variant.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedVariant && (
              <p className="detail-selected-variant">
                Selected: <strong>{selectedVariant.name}</strong>
              </p>
            )}
          </div>

          <div className="detail-buy-col">
            <aside className="amz-buy-box detail-purchase-card" aria-label="Purchase options">
              {discount > 0 && <div className="amz-deal-badge">{discount}% discount</div>}

              <div className="amz-price-row">
                <div className="amz-price-main lg">
                  <sup>₹</sup>
                  <strong>{product.price.toLocaleString('en-IN')}</strong>
                </div>
                {product.oldPrice > product.price && (
                  <div className="amz-mrp-line">
                    M.R.P.: <s>₹{product.oldPrice.toLocaleString('en-IN')}</s>{' '}
                    <span className="amz-discount-pct">-{discount}%</span>
                  </div>
                )}
                <div className="amz-inclusive">Inclusive of all taxes</div>
              </div>

              {product.coupon && (
                <div className="amz-coupon">
                  Coupon code: <strong>{product.coupon}</strong>
                </div>
              )}

              {Array.isArray(product.bankOffers) && product.bankOffers.length > 0 && (
                <div className="amz-bank-offers">
                  <div className="amz-offer-header">Bank offers</div>
                  {product.bankOffers.map((offer) => (
                    <div key={offer.id} className="amz-offer-item">
                      <span aria-hidden="true">🏦</span>
                      <span>{offer.text}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="detail-delivery">
                <div className="detail-delivery-row">
                  <span className="amz-prime-check">✓</span>
                  <span>{delivery.availability}</span>
                </div>
                <p>{delivery.standard}</p>
                {delivery.faster && <p>{delivery.faster}</p>}
                <p className="detail-delivery-note">{delivery.note}</p>
              </div>

              <div className={`amz-buy-stock ${inStock ? (stock.low ? 'low' : 'in') : 'out'}`}>
                {stock.label}
              </div>

              {selectedVariant && (
                <p className="detail-selected-variant purchase-variant">
                  Selected variant: <strong>{selectedVariant.name}</strong>
                </p>
              )}

              {inStock ? (
                <QtyStepper value={quantity} max={maxQty} onChange={setQuantity} />
              ) : (
                <p className="detail-muted">Quantity is available when this item is back in stock.</p>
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

              <button
                type="button"
                className={`wishlist-btn ${wishlistItems.some((item) => String(item.id) === String(product.id)) ? 'active' : ''}`}
                onClick={handleWishlistToggle}
                aria-pressed={wishlistItems.some((item) => String(item.id) === String(product.id))}
              >
                <span aria-hidden="true">
                  {wishlistItems.some((item) => String(item.id) === String(product.id)) ? '♥' : '♡'}
                </span>
                {wishlistItems.some((item) => String(item.id) === String(product.id))
                  ? 'Remove from Wishlist'
                  : 'Add to Wishlist'}
              </button>

              {wishlistNotice && (
                <p className="detail-notice" role="status">
                  {wishlistNotice}
                </p>
              )}

              <div className="amz-buy-meta">
                <div>
                  <span>Ships from</span>
                  <strong>ShopHub</strong>
                </div>
                <div>
                  <span>Sold by</span>
                  <strong>{product.brand}</strong>
                </div>
                {product.returnPolicy && (
                  <div>
                    <span>Returns</span>
                    <span>{product.returnPolicy}</span>
                  </div>
                )}
                <div className="amz-secure-note">🔒 Secure transaction</div>
              </div>
            </aside>
          </div>
        </div>

        <div className="mobile-buy-bar">
          <div className="mobile-buy-price">
            <strong>₹{product.price.toLocaleString('en-IN')}</strong>
            <span>Inclusive of taxes</span>
          </div>
          <QtyStepper value={quantity} max={maxQty} onChange={setQuantity} />
          <button
            type="button"
            className="amz-btn-primary mobile-add"
            onClick={() => onAdd?.(product, quantity)}
            disabled={!inStock}
          >
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
          <button
            type="button"
            className="amz-btn-orange mobile-buy"
            onClick={() => onBuyNow?.(product, quantity)}
            disabled={!inStock}
          >
            Buy Now
          </button>
        </div>

        <section id="reviews" className="detail-reviews amz-reviews-section" aria-label="Customer reviews">
          <div className="amz-reviews-header">
            <h2>Customer reviews</h2>
            {hasReviews ? (
              <label className="review-sort">
                <span>Sort by</span>
                <select
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    setShowAllReviews(false);
                  }}
                >
                  <option value="recent">Most recent</option>
                  <option value="highest">Highest rated</option>
                </select>
              </label>
            ) : null}
          </div>

          {reviewNotice && (
            <p className={`review-notice ${reviewNotice.toLowerCase().includes('pending') ? 'ok' : 'warning'}`} role="status">
              {reviewNotice}
            </p>
          )}

          {!hasReviews ? (
            <div className="review-empty-state">
              <div>
                <h3>No customer reviews yet</h3>
                <p>Be the first to share your experience with this product.</p>
              </div>
              {user ? (
                <button type="button" className="amz-btn-primary" onClick={() => setShowReviewForm(true)}>
                  Write a Review
                </button>
              ) : (
                <Link className="amz-btn-secondary" to="/login">
                  Sign in to review
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="amz-reviews-summary">
                <div className="amz-reviews-overall">
                  <div className="amz-rating-big">
                    <span className="amz-rating-num-big">{stats.average.toFixed(1)}</span>
                    <StarRating rating={stats.average} size={24} />
                    <span className="amz-rating-text">{stats.average.toFixed(1)} out of 5 stars</span>
                  </div>
                  <p className="amz-results-count">
                    {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                <div className="amz-rating-bars">
                  {stats.distribution.map(({ star, percent }) => (
                    <div className="amz-bar-row" key={star}>
                      <span className="amz-bar-label">{star} star</span>
                      <div className="amz-bar-track">
                        <div className="amz-bar-fill" style={{ width: `${percent}%` }} />
                      </div>
                      <span className="amz-bar-pct">{percent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="review-toolbar">
                <button
                  type="button"
                  className="amz-btn-secondary amz-write-review-btn"
                  onClick={() => setShowReviewForm((open) => !open)}
                >
                  {showReviewForm ? 'Close review form' : 'Write a Review'}
                </button>
                {!user && (
                  <Link className="amz-link" to="/login">
                    Sign in to review
                  </Link>
                )}
              </div>

              {reviewFormOpen && user && (
                <form className="review-form" onSubmit={handleSubmitReview}>
                  <div className="review-form-head">
                    <h4>Write a review</h4>
                    <button type="button" className="amz-link" onClick={() => setShowReviewForm(false)}>
                      Cancel
                    </button>
                  </div>

                  <div className="review-form-row">
                    <span className="review-form-label">Your rating</span>
                    <StarPicker
                      value={reviewForm.rating}
                      onChange={(rating) => setReviewForm((previous) => ({ ...previous, rating }))}
                    />
                  </div>

                  <label className="review-form-label review-textarea-label">
                    Your review
                    <textarea
                      value={reviewForm.comment}
                      onChange={(event) =>
                        setReviewForm((previous) => ({ ...previous, comment: event.target.value }))
                      }
                      placeholder="What did you think about this product?"
                      maxLength={2000}
                      rows={5}
                    />
                  </label>

                  <label className="review-upload">
                    <input type="file" accept="image/*" onChange={handleReviewImageChange} />
                    <span>Add a photo (optional, max 2 MB)</span>
                  </label>

                  {reviewImage && (
                    <div className="review-image-preview">
                      <img src={reviewImage.url} alt="Review preview" />
                      <button type="button" onClick={() => setReviewImage(null)}>
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="review-form-actions">
                    <button type="submit" className="amz-btn-primary" disabled={reviewPending}>
                      {reviewPending ? 'Submitting...' : 'Submit review'}
                    </button>
                    <button type="button" className="amz-btn-secondary" onClick={() => setShowReviewForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="amz-reviews-list">
                <h3>Top reviews</h3>
                {visibleReviews.length === 0 ? (
                  <p className="cart-empty">No reviews to display.</p>
                ) : (
                  visibleReviews.map((review) => (
                    <article className="review-card" key={review.id}>
                      <div className="review-card-top">
                        <div className="amz-reviewer">
                          <span className="amz-avatar" aria-hidden="true">
                            {review.name.charAt(0).toUpperCase()}
                          </span>
                          <strong>{review.name}</strong>
                        </div>
                        <StarRating rating={review.rating} size={14} />
                      </div>
                      <div className="amz-verified-line">
                        {review.verified && <span className="amz-verified-badge">Verified Purchase</span>}
                        {review.local && <span className="amz-review-local">Saved on this device</span>}
                        {review.variant && <span className="amz-review-variant">Variant: {review.variant}</span>}
                        {review.date && <small>Reviewed on {formatDate(review.date)}</small>}
                      </div>
                      {review.imageUrl && (
                        <img
                          src={review.imageUrl}
                          alt={`${review.name}'s review photo`}
                          className="review-image"
                          loading="lazy"
                        />
                      )}
                      <p>{review.comment}</p>
                    </article>
                  ))
                )}
                {sortedReviews.length > REVIEW_PREVIEW && (
                  <button
                    type="button"
                    className="amz-btn-secondary amz-see-more-reviews"
                    onClick={() => setShowAllReviews((open) => !open)}
                  >
                    {showAllReviews ? 'Show less reviews' : 'Show more reviews'}
                  </button>
                )}
              </div>

              <details className="amz-review-work">
                <summary>How customer reviews and ratings work</summary>
                <div>
                  <p>
                    Reviews help customers understand real-world experiences with a product. Only verified
                    purchases are marked as Verified Purchase.
                  </p>
                  <p>
                    Reviews are moderated before they appear on the store. Local device reviews are saved on
                    this device until the review service is available.
                  </p>
                </div>
              </details>
            </>
          )}
        </section>

        {related.length > 0 && (
          <section className="amz-related-section detail-related" aria-label="Products related to this item">
            <div className="amz-related-head">
              <h2>Products related to this item</h2>
              {related.length > 1 && (
                <div className="related-arrows">
                  <button
                    type="button"
                    onClick={() => scrollRelated(-1)}
                    disabled={!canScrollRelated.left}
                    aria-label="Previous related products"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRelated(1)}
                    disabled={!canScrollRelated.right}
                    aria-label="Next related products"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
            <div ref={relatedRef} className="related-track">
              {related.map((item) => {
                const isWishlisted = wishlistItems.some((entry) => String(entry.id) === String(item.id));
                return (
                  <div className="related-card" key={item.id}>
                    <LaptopCard
                      laptop={item}
                      onAdd={onAdd}
                      onBuyNow={onBuyNow}
                      onRemoveFromWishlist={isWishlisted ? handleRemoveRelatedWishlist : undefined}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {zoomOpen && currentImage && !currentImageFailed && (
          <ZoomModal
            image={currentImage}
            productName={product.name}
            onClose={() => setZoomOpen(false)}
          />
        )}
      </div>
    </div>
  );
}