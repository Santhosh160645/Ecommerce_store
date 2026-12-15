export default function Cart({ items, onChangeQty, onRemove, onClose, onCheckout, loggedIn }) {

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <div className="overlay" onClick={onClose}></div>
      <aside className="cart-panel">
        <div className="cart-head">
          <h2>Your cart</h2>
          <button className="link-btn" onClick={onClose}>Close</button>
        </div>
        <button className="btn full" onClick={onCheckout}>
          {loggedIn ? 'Place order' : 'Log in to place order'}
        </button>

        {items.length === 0 ? (
          <p className="cart-empty">Your cart is empty. Add a laptop to get started.</p>
        ) : (
          <>
            {items.map((item) => (
              <div className="cart-line" key={item.id}>
                <img src={item.image} alt="" />
                <div className="cart-info">
                  <strong>{item.brand} {item.name}</strong>
                  <div>₹{item.price.toLocaleString('en-IN')}</div>
                  <div className="qty">
                    <button onClick={() => onChangeQty(item.id, -1)} aria-label="Decrease quantity">−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => onChangeQty(item.id, 1)} aria-label="Increase quantity">+</button>
                    <button className="link-btn remove" onClick={() => onRemove(item.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
            <div className="cart-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString('en-IN')}</strong>
            </div>
          </>
        )}
      </aside>
    </>
  );
}