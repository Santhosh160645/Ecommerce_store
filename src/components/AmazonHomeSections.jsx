import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCategoryLabel } from '../api';

const HERO_SLIDES = [
  {
    id: 'deals',
    eyebrow: 'Great Deals Event',
    title: 'Up to 40% off across top categories',
    subtitle: 'Discover trending electronics, home essentials, fashion, and beauty with fast delivery.',
    cta: 'Shop Today’s Deals',
    action: { type: 'deals' },
    gradient: 'linear-gradient(135deg, #131921 0%, #232f3e 52%, #0f5b6e 100%)',
  },
  {
    id: 'electronics',
    eyebrow: 'Tech & Gadgets',
    title: 'Upgrade your setup with Laptops & Smartphones',
    subtitle: 'Compare specs, read verified customer reviews, and find top-rated devices.',
    cta: 'Explore Laptops',
    action: { type: 'category', value: 'laptops' },
    gradient: 'linear-gradient(135deg, #1e293b 0%, #312e81 55%, #0284c7 100%)',
  },
  {
    id: 'home',
    eyebrow: 'Home & Living',
    title: 'Refresh your space with Furniture & Decor',
    subtitle: 'Curated modern furniture, lighting, and kitchen picks delivered to your doorstep.',
    cta: 'Browse Furniture',
    action: { type: 'category', value: 'furniture' },
    gradient: 'linear-gradient(135deg, #27272a 0%, #7c2d12 58%, #d97706 100%)',
  },
];

export default function AmazonHomeSections({
  products,
  onSelectCategory,
  onShowDeals,
  onShowTopRated,
}) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  if (!products.length) return null;

  const slide = HERO_SLIDES[slideIdx];

  const handleSlideAction = (action) => {
    if (action.type === 'deals') onShowDeals();
    if (action.type === 'category') onSelectCategory(action.value);
  };

  const pickByCategories = (cats, limit = 4) =>
    products.filter((p) => cats.includes(p.category)).slice(0, limit);

  const techPicks = pickByCategories(['laptops', 'smartphones', 'tablets', 'mobile-accessories'], 4);
  const homePicks = pickByCategories(['furniture', 'home-decoration', 'kitchen-accessories'], 4);
  const stylePicks = pickByCategories(['mens-watches', 'womens-bags', 'sunglasses', 'fragrances'], 4);
  const dealProducts = [...products]
    .filter((p) => p.discountPercentage > 0)
    .sort((a, b) => b.discountPercentage - a.discountPercentage)
    .slice(0, 10);

  const quadBoxes = [
    {
      title: 'Electronics & Tech Upgrades',
      items: techPicks,
      linkText: 'See all laptops',
      onClick: () => onSelectCategory('laptops'),
    },
    {
      title: 'Revamp your home in style',
      items: homePicks,
      linkText: 'Explore furniture',
      onClick: () => onSelectCategory('furniture'),
    },
    {
      title: 'Fashion, Watches & Fragrances',
      items: stylePicks,
      linkText: 'Browse fragrances',
      onClick: () => onSelectCategory('fragrances'),
    },
    {
      title: 'Highest-rated customer picks',
      items: [...products].sort((a, b) => b.rating - a.rating).slice(0, 4),
      linkText: 'View top rated',
      onClick: onShowTopRated,
    },
  ];

  return (
    <section className="amz-home-showcase" aria-label="Featured collections">
      <div className="amz-hero" style={{ background: slide.gradient }}>
        <button
          type="button"
          className="amz-hero-arrow left"
          aria-label="Previous banner"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        >
          ‹
        </button>
        <div className="amz-hero-inner">
          <span className="amz-hero-eyebrow">{slide.eyebrow}</span>
          <h1>{slide.title}</h1>
          <p>{slide.subtitle}</p>
          <button
            type="button"
            className="amz-btn-primary"
            onClick={() => handleSlideAction(slide.action)}
          >
            {slide.cta}
          </button>
        </div>
        <button
          type="button"
          className="amz-hero-arrow right"
          aria-label="Next banner"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
        >
          ›
        </button>
        <div className="amz-hero-dots">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={idx === slideIdx ? 'active' : ''}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
            />
          ))}
        </div>
      </div>

      <div className="amz-quad-grid">
        {quadBoxes.map((box) => (
          <div className="amz-quad-card" key={box.title}>
            <h2>{box.title}</h2>
            <div className="amz-quad-items">
              {box.items.map((item) => (
                <Link to={`/product/${item.id}`} className="amz-quad-tile" key={item.id}>
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <span>{formatCategoryLabel(item.category)}</span>
                </Link>
              ))}
            </div>
            <button type="button" className="amz-link" onClick={box.onClick}>
              {box.linkText}
            </button>
          </div>
        ))}
      </div>

      {dealProducts.length > 0 && (
        <div className="amz-deals-strip">
          <div className="amz-strip-head">
            <h2>Today’s Deals</h2>
            <button type="button" className="amz-link" onClick={onShowDeals}>
              See all deals
            </button>
          </div>
          <div className="amz-deals-scroller">
            {dealProducts.map((item) => (
              <Link to={`/product/${item.id}`} className="amz-deal-card" key={item.id}>
                <div className="amz-deal-img">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <div className="amz-deal-badges">
                  <span className="amz-deal-pct">{item.discountPercentage}% off</span>
                  <span className="amz-deal-label">Limited time deal</span>
                </div>
                <div className="amz-deal-price">
                  <strong>₹{item.price.toLocaleString('en-IN')}</strong>
                  {item.oldPrice > item.price && (
                    <s>₹{item.oldPrice.toLocaleString('en-IN')}</s>
                  )}
                </div>
                <p className="amz-deal-title">{item.name}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
