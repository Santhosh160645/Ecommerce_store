export default function CustomerService({ user, onNavigate, onGoOrders }) {
  const topics = [
    {
      title: 'Your Orders',
      desc: 'Track packages, view order items, and check delivery status.',
      actionLabel: user ? 'View your orders' : 'Sign in to view orders',
      onClick: onGoOrders,
    },
    {
      title: 'Returns & Refunds',
      desc: 'Review product return windows and warranty coverage listed on each item page.',
      actionLabel: 'Browse products',
      onClick: () => onNavigate('home'),
    },
    {
      title: 'Account & Security',
      desc: 'Update your full name or change your account password anytime.',
      actionLabel: user ? 'Manage your account' : 'Sign in',
      onClick: () => onNavigate(user ? 'profile' : 'login'),
    },
    {
      title: 'Delivery & Shipping',
      desc: 'Free delivery availability and dispatch estimates appear directly in the Buy Box.',
      actionLabel: 'Shop Today’s Deals',
      onClick: () => onNavigate('home'),
    },
  ];

  return (
    <section className="amz-help-page">
      <div className="amz-help-hero">
        <h1>Hello{user ? `, ${user.name.split(' ')[0]}` : ''}. What can we help you with?</h1>
        <p>Quick access to your orders, account settings, shipping policies, and support.</p>
      </div>
      <div className="amz-help-grid">
        {topics.map((topic) => (
          <div className="amz-help-card" key={topic.title}>
            <h2>{topic.title}</h2>
            <p>{topic.desc}</p>
            <button type="button" className="amz-link" onClick={topic.onClick}>
              {topic.actionLabel}
            </button>
          </div>
        ))}
      </div>
      <div className="amz-help-contact">
        <h3>Need direct assistance?</h3>
        <p>Email: support@shophub.example · Phone: +91 98765 43210 (Mon–Sat, 9 AM – 8 PM IST)</p>
      </div>
    </section>
  );
}
