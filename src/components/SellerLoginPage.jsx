import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginSeller, isGmailAddress } from '../auth';

export default function SellerLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isGmailAddress(form.email)) return setError('Enter a valid Gmail address.');
    if (!form.password) return setError('Password is required.');

    setLoading(true);
    try {
      await loginSeller(form);
      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 md:p-12">
        <Link to="/seller" className="inline-flex items-center gap-2 text-amber-600 font-medium mb-6">
          ← Back to Seller Portal
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Seller Login</h1>
        <p className="text-gray-600 mb-8">Log in to your ShopHub seller account.</p>

        {error && <p className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-5">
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              placeholder="Enter your password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 text-white px-6 py-4 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-60 transition"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have a seller account?{' '}
            <Link to="/seller/register" className="text-amber-600 font-medium">Register</Link>
          </p>
          <p className="text-center text-sm text-gray-600">
            Need customer access?{' '}
            <Link to="/login" className="text-amber-600 font-medium">Customer login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
