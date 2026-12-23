import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isGmailAddress } from '../auth';
import { requestPasswordReset } from '../api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!isGmailAddress(email)) {
      setError('Enter a valid Gmail address ending in @gmail.com.');
      return;
    }

    setLoading(true);
    try {
      const data = await requestPasswordReset(email);
      setMessage(data.message || 'If an account exists for that address, a reset link is on its way.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h1>Forgot your password?</h1>
        <p className="auth-sub">
          Enter the Gmail address linked to your ShopHub account and we'll send you a reset link.
        </p>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="auth-ok">{message}</p>}

        <label>
          Gmail address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yourname@gmail.com"
            autoComplete="email"
            required
          />
        </label>

        <button className="btn full" type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send reset link'}
        </button>

        <p className="auth-switch">
          <Link className="link-btn" to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
}