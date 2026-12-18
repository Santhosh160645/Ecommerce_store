import { useState } from 'react';

export default function CustomerService({ user, onNavigate, onGoOrders }) {
  const [orderId, setOrderId] = useState('');
  const [trackMessage, setTrackMessage] = useState(null);

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (orderId.trim()) {
      setTrackMessage(`Tracking order: ${orderId.trim()}`);
      // Here you would typically call an API to track the order
    }
  };

  const handleContactSupport = () => {
    if (onNavigate) onNavigate('help');
  };

  const quickHelpItems = [
    {
      title: 'Your Orders',
      desc: 'Track packages, view order items, and check delivery status.',
      action: onGoOrders,
    },
    {
      title: 'Returns & Refunds',
      desc: 'Review return windows, start a return, and check refund status.',
      action: () => onNavigate('help'),
    },
    {
      title: 'Account & Security',
      desc: 'Update your name, change password, and manage login settings.',
      action: () => onNavigate(user ? 'profile' : 'login'),
    },
    {
      title: 'Delivery & Shipping',
      desc: 'Shipping rates, delivery estimates, and address management.',
      action: () => onNavigate('help'),
    },
  ];

  const faqs = [
    { q: 'How do I cancel an order?', a: 'Go to Your Orders, find the order, and click Cancel Items if the order hasn\'t shipped yet.' },
    { q: 'When will I receive my refund?', a: 'Refunds are processed within 5-10 business days after we receive the returned item, depending on your payment method.' },
    { q: 'How can I change my address?', a: 'Go to Your Account > Address Book to add, edit, or remove addresses. You can also update during checkout.' },
    { q: 'What payment methods are available?', a: 'We accept UPI, Visa, Mastercard, RuPay, Net Banking, and Cash on Delivery (COD).' },
  ];

  return (
    <section className="amz-help-page">
      {/* Hero Section */}
      <div className="amz-help-hero">
        <h1>Hello! How can we help?</h1>
        <p>Your ShopHub support center</p>
        <form className="amz-help-search" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            placeholder="Search orders, refunds, delivery..."
            aria-label="Search help topics"
          />
          <button type="submit" aria-label="Search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.8-3.8" />
            </svg>
          </button>
        </form>
      </div>

      {/* Quick Help Section */}
      <div className="amz-help-section">
        <h2 className="amz-section-title">Quick Help</h2>
        <div className="amz-help-grid">
          {quickHelpItems.map((item) => (
            <div key={item.title} className="amz-help-card">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <button type="button" className="amz-explore-link" onClick={item.action}>
                Explore help <span aria-hidden="true">→</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Track Your Order */}
      <div className="amz-help-section amz-track-section">
        <h2 className="amz-section-title">Track Your Order</h2>
        <p className="amz-track-desc">Enter your order ID to check delivery progress.</p>
        <form className="amz-track-form" onSubmit={handleTrackOrder}>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter order ID"
            aria-label="Order ID"
            required
          />
          <button type="submit" className="amz-btn-primary">Track Order</button>
        </form>
        {trackMessage && <p className="amz-track-message">{trackMessage}</p>}
      </div>

      {/* Frequently Asked Questions */}
      <div className="amz-help-section">
        <h2 className="amz-section-title">Frequently Asked Questions</h2>
        <div className="amz-faq-list">
          {faqs.map((faq, index) => (
            <details key={index} className="amz-faq-item">
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <div className="amz-help-section amz-contact-section">
        <h2 className="amz-section-title">Still need help?</h2>
        <p className="amz-contact-desc">We&apos;re here to help</p>
        <p className="amz-contact-desc">Contact our ShopHub support team.</p>
        <button type="button" className="amz-btn-primary" onClick={handleContactSupport}>
          Contact Support <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}