import { useState, useEffect, useMemo } from 'react';
import DealCard from './DealCard';
import ProductCarousel from './ProductCarousel';

function ShoppingBagIcon() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <path d="M52 78h96l-11 87c-1 8-8 14-16 14H79c-8 0-15-6-16-14Z" fill="currentColor" />
      <path d="M74 78V56c0-16 13-29 26-29s26 13 26 29v22" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />
      <path d="M82 100h36v38c0 6-5 11-11 11H93c-6 0-11-5-11-11Z" fill="#fff" opacity=".38" />
      <path d="M52 78h96" stroke="rgba(255,255,255,.65)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function GiftBox() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <rect x="18" y="48" width="84" height="60" rx="8" fill="#fff" />
      <rect x="10" y="36" width="100" height="20" rx="8" fill="#ffd166" />
      <path d="M60 36v72M18 66h84" stroke="#7c3aed" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="30" r="10" fill="#fff" opacity=".9" />
    </svg>
  );
}

function HeadphonesIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="M22 58v-12a28 28 0 0 1 56 0v12" fill="none" stroke="#7c3aed" strokeWidth="9" strokeLinecap="round" />
      <rect x="14" y="54" width="20" height="34" rx="10" fill="#a855f7" />
      <rect x="66" y="54" width="20" height="34" rx="10" fill="#a855f7" />
      <path d="M24 62h16M60 62h16" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

function SmartwatchIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <rect x="32" y="18" width="36" height="64" rx="12" fill="#1f2937" />
      <rect x="38" y="26" width="24" height="40" rx="8" fill="#ffd166" />
      <path d="M26 34h-8v24h8M74 34h8v24h-8" stroke="#7c3aed" strokeWidth="8" strokeLinecap="round" />
      <circle cx="50" cy="46" r="5" fill="#fff" />
    </svg>
  );
}

function EarbudsIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d="M38 78c-12 0-20-9-20-21 0-13 11-23 24-23s24 10 24 23c0 12-8 21-20 21l-8-6-8 6Z" fill="#a855f7" />
      <circle cx="50" cy="50" r="8" fill="#ffd166" />
      <path d="M50 27v-8" stroke="#7c3aed" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <rect x="32" y="10" width="36" height="80" rx="10" fill="#1f2937" />
      <rect x="38" y="18" width="24" height="56" rx="6" fill="#ffd166" />
      <circle cx="50" cy="78" r="4" fill="#fff" />
    </svg>
  );
}

