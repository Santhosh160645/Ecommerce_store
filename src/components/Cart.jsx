import { Link } from 'react-router-dom';

export default function Cart({ items, onChangeQty, onRemove, onClose, onCheckout, loggedIn }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="overlay" onClick={onClose}></div>
      <aside className="cart-panel amz-cart-drawer" aria-label="Shopping Cart">
        <div className="cart-head">
          <h2>Shopping Cart ({count})</h2>
          <button type="button" className="link-btn" onClick={onClose} aria-label="Close cart">
            ✕ Close
          </button>
        </div>

        {items.length > 0 && (
          <div className="amz-cart-summary-top">
            <div className="amz-cart-free">
              ✓ Your order is eligible for <strong>FREE Delivery</strong>.
            </div>
            <div className="cart-total">
              <span>Subtotal ({count} {count === 1 ? 'item' : 'items'}):</span>
              <strong>₹{total.toLocaleString('en-IN')}</strong>
            </div>
            <button type="button" className="amz-btn-primary full" onClick={onCheckout}>
              {loggedIn ? 'Proceed to Buy' : 'Sign in to Proceed to Buy'}
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="amz-cart-empty-box">
            <p className="cart-empty">Your ShopHub Cart is empty.</p>
            <button type="button" className="amz-btn-primary" onClick={onClose}>
              Continue shopping
            </button>
          </div>
        ) : (
          <div className="amz-cart-items">
            {items.map((item) => (
              <div className="cart-line" key={item.id}>
                <Link to={`/product/${item.id}`} onClick={onClose}>
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className="cart-info">
                  <Link to={`/product/${item.id}`} onClick={onClose} className="amz-cart-title">
                    {item.brand ? `${item.brand} ` : ''}{item.name}
                  </Link>
                  <div className="amz-cart-stock">
                    {(item.stock ?? 0) > 0 ? 'In stock' : 'Out of stock'}
                  </div>
                  <div className="amz-cart-price">₹{item.price.toLocaleString('en-IN')}</div>
                  <div className="qty">
                    <button type="button" onClick={() => onChangeQty(item.id, -1)} aria-label="Decrease quantity">−</button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.id, 1)}
                      aria-label="Increase quantity"
                      disabled={item.quantity >= item.stock}
                    >+</button>
                    <button type="button" className="link-btn remove" onClick={() => onRemove(item.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </>
  );
}
