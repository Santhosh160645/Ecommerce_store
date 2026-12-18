import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function FlashDeals({ products, onShowDeals, onAddToCart }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [scrollPosition, setScrollPosition] = useState(0);
  const [promoEndTime, setPromoEndTime] = useState(null);
  const scrollerRef = useRef(null);
  const intervalRef = useRef(null);
  const isHoveredRef = useRef(false);

  // Calculate max discount from products for display
  const maxDiscount = useMemo(() => {
    const discounts = products.filter(p => p.discountPercentage > 0).map(p => p.discountPercentage);
    return discounts.length > 0 ? Math.max(...discounts) : 0;
  }, [products]);

  // Initialize promo end time from localStorage or set to end of day
  useEffect(() => {
    const stored = localStorage.getItem('flashDealsPromoEnd');
    if (stored) {
      const endTime = parseInt(stored, 10);
      if (endTime > Date.now()) {
        setPromoEndTime(endTime);
        return;
      }
    }
    // No valid stored time, set to end of day and store it
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const endTime = endOfDay.getTime();
    localStorage.setItem('flashDealsPromoEnd', String(endTime));
    setPromoEndTime(endTime);
  }, []);

  // Calculate time left until promo end
  useEffect(() => {
    if (!promoEndTime) return;
    
    const calculateTimeLeft = () => {
      const now = Date.now();
      const diff = promoEndTime - now;
      
      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeLeft({ hours, minutes, seconds });
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [promoEndTime]);

  // Auto-scroll functionality for product scroller
  const scrollNext = useCallback(() => {
    if (!scrollerRef.current || isHoveredRef.current) return;
    const scroller = scrollerRef.current;
    const cardWidth = 256; // card width + gap
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    const nextPosition = Math.min(scrollPosition + cardWidth, maxScroll);
    
    if (nextPosition >= maxScroll) {
      // Reset to start for infinite loop effect
      scroller.scrollTo({ left: 0, behavior: 'smooth' });
      setScrollPosition(0);
    } else {
      scroller.scrollTo({ left: nextPosition, behavior: 'smooth' });
      setScrollPosition(nextPosition);
    }
  }, [scrollPosition]);

  // Set up auto-scroll interval
  useEffect(() => {
    intervalRef.current = setInterval(scrollNext, 3000); // Scroll every 3 seconds
    return () => clearInterval(intervalRef.current);
  }, [scrollNext]);

  const handleMouseEnter = () => { isHoveredRef.current = true; };
  const handleMouseLeave = () => { isHoveredRef.current = false; };

  // Get actual discounted products from the app data
  const dealProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.discountPercentage > 0)
        .sort((a, b) => b.discountPercentage - a.discountPercentage)
        .slice(0, 12),
    [products]
  );

  // Get top categories with deals for the product collage
  const getCategoryDeals = (categories, limit) =>
    products
      .filter((p) => categories.includes(p.category) && p.discountPercentage > 0)
      .sort((a, b) => b.discountPercentage - a.discountPercentage)
      .slice(0, limit);

  const electronicsDeals = getCategoryDeals(['laptops', 'smartphones', 'tablets', 'mobile-accessories'], 3);
  const audioDeals = getCategoryDeals(['audio', 'headphones', 'earphones'], 2);
  const wearablesDeals = getCategoryDeals(['smartwatches', 'wearables', 'fitness'], 2);

  const collageProducts = [...electronicsDeals, ...audioDeals, ...wearablesDeals].slice(0, 6);

  const [now, setNow] = useState(() => Date.now());
  
  // Update now every second for countdown display
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Only show countdown if we have a valid promo end time
  const showCountdown = promoEndTime && promoEndTime > now;

  return (
    <section className="flash-deals" aria-label="Flash deals section">
      {/* Split Banner Hero */}
      <div className="flash-deals-hero">
        <div className="flash-deals-content">
          <motion.div
            className="flash-deals-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="flash-label">FLASH DEALS</span>
          </motion.div>
          <motion.h1
            className="flash-deals-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Big Deals. Bigger Savings.
          </motion.h1>
          {maxDiscount > 0 && (
            <motion.p
              className="flash-deals-max-discount"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              Up to <strong>{maxDiscount}% off</strong> on selected products
            </motion.p>
          )}
          <motion.p
            className="flash-deals-desc"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Explore exciting offers on your favourite products.
          </motion.p>
          
          {/* Countdown Timer - only if real promo end time exists */}
          {showCountdown && (
            <motion.div
              className="flash-deals-countdown"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="countdown-label">Ends in</div>
              <div className="countdown-timer">
                <div className="countdown-unit">
                  <span className="countdown-value">{formatTime(timeLeft.hours)}</span>
                  <span className="countdown-separator">:</span>
                </div>
                <div className="countdown-unit">
                  <span className="countdown-value">{formatTime(timeLeft.minutes)}</span>
                  <span className="countdown-separator">:</span>
                </div>
                <div className="countdown-unit">
                  <span className="countdown-value">{formatTime(timeLeft.seconds)}</span>
                </div>
              </div>
            </motion.div>
          )}

          <motion.button
            className="flash-deals-cta"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onShowDeals}
          >
            Shop Flash Deals <span aria-hidden="true">→</span>
          </motion.button>
        </div>

        {/* Product Collage on Right */}
        <motion.div
          className="flash-deals-collage"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="collage-grid">
            {collageProducts.map((product, index) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="collage-item"
                style={{ gridArea: `item${index + 1}` }}
              >
                <div className="collage-image-wrap">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  {product.discountPercentage > 0 && (
                    <span className="collage-badge">{product.discountPercentage}% off</span>
                  )}
                </div>
                <div className="collage-info">
                  <p className="collage-category">{product.category || 'Product'}</p>
                  <p className="collage-name">{product.name}</p>
                </div>
              </Link>
            ))}
            {collageProducts.length === 0 && (
              <div className="collage-placeholder" style={{ gridColumn: '1 / -1', gridRow: '1 / -1' }}>
                <p>No active deals at the moment</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Horizontal Row of Discounted Products - Auto Slideshow */}
      {dealProducts.length > 0 && (
        <div className="flash-deals-products">
          <div className="flash-deals-products-header">
            <h2>Today's Deals</h2>
            <button type="button" className="flash-deals-view-all" onClick={onShowDeals}>
              View all deals <span aria-hidden="true">→</span>
            </button>
          </div>
          <div 
            ref={scrollerRef}
            className="flash-deals-scroller"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {dealProducts.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="flash-deal-card"
              >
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
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`amz-star ${i < Math.floor(product.rating) ? 'full' : i < product.rating ? 'half' : 'empty'}`}>★</span>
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
                  <button
                    type="button"
                    className="flash-deal-add-cart"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (onAddToCart) onAddToCart(product, 1);
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}