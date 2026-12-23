import { Link, useNavigate } from 'react-router-dom';

export default function SellerLandingPage() {
  const navigate = useNavigate();

  const benefits = [
    {
      title: 'Reach more customers',
      description: 'List your products to millions of ShopHub shoppers across India.',
    },
    {
      title: 'Manage products easily',
      description: 'Upload, edit, and track inventory from one simple dashboard.',
    },
    {
      title: 'Track business performance',
      description: 'Real-time sales analytics, order tracking, and earnings reports.',
    },
    {
      title: 'Manage orders from one dashboard',
      description: 'Confirm, pack, ship, and mark orders delivered — all in one place.',
    },
    {
      title: 'Grow your online business',
      description: 'Build your brand with a dedicated storefront and customer reviews.',
    },
  ];

  const steps = [
    {
      title: 'Register as a seller',
      description: 'Create your seller account with business details.',
    },
    {
      title: 'Admin review',
      description: 'ShopHub reviews your application and approves your store.',
    },
    {
      title: 'Add your products',
      description: 'Upload products, set prices, and manage inventory.',
    },
    {
      title: "Start selling",
      description: 'Receive orders, ship them, and track your earnings.',
    },
  ];

  const faqs = [
    {
      q: 'Who can sell on ShopHub?',
      a: 'Any individual or registered business with a valid GSTIN, bank account, and contact details can apply to become a seller.',
    },
    {
      q: 'How long does seller approval take?',
      a: 'Applications are typically reviewed within 3-5 business days. You will be notified by email once approved.',
    },
    {
      q: 'What commission does ShopHub charge?',
      a: 'The default platform commission is 10% of each sale. Category-specific rates may apply and are shown in your dashboard.',
    },
    {
      q: 'Can I sell products from multiple categories?',
      a: 'Yes. You can list products across multiple categories once your seller account is approved.',
    },
    {
      q: 'How do I get paid?',
      a: 'Earnings are credited to your seller dashboard after order delivery and can be withdrawn to your linked bank account.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-amber-600">ShopHub</span>
              <span className="text-sm font-semibold text-gray-600">.in</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-amber-600">Log in</Link>
              <button className="bg-amber-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-amber-700">Become a Seller</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium mb-6">
            🚀 Now accepting seller applications
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
            Start Selling on ShopHub
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of sellers growing their business on ShopHub.in. List your products,
            manage orders, and track earnings — all from one seller dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/seller/register')}
              className="bg-amber-600 text-white px-8 py-4 rounded-xl text-lg font-medium hover:bg-amber-700 transition shadow-lg"
            >
              Register as a Seller
            </button>
            <button
              onClick={() => navigate('/seller/login')}
              className="bg-white text-gray-900 border border-gray-300 px-8 py-4 rounded-xl text-lg font-medium hover:bg-gray-50 transition"
            >
              Seller Login
            </button>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why sell on ShopHub?</h2>
            <p className="text-gray-600">Everything you need to run and grow your online business.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, i) => (
              <div key={i} className="p-6 rounded-xl border border-gray-200 bg-gray-50 hover:border-amber-200 transition">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">{['📈','📦','📊','🚚','🌱'][i]}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How selling works</h2>
            <p className="text-gray-600">From registration to your first sale in four simple steps.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center mx-auto mb-4 text-sm font-bold">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50 border-y">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently asked questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button
                  className="w-full flex justify-between items-center px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition"
                >
                  <h3 className="font-bold text-gray-900 text-sm">{faq.q}</h3>
                  <span className="text-amber-600">▾</span>
                </button>
                <div className="px-6 py-4 border-t border-gray-100">
                  <p className="text-gray-600 text-sm leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Ready to start selling?</h2>
          <p className="text-gray-600 mb-8">Join ShopHub.in and grow your business today.</p>
          <button
            onClick={() => navigate('/seller/register')}
            className="bg-amber-600 text-white px-10 py-4 rounded-xl text-xl font-bold hover:bg-amber-700 transition shadow-xl"
          >
            Register Your Store
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-amber-600">ShopHub</span>
              <span className="text-sm font-semibold text-gray-600">.in</span>
            </Link>
            <p className="text-gray-500 text-sm">© 2026 ShopHub.in. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
