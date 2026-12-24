import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchOrders } from '../api';

export default function OrderConfirmationPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    (async () => {
      try {
        const data = await fetchOrders(user.phone);
        const found = (data.orders || []).find((o) => String(o.id) === String(id));
        setOrder(found || null);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, id, navigate]);

  if (loading) return <div className="catalog-message">Loading order...</div>;

  return (
    <div className="cart-page">
      <div className="cart-page-head">
        <div>
          <h1>Order Confirmed 🎉</h1>
          <p>Thank you for your purchase. Your order has been placed successfully.</p>
        </div>
      </div>

      {order ? (
        <div className="cart-page-layout">
          <div className="amz-cart-items">
            <div style={{ padding: 16 }}>
              <p><strong>Order ID:</strong> {order.id}</p>
              <p><strong>Status:</strong> {order.status}</p>
              <p><strong>Date:</strong> {order.date ? new Date(order.date).toLocaleString() : ''}</p>
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="cart-line">
                  <div className="cart-info">
                    <span className="amz-cart-title">{item.name}</span>
                    <div className="amz-cart-price">₹{item.price.toLocaleString('en-IN')} × {item.quantity}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <aside className="cart-page-summary">
            <h2>Order Total</h2>
            <div className="cart-total">
              <span>Total:</span>
              <strong>₹{Number(order.total).toLocaleString('en-IN')}</strong>
            </div>
            <Link className="amz-btn-primary full" to="/all-products" style={{ marginTop: 12, display: 'inline-block' }}>
              Continue Shopping
            </Link>
            <Link className="cart-page-continue" to="/profile" style={{ marginTop: 8, display: 'block' }}>
              View all orders
            </Link>
          </aside>
        </div>
      ) : (
        <div className="catalog-message">
          Order not found. <Link to="/profile">Go to your orders</Link>
        </div>
      )}
    </div>
  );
}