export default function HomeSections({
  products,
  onSelectCategory,
  onShowDeals,
  onShowTopRated,
  onAddToCart,
  onBuyNow,
}) {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const readWishlist = () => {
      try {
        const parsed = JSON.parse(localStorage.getItem('shophub_wishlist'));
        setWishlist(Array.isArray(parsed) ? parsed : []);
      } catch {
        setWishlist([]);
      }
    };
    readWishlist();

    const handleStorage = () => readWishlist();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleQuickView = (product) => {
    try {
      const parsed = JSON.parse(localStorage.getItem('shophub_recently_viewed') || '[]');
      const filtered = Array.isArray(parsed) ? parsed.filter((p) => p.id !== product.id) : [];
      localStorage.setItem('shophub_recently_viewed', JSON.stringify([product, ...filtered].slice(0, 12)));
    } catch {
      // Ignore storage errors
    }
  };

  const handleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      const next = exists
        ? prev.filter((p) => p.id !== product.id)
        : [product, ...prev].slice(0, 24);
      try {
        localStorage.setItem('shophub_wishlist', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const bestSellers = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  const newArrivals = [...products]
    .slice()
    .sort((a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0))
    .slice(0, 8);

  const recommended = products.slice(0, 8);

  const maxDiscount = useMemo(() => {
    const discounts = products
      .map((p) => Number(p.discountPercentage) || 0)
      .filter((value) => value > 0);
    return discounts.length > 0 ? Math.max(...discounts) : 0;
  }, [products]);

  const bannerProduct = useMemo(() => {
    return products.find(
      (p) => p.category === 'smartphones' && Number(p.discountPercentage) > 0
    ) || null;
  }, [products]);

  const featuredProducts = useMemo(() => {
    const flagged = products.filter((p) => p.isFeatured);
    const source = flagged.length > 0 ? flagged : products;
    return [...source]
      .sort(
        (a, b) =>
          Number(Boolean(b.bestSeller)) - Number(Boolean(a.bestSeller)) ||
          (Number(b.rating) || 0) - (Number(a.rating) || 0)
      )
      .slice(0, 8);
  }, [products]);

  const trendingDeals = useMemo(() => {
    return [...products]
      .filter((p) => Number(p.discountPercentage) > 0)
      .sort(
        (a, b) =>
          Number(b.discountPercentage) - Number(a.discountPercentage) ||
          (Number(b.purchaseCount) || 0) - (Number(a.purchaseCount) || 0)
      )
      .slice(0, 8);
  }, [products]);

  const wishlistIds = useMemo(() => wishlist.map((p) => p.id), [wishlist]);

  const renderDealCard = (product) => (
    <DealCard product={product} onAddToCart={onAddToCart} />
  );

  return (
    <div className="homepage-sections">
      {/* Featured Products */}
      <section className="hp-section" aria-label="Featured products">
        <div className="hp-section-head">
          <h2>⭐ Featured Products</h2>
          <button type="button" className="hp-link" onClick={() => onSelectCategory?.('All')}>
            View all <span aria-hidden="true">→</span>
          </button>
        </div>
        <ProductCarousel
          items={featuredProducts}
          variant="multi"
          autoSpeed={4000}
          renderCard={(product) => (
            <DealCard product={product} onAddToCart={onAddToCart} />
          )}
          showBuyNow
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onQuickView={handleQuickView}
          onWishlist={handleWishlist}
          wishlistIds={wishlistIds}
          emptyTitle="No featured products yet"
          emptyText="Check back soon for featured picks."
          ariaLabel="Featured products carousel"
        />
      </section>

      {/* Trending Deals */}
      <section className="hp-section" aria-label="Trending deals">
        <div className="hp-section-head">
          <h2>🔥 Trending Deals</h2>
          <button type="button" className="hp-link" onClick={onShowDeals}>
            See all deals <span aria-hidden="true">→</span>
          </button>
        </div>
        <ProductCarousel
          items={trendingDeals}
          variant="multi"
          autoSpeed={3500}
          renderCard={(product) => (
            <DealCard product={product} onAddToCart={onAddToCart} />
          )}
          showBuyNow
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onQuickView={handleQuickView}
          onWishlist={handleWishlist}
          wishlistIds={wishlistIds}
          emptyTitle="No deals right now"
          emptyText="Check back later for discounted products."
          ariaLabel="Trending deals carousel"
        />
      </section>

      {/* Best Sellers */}
      <section className="hp-section" aria-label="Best sellers">
        <div className="hp-section-head">
          <h2>⭐ Best Sellers</h2>
          <button type="button" className="hp-link" onClick={onShowTopRated}>
            View top rated <span aria-hidden="true">→</span>
          </button>
        </div>
        <ProductCarousel
          items={bestSellers}
          variant="multi"
          autoSpeed={4500}
          renderCard={renderDealCard}
          showBuyNow
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onQuickView={handleQuickView}
          onWishlist={handleWishlist}
          wishlistIds={wishlistIds}
          emptyTitle="No best sellers yet"
          emptyText="Check back soon for top-rated products."
          ariaLabel="Best sellers carousel"
        />
      </section>

      {/* Newly Added Products */}
      <section className="hp-section" aria-label="Newly added products">
        <div className="hp-section-head">
          <h2>🆕 Newly Added</h2>
          <button type="button" className="hp-link" onClick={() => onSelectCategory?.('All')}>
            View all <span aria-hidden="true">→</span>
          </button>
        </div>
        <ProductCarousel
          items={newArrivals}
          variant="multi"
          autoSpeed={5000}
          renderCard={renderDealCard}
          showBuyNow
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onQuickView={handleQuickView}
          onWishlist={handleWishlist}
          wishlistIds={wishlistIds}
          emptyTitle="No new arrivals yet"
          emptyText="Check back soon for the latest products."
          ariaLabel="Newly added products carousel"
        />
      </section>

      {/* Recommended Products */}
      <section className="hp-section" aria-label="Recommended products">
        <div className="hp-section-head">
          <h2>💡 Recommended for You</h2>
          <button type="button" className="hp-link" onClick={() => onSelectCategory?.('All')}>
            See all <span aria-hidden="true">→</span>
          </button>
        </div>
        <ProductCarousel
          items={recommended}
          variant="multi"
          autoSpeed={4000}
          renderCard={renderDealCard}
          showBuyNow
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onQuickView={handleQuickView}
          onWishlist={handleWishlist}
          wishlistIds={wishlistIds}
          emptyTitle="No recommendations yet"
          emptyText="Check back soon for personalized picks."
          ariaLabel="Recommended products carousel"
        />
      </section>

      {/* Deals Promo Banner */}
      <section className="hp-promo-banner" aria-labelledby="flash-promo-title">
        <div className="hp-promo-bg" aria-hidden="true">
          <span className="hp-promo-orb hp-promo-orb-1" />
          <span className="hp-promo-orb hp-promo-orb-2" />
        </div>

        <div className="hp-promo-content">
          <span className="hp-promo-label">
            <span aria-hidden="true">⚡</span> FLASH SALE
            <span className="hp-promo-label-sep">·</span> LIMITED TIME OFFER
          </span>
          <h2 id="flash-promo-title">Big Savings Are Here!</h2>
          <p className="hp-promo-offer">
            {maxDiscount > 0 ? (
              <>
                Up to <span>{maxDiscount}%</span> OFF
              </>
            ) : (
              'Limited-time deals'
            )}
          </p>
          <p className="hp-promo-text">
            Grab exciting deals on electronics, gadgets and more.
          </p>
          <button type="button" className="hp-promo-btn" onClick={onShowDeals}>
            Shop Deals <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="hp-promo-visual" role="group" aria-label="Flash sale product visuals">
          <div className="hp-promo-bag-wrap" aria-hidden="true">
            <ShoppingBagIcon />
          </div>
          <div className="hp-promo-gift hp-promo-gift-1" aria-hidden="true">
            <GiftBox />
          </div>
          <div className="hp-promo-gift hp-promo-gift-2" aria-hidden="true">
            <GiftBox />
          </div>

          <div className="hp-promo-product hp-promo-phone">
            {bannerProduct ? (
              <>
                <img
                  src={bannerProduct.image || bannerProduct.imageUrl}
                  alt={bannerProduct.name}
                />
                <span className="hp-promo-product-badge">
                  -{Math.round(Number(bannerProduct.discountPercentage) || 0)}%
                </span>
              </>
            ) : (
              <span className="hp-promo-phone-icon" aria-hidden="true">
                <PhoneIcon />
              </span>
            )}
            <span className="hp-promo-product-name">
              {bannerProduct ? bannerProduct.name : 'Smartphone'}
            </span>
          </div>

          <div className="hp-promo-product hp-promo-headphones">
            <span className="hp-promo-product-icon" aria-hidden="true">
              <HeadphonesIcon />
            </span>
            <span className="hp-promo-product-name">Headphones</span>
          </div>

          <div className="hp-promo-product hp-promo-watch">
            <span className="hp-promo-product-icon" aria-hidden="true">
              <SmartwatchIcon />
            </span>
            <span className="hp-promo-product-name">Smartwatch</span>
          </div>

          <div className="hp-promo-product hp-promo-earbuds">
            <span className="hp-promo-product-icon" aria-hidden="true">
              <EarbudsIcon />
            </span>
            <span className="hp-promo-product-name">Earbuds</span>
          </div>

          <span className="hp-promo-tag hp-promo-tag-1" aria-hidden="true">SALE</span>
          <span className="hp-promo-tag hp-promo-tag-2" aria-hidden="true">
            {maxDiscount > 0 ? `Up to ${maxDiscount}%` : 'FLASH DEAL'}
          </span>
          <span className="hp-promo-spark hp-promo-spark-1" aria-hidden="true">✦</span>
          <span className="hp-promo-spark hp-promo-spark-2" aria-hidden="true">✧</span>
          <span className="hp-promo-spark hp-promo-spark-3" aria-hidden="true">✦</span>
        </div>
      </section>
    </div>
  );
}