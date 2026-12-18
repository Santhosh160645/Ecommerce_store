import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createLaptop,
  deleteLaptop,
  fetchLiveLaptops,
  updateLaptop,
  fetchAdminOrders,
  updateOrderStatus,
  fetchAdminUsers,
  updateUserRole,
  fetchAdminAnalytics,
  fetchAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  fetchAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  fetchAdminSettings,
} from '../api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'products', label: 'Products', icon: '📦' },
  { id: 'orders', label: 'Orders', icon: '📋' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'categories', label: 'Categories', icon: '🗂️' },
  { id: 'coupons', label: 'Coupons', icon: '🎫' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

const emptyLaptop = {
  id: '',
  brand: '',
  name: '',
  price: '',
  oldPrice: '',
  processor: '',
  ram: '',
  storage: '',
  screen: '',
  rating: '',
  use: 'laptops',
  image: '',
  discountPercentage: '',
  coupon: '',
  shippingInformation: '',
  returnPolicy: '',
  warrantyInformation: '',
  sku: '',
  availabilityStatus: 'In Stock',
  dimensions: { width: '', height: '', depth: '' },
  variants: [],
  bankOffers: [],
  material: '',
  recommendedUses: '',
  shape: '',
  careInstructions: '',
  includedComponents: '',
  aboutBullets: [],
};

const emptyCategory = { id: '', name: '', slug: '', description: '' };
const emptyCoupon = { code: '', discount_percent: '', min_order_amount: '', max_discount: '', valid_from: '', valid_until: '', usage_limit: '', is_active: true };

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview');
  const [laptops, setLaptops] = useState([]);
  const [form, setForm] = useState(emptyLaptop);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [orders, setOrders] = useState([]);
  const [orderPage, setOrderPage] = useState(1);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [orderTotalPages, setOrderTotalPages] = useState(1);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState(emptyCoupon);
  const [editingCouponCode, setEditingCouponCode] = useState(null);
  const [settings, setSettings] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const load = () => fetchLiveLaptops().then(setLaptops).catch(e => setMessage({ type: 'error', text: e.message }));
  const loadOrders = useCallback((page = 1) => {
    fetchAdminOrders(page, 20, orderStatusFilter)
      .then(data => { setOrders(data.orders || []); setOrderTotalPages(data.totalPages || 1); })
      .catch(e => setMessage({ type: 'error', text: e.message }));
  }, [orderStatusFilter]);
  const loadUsers = () => fetchAdminUsers().then(data => setUsers(data.users || [])).catch(e => setMessage({ type: 'error', text: e.message }));
  const loadCategories = () => fetchAdminCategories().then(data => setCategories(data.categories || [])).catch(e => setMessage({ type: 'error', text: e.message }));
  const loadCoupons = () => fetchAdminCoupons().then(data => setCoupons(data.coupons || [])).catch(e => setMessage({ type: 'error', text: e.message }));
  const loadSettings = () => fetchAdminSettings().then(data => setSettings(data.settings || [])).catch(e => setMessage({ type: 'error', text: e.message }));
  const loadAnalytics = () => fetchAdminAnalytics().then(data => setAnalytics(data)).catch(e => setMessage({ type: 'error', text: e.message }));

  useEffect(() => { load(); loadAnalytics(); }, []);
  useEffect(() => { if (activeTab === 'orders') loadOrders(orderPage); }, [activeTab, orderPage, orderStatusFilter, loadOrders]);
  useEffect(() => { if (activeTab === 'users') loadUsers(); }, [activeTab]);
  useEffect(() => { if (activeTab === 'categories') loadCategories(); }, [activeTab]);
  useEffect(() => { if (activeTab === 'coupons') loadCoupons(); }, [activeTab]);
  useEffect(() => { if (activeTab === 'settings') loadSettings(); }, [activeTab]);

  const change = (field) => (e) => setForm(c => ({ ...c, [field]: e.target.value }));
  const changeCategory = (field) => (e) => setCategoryForm(c => ({ ...c, [field]: e.target.value }));
  const changeCoupon = (field) => (e) => setCouponForm(c => ({ ...c, [field]: e.target.value }));

  const saveLaptop = async (e) => {
    e.preventDefault();
    setMessage(null);
    const laptop = { ...form, price: Number(form.price), oldPrice: Number(form.oldPrice), rating: Number(form.rating) };
    try {
      if (editingId) await updateLaptop(editingId, laptop); else await createLaptop(laptop);
      setForm(emptyLaptop); setEditingId(null); setMessage({ type: 'ok', text: 'Laptop saved.' }); load();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const editLaptop = (laptop) => { setEditingId(laptop.id); setForm(laptop); setMessage(null); };

  const removeLaptop = async (id) => {
    try { await deleteLaptop(id); setMessage({ type: 'ok', text: 'Laptop deleted.' }); load(); }
    catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const saveOrder = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      setMessage({ type: 'ok', text: 'Order updated.' });
      loadOrders(orderPage);
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const saveUser = async (phone, is_admin) => {
    try {
      await updateUserRole(phone, is_admin);
      setMessage({ type: 'ok', text: 'User role updated.' });
      loadUsers();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const saveCategory = async (e) => {
    e.preventDefault(); setMessage(null);
    try {
      if (editingCategoryId) {
        await updateCategory(editingCategoryId, categoryForm);
      } else {
        await createCategory(categoryForm);
      }
      setCategoryForm(emptyCategory); setEditingCategoryId(null); setMessage({ type: 'ok', text: 'Category saved.' }); loadCategories();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const removeCategory = async (id) => {
    try {
      await deleteCategory(id);
      setMessage({ type: 'ok', text: 'Category deleted.' }); loadCategories();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const saveCoupon = async (e) => {
    e.preventDefault(); setMessage(null);
    try {
      if (editingCouponCode) {
        await updateCoupon(editingCouponCode, couponForm);
      } else {
        await createCoupon(couponForm);
      }
      setCouponForm(emptyCoupon); setEditingCouponCode(null); setMessage({ type: 'ok', text: 'Coupon saved.' }); loadCoupons();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const removeCoupon = async (code) => {
    try {
      await deleteCoupon(code);
      setMessage({ type: 'ok', text: 'Coupon deleted.' }); loadCoupons();
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  };

  const editCoupon = (c) => { setEditingCouponCode(c.code); setCouponForm(c); setMessage(null); };

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'products': return renderProducts();
      case 'orders': return renderOrders();
      case 'users': return renderUsers();
      case 'categories': return renderCategories();
      case 'coupons': return renderCoupons();
      case 'settings': return renderSettings();
    }
  };

  return (
    <section className="admin-panel">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="admin-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <motion.div
          className={`admin-message ${message.type === 'ok' ? 'ok' : 'error'}`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          onClick={() => setMessage(null)}
        >
          {message.text}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
          {renderTab()}
        </motion.div>
      </AnimatePresence>
    </section>
  );

  function renderOverview() {
    if (!analytics) return <div className="admin-loading">Loading analytics...</div>;
    return (
      <div className="admin-overview">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-value">₹{analytics.totalRevenue.toLocaleString('en-IN')}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-value">{analytics.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{laptops.length}</div>
            <div className="stat-label">Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{users.length || '—'}</div>
            <div className="stat-label">Users</div>
          </div>
        </div>

        <div className="overview-charts">
          <div className="chart-card">
            <h3>Order Status</h3>
            <div className="status-bars">
              {Object.entries(analytics.statusCounts).map(([status, count]) => (
                <div key={status} className="status-bar">
                  <span>{status}</span>
                  <div className="bar-bg"><div className="bar-fill" style={{ width: `${(count / Math.max(...Object.values(analytics.statusCounts))) * 100}%` }} /></div>
                  <span>{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card">
            <h3>Top Selling Products</h3>
            <div className="top-products">
              {analytics.topProducts.slice(0, 5).map((p, i) => (
                <div key={p.id} className="top-product-row">
                  <span className="rank">#{i + 1}</span>
                  <span className="name">{p.name} ({p.brand})</span>
                  <span className="qty">{p.quantity} sold</span>
                  <span className="rev">₹{p.revenue.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderProducts() {
    return (
      <div className="admin-section">
        <h2>Product Management</h2>
        <form className="admin-form" onSubmit={saveLaptop}>
          <div className="form-row">
            <label>Brand<input value={form.brand} onChange={change('brand')} required /></label>
            <label>Name<input value={form.name} onChange={change('name')} required /></label>
          </div>
          <div className="form-row">
            <label>Price<input type="number" value={form.price} onChange={change('price')} required /></label>
            <label>Old Price<input type="number" value={form.oldPrice} onChange={change('oldPrice')} required /></label>
          </div>
          <div className="form-row">
            <label>Processor<input value={form.processor} onChange={change('processor')} required /></label>
            <label>RAM<input value={form.ram} onChange={change('ram')} required /></label>
            <label>Storage<input value={form.storage} onChange={change('storage')} required /></label>
          </div>
          <div className="form-row">
            <label>Screen<input value={form.screen} onChange={change('screen')} required /></label>
            <label>Rating<input type="number" step="0.1" value={form.rating} onChange={change('rating')} required /></label>
            <label>Use/Category<input value={form.use} onChange={change('use')} required /></label>
          </div>
          <div className="form-row">
            <label>Image URL<input value={form.image} onChange={change('image')} required /></label>
            <label>Discount %<input type="number" value={form.discountPercentage} onChange={change('discountPercentage')} /></label>
          </div>
          <div className="form-row">
            <label>Coupon<input value={form.coupon} onChange={change('coupon')} /></label>
            <label>SKU<input value={form.sku} onChange={change('sku')} /></label>
          </div>
          <div className="form-row">
            <label>Availability<select value={form.availabilityStatus} onChange={change('availabilityStatus')}>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Limited Stock">Limited Stock</option>
            </select></label>
            <label>Shipping<input value={form.shippingInformation} onChange={change('shippingInformation')} /></label>
          </div>
          <div className="form-row">
            <label>Return Policy<input value={form.returnPolicy} onChange={change('returnPolicy')} /></label>
            <label>Warranty<input value={form.warrantyInformation} onChange={change('warrantyInformation')} /></label>
          </div>
          <div className="form-row">
            <label>Dimensions (W×H×D cm)
              <div style={{ display: 'flex', gap: '8px' }}>
                <input placeholder="W" value={form.dimensions?.width || ''} onChange={e => setForm(f => ({ ...f, dimensions: { ...f.dimensions, width: e.target.value } }))} />
                <input placeholder="H" value={form.dimensions?.height || ''} onChange={e => setForm(f => ({ ...f, dimensions: { ...f.dimensions, height: e.target.value } }))} />
                <input placeholder="D" value={form.dimensions?.depth || ''} onChange={e => setForm(f => ({ ...f, dimensions: { ...f.dimensions, depth: e.target.value } }))} />
              </div>
            </label>
            <label>Material<input value={form.material} onChange={change('material')} /></label>
          </div>
          <div className="form-row">
            <label>Recommended Uses<input value={form.recommendedUses} onChange={change('recommendedUses')} /></label>
            <label>Shape<input value={form.shape} onChange={change('shape')} /></label>
          </div>
          <div className="form-row">
            <label>Care Instructions<input value={form.careInstructions} onChange={change('careInstructions')} /></label>
            <label>Included Components<input value={form.includedComponents} onChange={change('includedComponents')} /></label>
          </div>
          <div className="form-row">
            <label>About Bullets (one per line)<textarea value={form.aboutBullets?.join('\n') || ''} onChange={e => setForm(f => ({ ...f, aboutBullets: e.target.value.split('\n').filter(b => b.trim()) }))} rows={3} /></label>
          </div>
          <button className="btn" type="submit">{editingId ? 'Update Product' : 'Create Product'}</button>
          {editingId && <button className="btn secondary" type="button" onClick={() => { setForm(emptyLaptop); setEditingId(null); }}>Cancel</button>}
        </form>

        <div className="admin-list">
          {laptops.map(laptop => (
            <div key={laptop.id} className="admin-row">
              <div className="product-info">
                <img src={laptop.image || laptop.imageUrl} alt={laptop.name} style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} />
                <div>
                  <strong>{laptop.brand} — {laptop.name}</strong>
                  <small>₹{laptop.price.toLocaleString('en-IN')} | {laptop.use}</small>
                </div>
              </div>
              <div>
                <button className="link-btn" onClick={() => editLaptop(laptop)}>Edit</button>
                <button className="link-btn danger" onClick={() => removeLaptop(laptop.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderOrders() {
    return (
      <div className="admin-section">
        <div className="section-header">
          <h2>Orders Management</h2>
          <select value={orderStatusFilter} onChange={e => { setOrderStatusFilter(e.target.value); setOrderPage(1); }} className="filter-select">
            <option value="">All Statuses</option>
            <option value="Placed">Placed</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.phone}</td>
                  <td>{order.items?.map(i => `${i.name} × ${i.quantity}`).join(', ') || '—'}</td>
                  <td>₹{order.total.toLocaleString('en-IN')}</td>
                  <td><span className={`status-badge ${order.status.toLowerCase()}`}>{order.status}</span></td>
                  <td>{new Date(order.date).toLocaleDateString('en-IN')}</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={e => saveOrder(order.id, e.target.value)}
                      className="status-select"
                    >
                      <option value="Placed">Placed</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orderTotalPages > 1 && (
          <div className="pagination">
            <button disabled={orderPage === 1} onClick={() => setOrderPage(p => p - 1)}>Prev</button>
            <span>Page {orderPage} of {orderTotalPages}</span>
            <button disabled={orderPage === orderTotalPages} onClick={() => setOrderPage(p => p + 1)}>Next</button>
          </div>
        )}
      </div>
    );
  }

  function renderUsers() {
    return (
      <div className="admin-section">
        <h2>Users Management</h2>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.phone}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>
                    <label className="role-toggle">
                      <input
                        type="checkbox"
                        checked={user.is_admin}
                        onChange={e => saveUser(user.phone, e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                      <span>{user.is_admin ? 'Admin' : 'Customer'}</span>
                    </label>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString('en-IN')}</td>
                  <td>—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderCategories() {
    return (
      <div className="admin-section">
        <h2>Categories Management</h2>
        <form className="admin-form" onSubmit={saveCategory} style={{ maxWidth: 500 }}>
          <label>Name<input value={categoryForm.name} onChange={changeCategory('name')} required /></label>
          <label>Slug<input value={categoryForm.slug} onChange={changeCategory('slug')} required /></label>
          <label>Description<textarea value={categoryForm.description} onChange={changeCategory('description')} rows={3} /></label>
          <button className="btn" type="submit">{editingCategoryId ? 'Update Category' : 'Create Category'}</button>
          {editingCategoryId && <button className="btn secondary" type="button" onClick={() => { setCategoryForm(emptyCategory); setEditingCategoryId(null); }}>Cancel</button>}
        </form>
        <div className="admin-table">
          <table>
            <thead><tr><th>Name</th><th>Slug</th><th>Description</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>{cat.description}</td>
                  <td>
                    <button className="link-btn" onClick={() => editCategory(cat)}>Edit</button>
                    <button className="link-btn danger" onClick={() => removeCategory(cat.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderCoupons() {
    return (
      <div className="admin-section">
        <h2>Coupons Management</h2>
        <form className="admin-form" onSubmit={saveCoupon} style={{ maxWidth: 600 }}>
          <div className="form-row">
            <label>Code<input value={couponForm.code.toUpperCase()} onChange={e => changeCoupon('code')(e)} required /></label>
            <label>Discount %<input type="number" value={couponForm.discount_percent} onChange={changeCoupon('discount_percent')} required /></label>
          </div>
          <div className="form-row">
            <label>Min Order Amount<input type="number" value={couponForm.min_order_amount} onChange={changeCoupon('min_order_amount')} /></label>
            <label>Max Discount<input type="number" value={couponForm.max_discount} onChange={changeCoupon('max_discount')} /></label>
          </div>
          <div className="form-row">
            <label>Valid From<input type="datetime-local" value={couponForm.valid_from ? couponForm.valid_from.slice(0,16) : ''} onChange={changeCoupon('valid_from')} /></label>
            <label>Valid Until<input type="datetime-local" value={couponForm.valid_until ? couponForm.valid_until.slice(0,16) : ''} onChange={changeCoupon('valid_until')} /></label>
          </div>
          <div className="form-row">
            <label>Usage Limit<input type="number" value={couponForm.usage_limit} onChange={changeCoupon('usage_limit')} /></label>
            <label className="checkbox-label">
              <input type="checkbox" checked={couponForm.is_active} onChange={changeCoupon('is_active')} /> Active
            </label>
          </div>
          <button className="btn" type="submit">{editingCouponCode ? 'Update Coupon' : 'Create Coupon'}</button>
          {editingCouponCode && <button className="btn secondary" type="button" onClick={() => { setCouponForm(emptyCoupon); setEditingCouponCode(null); }}>Cancel</button>}
        </form>
        <div className="admin-table">
          <table>
            <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Max Discount</th><th>Valid</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>
              {coupons.map(c => (
                <tr key={c.code}>
                  <td>{c.code}</td>
                  <td>{c.discount_percent}%</td>
                  <td>₹{c.min_order_amount || 0}</td>
                  <td>{c.max_discount ? '₹' + c.max_discount : 'No limit'}</td>
                  <td>{c.valid_from ? new Date(c.valid_from).toLocaleDateString() : 'Any'} - {c.valid_until ? new Date(c.valid_until).toLocaleDateString() : 'Any'}</td>
                  <td><span className={`status-badge ${c.is_active ? 'active' : 'inactive'}`}>{c.is_active ? 'Yes' : 'No'}</span></td>
                  <td>
                    <button className="link-btn" onClick={() => editCoupon(c)}>Edit</button>
                    <button className="link-btn danger" onClick={() => removeCoupon(c.code)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function renderSettings() {
    return (
      <div className="admin-section">
        <h2>Site Settings</h2>
        <div className="settings-grid">
          {settings.map(s => (
            <div key={s.key} className="setting-item">
              <label>{s.key.replace(/_/g, ' ')}</label>
              {s.type === 'boolean' ? (
                <select value={s.value} onChange={e => setSettings(st => st.map(x => x.key === s.key ? { ...x, value: e.target.value } : x))}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              ) : (
                <input value={s.value} onChange={e => setSettings(st => st.map(x => x.key === s.key ? { ...x, value: e.target.value } : x))} />
              )}
            </div>
          ))}
        </div>
        <button className="btn" onClick={saveSettings}>Save Settings</button>
      </div>
    );
  }
}