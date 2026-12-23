import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders, updateName, changePassword, isStrongPassword } from '../auth';
import { fetchAddresses, createAddress, updateAddress, deleteAddress, fetchOrderTracking } from '../api';
import { loadWishlist } from '../wishlist';
import LaptopCard from './LaptopCard';

function readWishlist() {
  try {
    return JSON.parse(localStorage.getItem('shophub_wishlist') || '[]');
  } catch {
    return [];
  }
}

function readRecentlyViewed() {
  try {
    return JSON.parse(localStorage.getItem('shophub_recently_viewed') || '[]');
  } catch {
    return [];
  }
}

export default function ProfilePage({ user, onUserUpdate, onAdd, onBuyNow, initialTab }) {
  const [tab, setTab] = useState(initialTab || 'orders');
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null); // { type: 'ok' or 'error', text: '...' }
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({ label: 'Home', recipient: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India', phone: '', is_default: false });
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [tracking, setTracking] = useState({});

  useEffect(() => {
    let active = true;
    getOrders(user.phone)
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((error) => {
        if (active) setMsg({ type: 'error', text: error.message });
      });
    setRecentlyViewed(readRecentlyViewed());
    loadWishlist(user)
      .then((data) => {
        if (active) setWishlist(data);
      })
      .catch(() => {
        if (active) setWishlist(readWishlist());
      });
    fetchAddresses()
      .then((data) => setAddresses(data.addresses || []))
      .catch(() => setAddresses([]));
    return () => {
      active = false;
    };
  }, [user.phone]);

  useEffect(() => {
    const sync = () => {
      loadWishlist(user, [], false)
        .then(setWishlist)
        .catch(() => setWishlist(readWishlist()));
      setRecentlyViewed(readRecentlyViewed());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [user?.phone]);

  const openTab = (t) => {
    setTab(t);
    setMsg(null);
  };

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
      setMsg(null);
    }
  }, [initialTab]);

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

  const message = msg && <p className={msg.type === 'ok' ? 'auth-ok' : msg.type === 'warning' ? 'auth-warning' : 'auth-error'}>{msg.text}</p>;

  const saveAddress = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editingAddressId) {
        await updateAddress(editingAddressId, addressForm);
      } else {
        await createAddress(addressForm);
      }
      setAddressForm({ label: 'Home', recipient: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India', phone: '', is_default: false });
      setEditingAddressId(null);
      setMsg({ type: 'ok', text: 'Address saved.' });
      const data = await fetchAddresses();
      setAddresses(data.addresses || []);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const editAddress = (a) => {
    setEditingAddressId(a.id);
    setAddressForm(a);
    setMsg(null);
  };

  const removeAddress = async (id) => {
    try {
      await deleteAddress(id);
      setMsg({ type: 'ok', text: 'Address deleted.' });
      const data = await fetchAddresses();
      setAddresses(data.addresses || []);
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const loadTracking = async (orderId) => {
    try {
      const data = await fetchOrderTracking(orderId);
      setTracking((prev) => ({ ...prev, [orderId]: data.history || [] }));
    } catch {
      setTracking((prev) => ({ ...prev, [orderId]: [] }));
    }
  };

  return (
    <section className="profile">
      <h1>Hi, {user.name}</h1>
      <p className="profile-phone">Contact number: {user.phone}</p>
      <p className="profile-phone">Gmail: {user.email}</p>

      <div className="tabs">
        <button className={tab === 'orders' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('orders')}>
          My orders ({orders.length})
        </button>
        <button className={tab === 'wishlist' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('wishlist')}>
          Wishlist ({wishlist.length})
        </button>
        <button className={tab === 'recent' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('recent')}>
          Recently viewed ({recentlyViewed.length})
        </button>
        <button className={tab === 'addresses' ? 'brand-chip active' : 'brand-chip'} onClick={() => openTab('addresses')}>
          Addresses ({addresses.length})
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
              <button className="link-btn" onClick={() => loadTracking(order.id)}>
                {tracking[order.id] ? 'Hide tracking' : 'Track order'}
              </button>
              {tracking[order.id] && (
                <ol className="tracking-timeline">
                  {(tracking[order.id] || []).map((step, i) => (
                    <li key={i} className={step.status === order.status ? 'current' : ''}>
                      <span className="dot" />
                      <strong>{step.status}</strong>
                      <small>{new Date(step.created_at).toLocaleString('en-IN')}</small>
                      {step.note && <em>{step.note}</em>}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))
        )
      )}

      {tab === 'addresses' && (
        <div className="addresses-section">
          <form className="auth-box left" onSubmit={saveAddress} style={{ maxWidth: 520 }}>
            {message}
            <h3>{editingAddressId ? 'Edit address' : 'Add address'}</h3>
            <div className="form-row">
              <label>Label<input value={addressForm.label} onChange={e => setAddressForm({ ...addressForm, label: e.target.value })} /></label>
              <label>Recipient<input value={addressForm.recipient} onChange={e => setAddressForm({ ...addressForm, recipient: e.target.value })} required /></label>
            </div>
            <div className="form-row">
              <label>Line 1<input value={addressForm.line1} onChange={e => setAddressForm({ ...addressForm, line1: e.target.value })} required /></label>
              <label>Line 2<input value={addressForm.line2} onChange={e => setAddressForm({ ...addressForm, line2: e.target.value })} /></label>
            </div>
            <div className="form-row">
              <label>City<input value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} required /></label>
              <label>State<input value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: e.target.value })} required /></label>
            </div>
            <div className="form-row">
              <label>Postal Code<input value={addressForm.postal_code} onChange={e => setAddressForm({ ...addressForm, postal_code: e.target.value })} required /></label>
              <label>Country<input value={addressForm.country} onChange={e => setAddressForm({ ...addressForm, country: e.target.value })} /></label>
            </div>
            <div className="form-row">
              <label>Phone<input value={addressForm.phone} onChange={e => setAddressForm({ ...addressForm, phone: e.target.value })} required /></label>
              <label className="checkbox-label">
                <input type="checkbox" checked={Boolean(addressForm.is_default)} onChange={e => setAddressForm({ ...addressForm, is_default: e.target.checked })} /> Default address
              </label>
            </div>
            <button className="btn">{editingAddressId ? 'Update address' : 'Save address'}</button>
            {editingAddressId && <button className="btn secondary" type="button" onClick={() => { setEditingAddressId(null); setAddressForm({ label: 'Home', recipient: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India', phone: '', is_default: false }); }}>Cancel</button>}
          </form>
          <div className="addresses-list">
            {addresses.length === 0 ? (
              <p className="profile-empty">No saved addresses yet. Add one to speed up checkout.</p>
            ) : (
              addresses.map((a) => (
                <div className="address-card" key={a.id}>
                  <strong>{a.label}{a.is_default ? ' (Default)' : ''}</strong>
                  <p>{a.recipient}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} - {a.postal_code}<br />{a.country} · Phone: {a.phone}</p>
                  <div className="address-actions">
                    <button className="link-btn" onClick={() => editAddress(a)}>Edit</button>
                    <button className="link-btn danger" onClick={() => removeAddress(a.id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="profile-empty">
          <p>Your saved products are on the dedicated wishlist page.</p>
          <Link className="amz-btn-primary" to="/wishlist">
            Open your wishlist
          </Link>
        </div>
      )}

      {tab === 'recent' && (
        recentlyViewed.length === 0 ? (
          <p className="profile-empty">You have not viewed any products yet.</p>
        ) : (
          <div className="wishlist-grid">
            {recentlyViewed.map((product) => (
              <LaptopCard key={product.id} laptop={product} onAdd={onAdd} onBuyNow={onBuyNow} />
            ))}
          </div>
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