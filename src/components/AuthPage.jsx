import { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerUser, loginUser, isGmailAddress, isStrongPassword } from '../auth';

export default function AuthPage({ mode, onSuccess, onSwitch }) {
  const isRegister = mode === 'register';

  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  // Update one field as the user types.
  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    setError('');

    // Check the inputs before saving anything.
    if (isRegister && form.name.trim().length < 2) return setError('Please enter your full name.');
    if (!isGmailAddress(form.email)) return setError('Enter a valid Gmail address ending in @gmail.com.');
    if (isRegister && !/^[6-9]\d{9}$/.test(form.phone)) {
      return setError('Enter a valid 10-digit mobile number.');
    }
    if (!isStrongPassword(form.password)) {
      return setError('Password needs 8+ characters with uppercase, lowercase, a number and a special character.');
    }
    if (isRegister && form.password !== form.confirm) return setError('The two passwords do not match.');

    try {
      const user = isRegister ? await registerUser(form) : await loginUser(form);
      onSuccess(user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-sub">
          {isRegister ? 'Register to start shopping at ShopHub.' : 'Log in with your Gmail address.'}
        </p>

        {error && <p className="auth-error">{error}</p>}

        {isRegister && (
          <label>
            Full name
            <input value={form.name} onChange={handleChange('name')} placeholder="Your name" />
          </label>
        )}

        <label>
          Gmail address
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            placeholder="yourname@gmail.com"
          />
        </label>

        {isRegister && (
          <label>
            Contact number
            <input
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="10-digit mobile number"
              inputMode="numeric"
              maxLength={10}
            />
          </label>
        )}

        <label>
          Password
          <input type="password" value={form.password} onChange={handleChange('password')} placeholder="8+ characters with all required types" />
        </label>

        {!isRegister && (
          <div className="auth-forgot">
            <Link className="link-btn" to="/forgot-password">Forgot Password?</Link>
          </div>
        )}

        {isRegister && (
          <label>
            Confirm password
            <input type="password" value={form.confirm} onChange={handleChange('confirm')} placeholder="Type the password again" />
          </label>
        )}

        <button className="btn full">{isRegister ? 'Register' : 'Log in'}</button>

        <p className="auth-switch">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <button type="button" className="link-btn" onClick={() => onSwitch(isRegister ? 'login' : 'register')}>
            {isRegister ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </form>
    </div>
  );
}