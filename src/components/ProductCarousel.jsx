import { useCallback, useEffect, useRef, useState } from 'react';
import LaptopCard from './LaptopCard';

const GAP = 16;

export default function ProductCarousel({
  items = [],
  variant = 'multi',
  autoSpeed = 3500,
  onAddToCart,
  onBuyNow,
  onQuickView,
  onWishlist,
  wishlistIds = [],
  renderCard,
  showBuyNow = false,
  emptyTitle = 'No products yet',
  emptyText = 'Check back soon.',
  emptyActionLabel,
  onEmptyAction,
  ariaLabel = 'Product carousel',
}) {
  const single = variant === 'single';
  const count = items.length;
  const trackRef = useRef(null);
  const touchStartX = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const [prevCount, setPrevCount] = useState(count);
  const indexRef = useRef(0);
  const [canScroll, setCanScroll] = useState(false);

  if (prevCount !== count) {
    setPrevCount(count);
    setIndex(0);
  }

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setCanScroll(max > 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const onResize = () => updateScrollState();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [updateScrollState, count, single]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    indexRef.current = 0;
    track.scrollTo({ left: 0, behavior: 'auto' });
  }, [count]);

  const step = useCallback(() => {
    const item = trackRef.current?.querySelector('.pc-item');
    if (!item) return 0;
    return item.getBoundingClientRect().width + (single ? 0 : GAP);
  }, [single]);

  const goTo = useCallback(
    (direction) => {
      const track = trackRef.current;
      if (!track || count < 2) return;
      const width = step();
      if (!width) return;
      if (single) {
        const next = (indexRef.current + direction + count) % count;
        indexRef.current = next;
        setIndex(next);
        track.scrollTo({ left: next * width, behavior: 'smooth' });
        return;
      }
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 4) return;
      const next = track.scrollLeft + direction * width;
      const target = next >= max - 4 ? 0 : next <= 0 ? max : next;
      track.scrollTo({ left: target, behavior: 'smooth' });
    },
    [count, single, step]
  );

  const goToIndex = useCallback(
    (nextIndex) => {
      const track = trackRef.current;
      if (!track || count < 2) return;
      const width = step();
      if (!width) return;
      setIndex(nextIndex);
      indexRef.current = nextIndex;
      track.scrollTo({ left: nextIndex * width, behavior: 'smooth' });
    },
    [count, step]
  );

  useEffect(() => {
    if (count < 2 || isPaused) return undefined;

    const timer = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const width = step();
      if (!width) return;

      if (single) {
        const next = (indexRef.current + 1) % count;
        indexRef.current = next;
        setIndex(next);
        track.scrollTo({ left: next * width, behavior: 'smooth' });
        return;
      }

      const max = track.scrollWidth - track.clientWidth;
      if (max <= 4) return;
      const next = track.scrollLeft + width;
      track.scrollTo({ left: next >= max - 4 ? 0 : next, behavior: 'smooth' });
    }, autoSpeed);

    return () => clearInterval(timer);
  }, [autoSpeed, count, isPaused, single, step]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    goTo(delta < 0 ? 1 : -1);
  };

  const showArrows = count > 1 && (single || canScroll);
  const showDots = single && count > 1;
  const safeIndex = Math.min(index, Math.max(0, count - 1));

  if (count === 0) {
    return (
      <div className={`pc-empty ${single ? 'pc-single-empty' : ''}`} role="status">
        <span className="pc-empty-icon" aria-hidden="true">🛒</span>
        <strong>{emptyTitle}</strong>
        <span>{emptyText}</span>
        {emptyActionLabel && onEmptyAction && (
          <button type="button" className="amz-btn-primary pc-empty-action" onClick={onEmptyAction}>
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`pc-carousel ${single ? 'pc-single' : 'pc-multi'}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="pc-viewport">
        <div ref={trackRef} className="pc-track">
          {items.map((product) => (
            <div className={`pc-item${renderCard ? ' pc-item-deal' : ''}`} key={product.id}>
              {renderCard ? (
                renderCard(product)
              ) : (
                <LaptopCard laptop={product} onAdd={onAddToCart} onBuyNow={onBuyNow} />
              )}
              <div className="pc-item-actions">
                <button
                  type="button"
                  className="pc-icon-btn"
                  onClick={() => onQuickView?.(product)}
                  title="Add to recently viewed"
                  aria-label="Add to recently viewed"
                >
                  👁️
                </button>
                <button
                  type="button"
                  className="pc-icon-btn"
                  onClick={() => onWishlist?.(product)}
                  title={
                    wishlistIds.includes(product.id)
                      ? 'Remove from wishlist'
                      : 'Add to wishlist'
                  }
                  aria-label={
                    wishlistIds.includes(product.id)
                      ? 'Remove from wishlist'
                      : 'Add to wishlist'
                  }
                >
                  {wishlistIds.includes(product.id) ? '♥️' : '🤍'}
                </button>
                {showBuyNow && onBuyNow && (
                  <button
                    type="button"
                    className="pc-icon-btn pc-buy-now-btn"
                    onClick={() => onBuyNow(product, 1)}
                    title="Buy now"
                    aria-label={`Buy now ${product.name}`}
                  >
                    Buy Now
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showArrows && (
        <>
          <button
            type="button"
            className="pc-arrow pc-arrow-prev"
            onClick={() => goTo(-1)}
            aria-label="Previous products"
          >
            ‹
          </button>
          <button
            type="button"
            className="pc-arrow pc-arrow-next"
            onClick={() => goTo(1)}
            aria-label="Next products"
          >
            ›
          </button>
        </>
      )}

      {showDots && (
        <div className="pc-dots" role="group" aria-label="Choose recently viewed product">
          {items.map((product, i) => (
            <button
              key={product.id}
              type="button"
              aria-pressed={i === safeIndex}
              aria-label={`Show product ${i + 1}`}
              className={`pc-dot ${i === safeIndex ? 'active' : ''}`}
              onClick={() => goToIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}