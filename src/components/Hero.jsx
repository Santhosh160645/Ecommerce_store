import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const slides = [
  {
    title: 'Electronics & Gadgets',
    subtitle: 'Latest tech at incredible prices',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
    cta: 'Shop Electronics'
  },
  {
    title: 'Fashion & Lifestyle',
    subtitle: 'Style for every occasion',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    cta: 'Shop Fashion'
  },
  {
    title: 'Home & Furniture',
    subtitle: 'Comfort meets design',
    image:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    cta: 'Shop Home'
  }
];

export default function Hero({ onExplore, onDeals }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  const goToSlide = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(nextSlide, 5000);
    return () => clearInterval(timerRef.current);
  }, [nextSlide, isPaused]);

  const handleMouseEnter = useCallback(() => {
    setIsPaused(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsPaused(false);
  }, []);

  const handleInteraction = useCallback(() => {
    setIsPaused(true);
  }, []);

  const slide = slides[activeIndex];

  return (
    <section
      className="hero"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleInteraction}
    >
      <div className="hero-bg"></div>
      <div className="hero-glow"></div>
      <div className="hero-shape hero-shape-1"></div>
      <div className="hero-shape hero-shape-2"></div>
      <div className="hero-shape hero-shape-3"></div>

      <div className="hero-inner">
        <div className="hero-content">
          <motion.h1
            className="hero-heading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            Everything You Love. <span className="hero-accent">One Place.</span>
          </motion.h1>
          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: 'easeOut' }}
          >
            Discover amazing products across electronics, fashion, home and
            lifestyle. Find your favourites at ShopHub.
          </motion.p>
          <div className="hero-actions">
            <motion.button
              type="button"
              className="hero-btn hero-btn-primary"
              onClick={() => {
                handleInteraction();
                onExplore();
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
            >
              Explore Products
            </motion.button>
            <motion.button
              type="button"
              className="hero-btn hero-btn-secondary"
              onClick={() => {
                handleInteraction();
                onDeals();
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6, ease: 'easeOut' }}
            >
              Today's Deals
            </motion.button>
          </div>
        </div>

        <div className="hero-carousel">
          <button
            type="button"
            className="hero-nav hero-nav-prev"
            onClick={(e) => {
              e.stopPropagation();
              handleInteraction();
              prevSlide();
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Previous slide"
          >
            <span className="nav-icon">&#10094;</span>
          </button>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              className="hero-slide"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: 'easeInOut' }}
            >
              <div className="hero-slide-image-wrap">
                <img
                  className="hero-slide-image"
                  src={slide.image}
                  alt={slide.title}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="hero-slide-info">
                <motion.h3
                  className="hero-slide-title"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {slide.title}
                </motion.h3>
                <motion.p
                  className="hero-slide-subtitle"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                >
                  {slide.subtitle}
                </motion.p>
              </div>
            </motion.div>
          </AnimatePresence>
          <button
            type="button"
            className="hero-nav hero-nav-next"
            onClick={(e) => {
              e.stopPropagation();
              handleInteraction();
              nextSlide();
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Next slide"
          >
            <span className="nav-icon">&#10095;</span>
          </button>

          <div className="hero-dots">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`hero-dot ${index === activeIndex ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleInteraction();
                  goToSlide(index);
                }}
                aria-label={`Go to slide ${index + 1}`}
                aria-pressed={index === activeIndex}
              ></button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
