import { Link } from 'react-router-dom';

export default function CartPage({ items, onChangeQty, onRemove, onCheckout, loggedIn }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="cart-page">
      <div className="cart-page-head">
        <div>
          <h1>Shopping Cart ({count})</h1>
          <p>Review your items and proceed to checkout.</p>
        </div>
        <Link className="amz-btn-secondary cart-page-back" to="/all-products">
          Continue shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="amz-cart-empty-box">
          <p className="cart-empty">Your ShopHub Cart is empty.</p>
          <Link className="amz-btn-primary" to="/all-products">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="cart-page-layout">
          <div className="amz-cart-items">
            {items.map((item) => (
              <div className="cart-line" key={item.id}>
                <Link to={`/product/${item.id}`}>
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className="cart-info">
                  <Link to={`/product/${item.id}`} className="amz-cart-title">
                    {item.brand ? `${item.brand} ` : ''}
                    {item.name}
                  </Link>
                  <div className="amz-cart-stock">
                    {(item.stock ?? 0) > 0 ? 'In stock' : 'Out of stock'}
                  </div>
                  <div className="amz-cart-price">₹{item.price.toLocaleString('en-IN')}</div>
                  <div className="qty">
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.id, 1)}
                      aria-label="Increase quantity"
                      disabled={item.quantity >= item.stock}
                    >
                      +
                    </button>
                    <button type="button" className="link-btn remove" onClick={() => onRemove(item.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="cart-page-summary">
            <h2>Order Summary</h2>
            <div className="cart-total">
              <span>Subtotal ({count} {count === 1 ? 'item' : 'items'}):</span>
              <strong>₹{total.toLocaleString('en-IN')}</strong>
            </div>
            <p className="cart-page-note">
              Delivery charges and any applicable offers will be calculated at checkout.
            </p>
            <button type="button" className="amz-btn-primary full" onClick={onCheckout}>
              {loggedIn ? 'Proceed to Buy' : 'Sign in to Proceed to Buy'}
            </button>
            <Link className="cart-page-continue" to="/all-products">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}