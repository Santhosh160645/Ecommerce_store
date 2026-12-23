import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isStrongPassword } from '../auth';
import { resetPasswordWithToken } from '../api';

function readAccessToken() {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  const hashParams = new URLSearchParams(hash);
  const hashToken = hashParams.get('access_token') || hashParams.get('token');
  if (hashToken) return hashToken;
  const query = new URLSearchParams(window.location.search);
  return query.get('access_token') || query.get('token') || '';
}

export default function ResetPasswordPage() {
  const [accessToken] = useState(readAccessToken);
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (accessToken) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [accessToken]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!accessToken) {
      setError('This reset link is invalid or has expired. Please request a new link.');
      return;
    }
    if (!isStrongPassword(form.password)) {
      setError('Password needs 8+ characters with uppercase, lowercase, a number and a special character.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithToken(accessToken, form.password);
      setSuccess('Your password has been updated. You can log in with your new password.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!accessToken) {
    return (
      <div className="auth-page">
        <div className="auth-box">
          <h1>Link not valid</h1>
          <p className="auth-sub">This reset link is invalid or has expired.</p>
          <p className="auth-error">Please request a new reset link from the login page.</p>
          <Link className="btn full" to="/forgot-password">Request a new link</Link>
          <p className="auth-switch">
            <Link className="link-btn" to="/login">Back to login</Link>
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-box">
          <h1>Password updated</h1>
          <p className="auth-sub">Your ShopHub password has been changed.</p>
          <p className="auth-ok">{success}</p>
          <Link className="btn full" to="/login">Go to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h1>Create a new password</h1>
        <p className="auth-sub">Choose a strong password for your ShopHub account.</p>

        {error && <p className="auth-error">{error}</p>}

        <label>
          New password
          <input
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            placeholder="8+ characters with all required types"
            autoComplete="new-password"
          />
        </label>

        <label>
          Confirm new password
          <input
            type="password"
            value={form.confirm}
            onChange={handleChange('confirm')}
            placeholder="Type the password again"
            autoComplete="new-password"
          />
        </label>

        <button className="btn full" type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update password'}
        </button>

        <p className="auth-switch">
          <Link className="link-btn" to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
}