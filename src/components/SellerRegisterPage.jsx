import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerSeller, isGmailAddress, isStrongPassword } from '../auth';

export default function SellerRegisterPage() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', confirm: '',
    store_name: '', store_description: '', business_category: '',
    business_address: '', city: '', state: '', postal_code: '',
    store_logo: '', business_website: '', registration_details: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const isPhoneValid = /^[6-9]\d{9}$/.test(form.phone);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) return setError('Please enter your full name.');
    if (!isPhoneValid) return setError('Enter a valid 10-digit mobile number.');
    if (!isGmailAddress(form.email)) return setError('Enter a valid Gmail address.');
    if (!isStrongPassword(form.password)) {
      return setError('Password needs 8+ characters with uppercase, lowercase, a number and a special character.');
    }
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (!form.store_name.trim()) return setError('Store name is required.');

    setLoading(true);
    try {
      await registerSeller(form);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted</h1>
          <p className="text-gray-600 mb-6">
            Thank you for registering as a seller on ShopHub. Your application is pending admin review.
          </p>
          <p className="text-sm text-gray-500 mb-8">
            You will be notified by email once your store is approved. You can log in to update your store profile in the meantime.
          </p>
          <Link to="/seller/login" className="bg-amber-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-amber-700 block">
            Go to Seller Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12">
        <Link to="/seller" className="inline-flex items-center gap-2 text-amber-600 font-medium mb-6">
          ← Back to Seller Portal
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Register as a Seller</h1>
        <p className="text-gray-600 mb-8">Create your seller account and start selling on ShopHub.</p>

        {error && <p className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Your full name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="10-digit mobile number"
                inputMode="numeric"
                maxLength={10}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gmail address</label>
            <input
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="yourname@gmail.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="8+ characters"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={handleChange('confirm')}
                placeholder="Type the password again"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                required
              />
            </div>
          </div>

          <h2 className="text-lg font-bold text-gray-900 mt-10 mb-4">Business Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Store name</label>
            <input
              type="text"
              value={form.store_name}
              onChange={handleChange('store_name')}
              placeholder="Your store name"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Store description</label>
            <textarea
              value={form.store_description}
              onChange={handleChange('store_description')}
              placeholder="Describe your store and products"
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business category</label>
              <input
                type="text"
                value={form.business_category}
                onChange={handleChange('business_category')}
                placeholder="e.g. Electronics, Fashion"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={handleChange('city')}
                placeholder="City"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={handleChange('state')}
                placeholder="State"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Postal code</label>
              <input
                type="text"
                value={form.postal_code}
                onChange={handleChange('postal_code')}
                placeholder="PIN code"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Business address</label>
            <input
              type="text"
              value={form.business_address}
              onChange={handleChange('business_address')}
              placeholder="Street address, building, area"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Store logo URL (optional)</label>
              <input
                type="text"
                value={form.store_logo}
                onChange={handleChange('store_logo')}
                placeholder="https://example.com/logo.png"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business website (optional)</label>
              <input
                type="text"
                value={form.business_website}
                onChange={handleChange('business_website')}
                placeholder="https://example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Business registration details (optional)</label>
            <textarea
              value={form.registration_details}
              onChange={handleChange('registration_details')}
              placeholder="GSTIN, company registration, etc."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
            />
          </div>

          <p className="text-xs text-gray-500 mt-3">
            Your application will be reviewed by ShopHub admin. You cannot publish products until approved.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-60 transition"
          >
            {loading ? 'Submitting application...' : 'Submit Seller Application'}
          </button>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have a seller account?{' '}
            <Link to="/seller/login" className="text-amber-600 font-medium">Log in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
