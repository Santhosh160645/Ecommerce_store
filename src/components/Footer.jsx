const CURRENT_YEAR = 2026;

export default function Footer({ onNavigate, onQuickCollection, onGoOrders }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const email = e.currentTarget.querySelector('input[type="email"]').value;
    if (email) {
      alert(`Subscribed ${email} to ShopHub updates!`);
      e.currentTarget.reset();
    }
  };

  return (
    <footer className="footer amz-footer">
      {/* Back to top strip */}
      <div className="amz-back-to-top-strip">
        <button type="button" className="amz-back-to-top-btn" onClick={scrollToTop}>
          Back to top ↑
        </button>
      </div>

      {/* Main footer - 4 columns */}
      <div className="footer-content">
        <div className="footer-col">
          <h3>Get to Know Us</h3>
          <ul className="footer-links">
            <li><button type="button" className="amz-footer-link" onClick={() => onQuickCollection?.('all')}>About ShopHub</button></li>
            <li><button type="button" className="amz-footer-link">Careers</button></li>
            <li><button type="button" className="amz-footer-link">Our Story</button></li>
            <li><button type="button" className="amz-footer-link" onClick={() => onNavigate?.('help')}>Contact Us</button></li>
            <li><button type="button" className="amz-footer-link">Blog</button></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Connect with Us</h3>
          <ul className="footer-links footer-social">
            <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="amz-footer-link">Facebook</a></li>
            <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="amz-footer-link">Instagram</a></li>
            <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="amz-footer-link">LinkedIn</a></li>
            <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="amz-footer-link">YouTube</a></li>
            <li><a href="https://x.com" target="_blank" rel="noopener noreferrer" className="amz-footer-link">X (Twitter)</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Make Money with Us</h3>
          <ul className="footer-links">
            <li><button type="button" className="amz-footer-link" onClick={() => onNavigate?.('seller')}>Sell on ShopHub</button></li>
            <li><button type="button" className="amz-footer-link" onClick={() => onNavigate?.('seller')}>Become a Seller</button></li>
            <li><button type="button" className="amz-footer-link">Affiliate Program</button></li>
            <li><button type="button" className="amz-footer-link">Advertise Products</button></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Customer Service</h3>
          <ul className="footer-links">
            <li><button type="button" className="amz-footer-link" onClick={() => onNavigate?.('profile')}>Your Account</button></li>
            <li><button type="button" className="amz-footer-link" onClick={onGoOrders}>Your Orders</button></li>
            <li><button type="button" className="amz-footer-link">Returns & Refunds</button></li>
            <li><button type="button" className="amz-footer-link">Shipping Information</button></li>
            <li><button type="button" className="amz-footer-link" onClick={() => onNavigate?.('help')}>Help Center</button></li>
          </ul>
        </div>
      </div>

      {/* ShopHub branding */}
      <div className="amz-footer-brand-section">
        <span className="amz-footer-brand">ShopHub.in</span>
        <p className="amz-footer-tagline">Your one-stop destination for everything you love.</p>
      </div>

      {/* Payment methods */}
      <div className="amz-footer-payments">
        <span className="amz-pay-label">We Accept</span>
        <div className="amz-payment-methods">
          <span className="amz-pay-badge">UPI</span>
          <span className="amz-pay-badge">Visa</span>
          <span className="amz-pay-badge">Mastercard</span>
          <span className="amz-pay-badge">RuPay</span>
          <span className="amz-pay-badge">Net Banking</span>
          <span className="amz-pay-badge">COD</span>
        </div>
      </div>

      {/* Newsletter subscription */}
      <div className="amz-footer-newsletter">
        <div className="amz-newsletter-content">
          <h3 className="amz-newsletter-heading">Stay Updated with ShopHub!</h3>
          <p className="amz-newsletter-desc">Get exclusive deals, new arrivals and special offers.</p>
          <form className="amz-newsletter-form" onSubmit={handleSubscribe}>
            <input type="email" placeholder="Enter your email" required />
            <button type="submit" className="amz-newsletter-btn">Subscribe</button>
          </form>
        </div>
      </div>

      {/* Trust and shopping information */}
      <div className="amz-footer-trust">
        <div className="amz-trust-grid">
          <div className="amz-trust-item">
            <span className="amz-trust-icon">🔒</span>
            <span className="amz-trust-text">Secure Payments</span>
          </div>
          <div className="amz-trust-item">
            <span className="amz-trust-icon">🚚</span>
            <span className="amz-trust-text">Fast Delivery</span>
          </div>
          <div className="amz-trust-item">
            <span className="amz-trust-icon">↩️</span>
            <span className="amz-trust-text">Easy Returns</span>
          </div>
          <div className="amz-trust-item">
            <span className="amz-trust-icon">📞</span>
            <span className="amz-trust-text">24/7 Customer Support</span>
          </div>
        </div>
      </div>

      {/* Footer bottom */}
      <div className="footer-bottom">
        <div className="amz-footer-legal">
          <span className="amz-footer-link amz-footer-legal-link">Privacy Policy</span>
          <span className="amz-footer-separator">·</span>
          <span className="amz-footer-link amz-footer-legal-link">Terms & Conditions</span>
          <span className="amz-footer-separator">·</span>
          <span className="amz-footer-link amz-footer-legal-link">Return Policy</span>
        </div>
        <span className="amz-footer-copyright">© {CURRENT_YEAR} ShopHub.in</span>
      </div>
    </footer>
  );
}
