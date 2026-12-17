import { useState } from 'react';
import { motion } from 'framer-motion';

const VIDEOS = [
  {
    id: 'electronics',
    title: 'Electronics & Gadgets',
    subtitle: 'Latest laptops, smartphones, and smart devices',
    poster:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    cta: 'Shop Electronics',
    category: 'laptops',
  },
  {
    id: 'fashion',
    title: 'Fashion & Lifestyle',
    subtitle: 'Style for every occasion',
    poster:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
    cta: 'Shop Fashion',
    category: 'fashion',
  },
  {
    id: 'home',
    title: 'Home & Furniture',
    subtitle: 'Comfort meets modern design',
    poster:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    cta: 'Shop Home',
    category: 'furniture',
  },
];

export default function VideoShowcase({ onSelectCategory }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const prevVideo = () =>
    setActiveIndex((i) => (i - 1 + VIDEOS.length) % VIDEOS.length);
  const nextVideo = () => setActiveIndex((i) => (i + 1) % VIDEOS.length);
  const goToVideo = (i) => setActiveIndex(i);

  const video = VIDEOS[activeIndex];

  return (
    <section className="video-showcase" aria-label="Promotional videos">
      <div className="video-hero">
        <motion.div
          className="video-hero-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <button
          type="button"
          className="video-nav video-nav-prev"
          aria-label="Previous video"
          onClick={(e) => {
            e.stopPropagation();
            prevVideo();
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="nav-icon">&#10094;</span>
        </button>
        <div className="video-hero-content">
          <motion.h2
            className="video-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {video.title}
          </motion.h2>
          <motion.p
            className="video-subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            {video.subtitle}
          </motion.p>
          <motion.button
            type="button"
            className="video-cta"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectCategory(video.category)}
          >
            {video.cta}
          </motion.button>
        </div>
        <button
          type="button"
          className="video-nav video-nav-next"
          aria-label="Next video"
          onClick={(e) => {
            e.stopPropagation();
            nextVideo();
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="nav-icon">&#10095;</span>
        </button>
        <div className="video-dots">
          {VIDEOS.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`video-dot ${index === activeIndex ? 'active' : ''}`}
              aria-label={`Video ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={(e) => {
                e.stopPropagation();
                goToVideo(index);
              }}
            />
          ))}
        </div>
      </div>

      <div className="video-grid">
        {VIDEOS.map((item) => (
          <motion.div
            key={item.id}
            className={`video-card ${item.id === video.id ? 'active' : ''}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + VIDEOS.indexOf(item) * 0.08, duration: 0.5 }}
            whileHover={{ y: -6 }}
            onClick={() => {
              setActiveIndex(VIDEOS.indexOf(item));
              onSelectCategory(item.category);
            }}
          >
            <div className="video-card-wrap">
              <div className="video-card-poster">
                <img src={item.poster} alt={item.title} loading="lazy" />
                <div className="video-play-overlay">▶</div>
              </div>
              <div className="video-card-info">
                <h3>{item.title}</h3>
                <p>{item.subtitle}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
