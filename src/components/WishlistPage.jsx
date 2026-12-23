import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LaptopCard from './LaptopCard';
import { loadWishlist, removeWishlistItem } from '../wishlist';

export default function WishlistPage({ user, products, onAdd, onBuyNow, onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    loadWishlist(user, products)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.phone, products]);

  const handleRemove = async (product) => {
    try {
      const result = await removeWishlistItem(product.id, user, items, () =>
        onNotify?.('Removed locally. Account sync is unavailable until the wishlist database migration is applied.', 'warning')
      );
      setItems(result.items);
      onNotify?.(
        result.synced ? 'Removed from wishlist.' : 'Removed locally. Account sync is unavailable until the wishlist database migration is applied.',
        result.synced ? 'info' : 'warning'
      );
    } catch (error) {
      onNotify?.(error.message, 'danger');
    }
  };

  return (
    <div className="wishlist-page">
      <div className="wishlist-page-head">
        <div>
          <h1>Your Wishlist</h1>
          <p>
            {items.length} {items.length === 1 ? 'product' : 'products'} saved for later.
          </p>
        </div>
        <Link className="amz-btn-primary wishlist-page-link" to="/all-products">
          Continue shopping
        </Link>
      </div>

      {loading ? (
        <p className="catalog-message">Loading your wishlist...</p>
      ) : items.length === 0 ? (
        <div className="wishlist-empty" role="status">
          <span className="wishlist-empty-icon" aria-hidden="true">♥️</span>
          <h2>Your wishlist is empty. Start adding products you love!</h2>
          <p>Save laptops, accessories and deals for quick access whenever you&apos;re ready to buy.</p>
          <Link className="amz-btn-primary" to="/all-products">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {items.map((product) => (
            <LaptopCard
              key={product.id}
              laptop={product}
              onAdd={onAdd}
              onBuyNow={onBuyNow}
              onRemoveFromWishlist={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}