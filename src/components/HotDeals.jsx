import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const DEAL_TYPES = [
  {
    id: 'flash-deals',
    title: 'Flash Deals',
    subtitle: 'Limited-time offers ending soon',
    gradient: 'linear-gradient(135deg, #1e293b 0%, #475569 60%, #0284c7 100%)',
    cta: 'Shop Flash Deals',
  },
  {
    id: 'deal-of-day',
    title: "Today's Deal",
    subtitle: 'One incredible offer every day',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #3b82f6 100%)',
    cta: "See Today's Deal",
  },
  {
    id: 'weekend-sale',
    title: 'Weekend Sale',
    subtitle: 'Big discounts this weekend only',
    gradient: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 55%, #a855f7 100%)',
    cta: 'Shop Weekend Sale',
  },
];

export default function HotDeals({ products, onSelectCategory, onShowDeals }) {
  const dealProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.discountPercentage > 0)
        .sort((a, b) => b.discountPercentage - a.discountPercentage)
        .slice(0, 12),
    [products]
  );

  const dealByCategories = (cats, limit = 4) =>
    products.filter((p) => cats.includes(p.category)).slice(0, limit);

  const sections = [
    {
      id: 'electronics',
      title: 'Electronics Hot Deals',
      items: dealByCategories(['laptops', 'smartphones', 'tablets'], 4),
      linkText: 'See all electronics',
      onClick: () => onSelectCategory('laptops'),
    },
    {
      id: 'home',
      title: 'Home & Living Hot Deals',
      items: dealByCategories(['furniture', 'home-decoration', 'kitchen-accessories'], 4),
      linkText: 'Explore home deals',
      onClick: () => onSelectCategory('furniture'),
    },
    {
      id: 'fashion',
      title: 'Fashion & Lifestyle Hot Deals',
      items: dealByCategories(['mens-watches', 'womens-bags', 'sunglasses', 'fragrances'], 4),
      linkText: 'Browse fashion deals',
      onClick: () => onSelectCategory('fashion'),
    },
    {
      id: 'all-deals',
      title: 'All Hot Deals',
      items: dealProducts,
      linkText: 'View all deals',
      onClick: onShowDeals,
    },
  ];

  return (
    <section className="hot-deals" aria-label="Hot deals sections">
      <div className="hot-deals-slider">
        <motion.div
          className="hot-deals-slide"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          style={{ background: DEAL_TYPES[0].gradient }}
        >
          <div className="hot-deals-slide-content">
            <span className="hot-deals-eyebrow">{DEAL_TYPES[0].title}</span>
            <h2>{DEAL_TYPES[0].subtitle}</h2>
            <button
              type="button"
              className="hot-deals-cta"
              onClick={onShowDeals}
            >
              {DEAL_TYPES[0].cta}
            </button>
          </div>
        </motion.div>
        {DEAL_TYPES.slice(1).map((deal) => (
          <motion.div
            key={deal.id}
            className="hot-deals-slide hidden"
            style={{ background: deal.gradient }}
          />
        ))}
      </div>

      <div className="hot-deals-grid">
        {sections.map((section) => (
          <div
            key={section.id}
            className="hot-deals-card"
            whileHover={{ y: -6 }}
          >
            <div className="hot-deals-card-body">
              <h3 className="hot-deals-card-title">{section.title}</h3>
              <div className="hot-deals-items">
                {section.items.map((item) => (
                  <Link
                    to={`/product/${item.id}`}
                    className="hot-deals-item-link"
                    key={item.id}
                  >
                    <div className="hot-deals-item-img">
                      <img src={item.image} alt={item.name} loading="lazy" />
                      {item.discountPercentage > 0 && (
                        <span className="hot-deals-badge">
                          {item.discountPercentage}% off
                        </span>
                      )}
                    </div>
                    <p className="hot-deals-item-name">{item.name}</p>
                    <div className="hot-deals-item-price">
                      <span className="hot-deals-item-current">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                      {item.oldPrice > item.price && (
                        <span className="hot-deals-item-old">
                          ₹{item.oldPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
              <button
                type="button"
                className="hot-deals-card-link"
                onClick={section.onClick}
              >
                {section.linkText} →
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
