import { useEffect, useState } from 'react';
import { getOrders, updateName, changePassword, isStrongPassword } from '../auth';

export default function ProfilePage({ user, onUserUpdate }) {
  const [tab, setTab] = useState('orders');
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null); // { type: 'ok' or 'error', text: '...' }
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    getOrders(user.phone)
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((error) => {
        if (active) setMsg({ type: 'error', text: error.message });
      });
    return () => {
      active = false;
    };
  }, [user.phone]);

  const openTab = (t) => {
    setTab(t);
    setMsg(null);
  };

  const saveName = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setMsg({ type: 'error', text: 'Please enter your full name.' });
    try {
      onUserUpdate(await updateName(user.phone, name));
      setMsg({ type: 'ok', text: 'Your name has been updated.' });
    } catch (error) {
      setMsg({ type: 'error', text: error.message });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(pw.next)) {
      return setMsg({
        type: 'error',
        text: 'Password needs 8+ characters with uppercase, lowercase, a number and a special character.',
      });
    }
    if (pw.next !== pw.confirm) return setMsg({ type: 'error', text: 'The new passwords do not match.' });
    try {
      await changePassword(user.phone, pw.current, pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setMsg({ type: 'ok', text: 'Your password has been changed.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const message = msg && <p className={msg.type === 'ok' ? 'auth-ok' : 'auth-error'}>{msg.text}</p>;

  return (
    <section className="profile">
      <h1>Hi, {user.name}</h1>
      <p className="profile-phone">Contact number: {user.phone}</p>
      <p className="profile-phone">Gmail: {user.email}</p>

      <div className="tabs">
        <button className={tab === 'orders' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('orders')}>
          My orders ({orders.length})
        </button>
        <button className={tab === 'details' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('details')}>
          Account details
        </button>
        <button className={tab === 'password' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('password')}>
          Change password
        </button>
      </div>

      {tab === 'orders' && (
        orders.length === 0 ? (
          <p className="profile-empty">You have not placed any orders yet. Add a laptop to your cart and place an order.</p>
        ) : (
          orders.map((order) => (
            <div className="order-card" key={order.id}>
              <div className="order-top">
                <strong>Order #{order.id}</strong>
                <span className="status">{order.status}</span>
              </div>
              <small>{new Date(order.date).toLocaleDateString('en-IN')}</small>
              {order.items.map((item) => (
                <div className="order-item" key={item.id}>
                  <span>{item.brand} {item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="order-total">
                <span>Total</span>
                <strong>₹{order.total.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          ))
        )
      )}

      {tab === 'details' && (
        <form className="auth-box left" onSubmit={saveName}>
          {message}
          <label>
            Full name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Contact number (used to log in)
            <input value={user.phone} disabled />
          </label>
          <label>
            Gmail address
            <input value={user.email} disabled />
          </label>
          <button className="btn">Save changes</button>
        </form>
      )}

      {tab === 'password' && (
        <form className="auth-box left" onSubmit={savePassword}>
          {message}
          <label>
            Current password
            <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </label>
          <label>
            New password
            <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </label>
          <label>
            Confirm new password
            <input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </label>
          <button className="btn">Change password</button>
        </form>
      )}
    </section>
  );
}