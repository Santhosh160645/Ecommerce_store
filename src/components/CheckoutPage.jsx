import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchAddresses, createAddress, updateAddress, createOrder } from '../api';

const EMPTY_ADDRESS = { label: 'Home', recipient: '', line1: '', line2: '', city: '', state: '', postal_code: '', country: 'India', phone: '', is_default: false };

function validatePhone(phone) {
  return /^\d{10}$/.test(phone.replace(/\s+/g, ''));
}

function validatePin(pin) {
  return /^\d{6}$/.test(pin.trim());
}

export default function CheckoutPage({ items, user, onClearCart, onNotify }) {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(true);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryCharge = total >= 500 ? 0 : 49;
  const grandTotal = total + deliveryCharge;

  const loadAddresses = useCallback(async () => {
    try {
      const data = await fetchAddresses();
      const list = data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) setSelectedAddressId(def.id);
      if (list.length === 0) setShowAddressForm(true);
    } catch {
      setAddresses([]);
      setShowAddressForm(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (items.length === 0) {
      navigate('/cart');
      return;
    }
    loadAddresses();
  }, [user, items, navigate, loadAddresses]);

  const saveAddress = async (e) => {
    e.preventDefault();
    setAddressError('');
    if (!addressForm.recipient.trim()) return setAddressError('Recipient is required.');
    if (!addressForm.line1.trim()) return setAddressError('Address line 1 is required.');
    if (!addressForm.city.trim()) return setAddressError('City is required.');
    if (!addressForm.state.trim()) return setAddressError('State is required.');
    if (!validatePin(addressForm.postal_code)) return setAddressError('Enter a valid 6-digit PIN code.');
    if (!validatePhone(addressForm.phone)) return setAddressError('Enter a valid 10-digit mobile number.');

    setSavingAddress(true);
    try {
      if (editingAddressId) {
        await updateAddress(editingAddressId, addressForm);
      } else {
        const created = await createAddress(addressForm);
        if (created?.address?.id) setSelectedAddressId(created.address.id);
      }
      const data = await fetchAddresses();
      const list = data.addresses || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default) || list[0];
      if (def) setSelectedAddressId(def.id);
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressForm(EMPTY_ADDRESS);
      onNotify?.('Address saved.', 'success');
    } catch (err) {
      setAddressError(err.message || 'Failed to save address.');
    } finally {
      setSavingAddress(false);
    }
  };

  const editAddress = (a) => {
    setEditingAddressId(a.id);
    setAddressForm({ label: a.label || 'Home', recipient: a.recipient || '', line1: a.line1 || '', line2: a.line2 || '', city: a.city || '', state: a.state || '', postal_code: a.postal_code || '', country: a.country || 'India', phone: a.phone || '', is_default: !!a.is_default });
    setShowAddressForm(true);
  };

  const placeOrder = async () => {
    if (!selectedAddressId) {
      onNotify?.('Please select or add a delivery address.', 'warning');
      return;
    }
    if (placing) return;
    setPlacing(true);
    try {
      const order = await createOrder(user.phone, items, selectedAddressId);
      onClearCart?.();
      onNotify?.('Order placed successfully.', 'success');
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      onNotify?.(err.message || 'Failed to place order.', 'danger');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return <div className="catalog-message">Loading checkout...</div>;
  }

  if (items.length === 0) {
    return <div className="catalog-message">Your cart is empty. <Link to="/all-products">Continue shopping</Link></div>;
  }

  return (
    <div className="cart-page">
      <div className="cart-page-head">
        <div>
          <h1>Checkout</h1>
          <p>Review your order and confirm delivery details.</p>
        </div>
        <Link className="amz-btn-secondary cart-page-back" to="/cart">
          Back to cart
        </Link>
      </div>

      <div className="cart-page-layout">
        <div className="checkout-left">
          {/* Delivery address */}
          <section className="checkout-section">
            <h2>Delivery Address</h2>
            {addresses.length > 0 && (
              <div className="addresses-list">
                {addresses.map((a) => (
                  <label key={a.id} className={`address-card ${selectedAddressId === a.id ? 'selected' : ''}`} style={{ display: 'block', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddressId === a.id}
                      onChange={() => setSelectedAddressId(a.id)}
                      style={{ marginRight: 8 }}
                    />
                    <strong>{a.label}{a.is_default ? ' (Default)' : ''}</strong>
                    <p style={{ marginLeft: 24, marginTop: 4 }}>
                      {a.recipient}<br />
                      {a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />
                      {a.city}, {a.state} - {a.postal_code}<br />
                      {a.country} · Phone: {a.phone}
                    </p>
                    <button type="button" className="link-btn" style={{ marginLeft: 24 }} onClick={() => editAddress(a)}>Edit</button>
                  </label>
                ))}
              </div>
            )}
            {!showAddressForm && (
              <button type="button" className="amz-btn-secondary" onClick={() => { setShowAddressForm(true); setEditingAddressId(null); setAddressForm(EMPTY_ADDRESS); }}>
                + Add new address
              </button>
            )}
            {showAddressForm && (
              <form className="auth-box left" onSubmit={saveAddress} style={{ maxWidth: 520, marginTop: 12 }}>
                {addressError && <div className="admin-message error" style={{ marginBottom: 8 }}>{addressError}</div>}
                <h3>{editingAddressId ? 'Edit address' : 'Add address'}</h3>
                <div className="form-row">
                  <label>Label<input value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} /></label>
                  <label>Recipient<input value={addressForm.recipient} onChange={(e) => setAddressForm({ ...addressForm, recipient: e.target.value })} required /></label>
                </div>
                <div className="form-row">
                  <label>Line 1<input value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} required /></label>
                  <label>Line 2<input value={addressForm.line2} onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })} /></label>
                </div>
                <div className="form-row">
                  <label>City<input value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} required /></label>
                  <label>State<input value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} required /></label>
                </div>
                <div className="form-row">
                  <label>PIN Code<input value={addressForm.postal_code} onChange={(e) => setAddressForm({ ...addressForm, postal_code: e.target.value })} required placeholder="6 digits" /></label>
                  <label>Country<input value={addressForm.country} onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })} /></label>
                </div>
                <div className="form-row">
                  <label>Phone<input value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} required placeholder="10 digits" /></label>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="amz-btn-primary" type="submit" disabled={savingAddress}>
                    {savingAddress ? 'Saving...' : editingAddressId ? 'Update' : 'Save'}
                  </button>
                  <button className="amz-btn-secondary" type="button" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setAddressForm(EMPTY_ADDRESS); setAddressError(''); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Payment method */}
          <section className="checkout-section" style={{ marginTop: 16 }}>
            <h2>Payment Method</h2>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, cursor: 'pointer' }}>
              <input type="radio" name="payment" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
              <span>Cash on Delivery (COD)</span>
            </label>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginLeft: 24 }}>Pay when your order is delivered.</p>
          </section>
        </div>

        <aside className="cart-page-summary">
          <h2>Order Summary</h2>
          {items.map((item) => (
            <div key={item.id} className="cart-total" style={{ justifyContent: 'space-between' }}>
              <span style={{ flex: 1, fontSize: '0.9rem' }}>{item.name} × {item.quantity}</span>
              <strong>₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
            </div>
          ))}
          <div className="cart-total">
            <span>Subtotal ({count} items):</span>
            <strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>
          <div className="cart-total">
            <span>Delivery:</span>
            <strong>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</strong>
          </div>
          <div className="cart-total" style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8 }}>
            <span>Grand Total:</span>
            <strong>₹{grandTotal.toLocaleString('en-IN')}</strong>
          </div>
          <button
            type="button"
            className="amz-btn-primary full"
            onClick={placeOrder}
            disabled={placing || !selectedAddressId}
            style={{ marginTop: 12 }}
          >
            {placing ? 'Placing order...' : 'Place Order'}
          </button>
          {!selectedAddressId && (
            <p style={{ fontSize: '0.85rem', color: '#dc2626', marginTop: 8 }}>Please select a delivery address to continue.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
