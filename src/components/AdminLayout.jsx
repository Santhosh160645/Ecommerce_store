import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logoutUser, getSession } from '../auth';

const ADMIN_NAV = [
  { id: 'overview', label: 'Overview', icon: '📊', path: '/admin' },
  { id: 'products', label: 'Products', icon: '📦', path: '/admin/products' },
  { id: 'orders', label: 'Orders', icon: '📋', path: '/admin/orders' },
  { id: 'users', label: 'Users', icon: '👥', path: '/admin/users' },
  { id: 'categories', label: 'Categories', icon: '🗂️', path: '/admin/categories' },
  { id: 'brands', label: 'Brands', icon: '🏷️', path: '/admin/brands' },
  { id: 'reviews', label: 'Reviews', icon: '⭐', path: '/admin/reviews' },
  { id: 'inventory', label: 'Inventory', icon: '📈', path: '/admin/inventory' },
  { id: 'coupons', label: 'Coupons', icon: '🎫', path: '/admin/coupons' },
  { id: 'settings', label: 'Settings', icon: '⚙️', path: '/admin/settings' },
];

export default function AdminLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setUser(getSession());
  }, []);

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    navigate('/login');
  };

  const isMobile = window.innerWidth < 1024;
  const sidebarCollapsed = isMobile ? !mobileMenuOpen : false;

  const [currentDate] = useState(() =>
    new Date().toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
  );

  const activeId = ADMIN_NAV.find(n => location.pathname.startsWith(n.path + '/') || location.pathname === n.path)?.id || 'overview';

  return (
    <div className="admin-layout">
      <button
        className="admin-mobile-toggle"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation"
      >
        ☰
      </button>

      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="admin-brand">
          <div className="brand-logo">SH</div>
          <div className="brand-name">ShopHub<span className="brand-sub">Admin</span></div>
        </div>
        <nav className="admin-nav">
          {ADMIN_NAV.map(item => {
            const active = activeId === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`admin-nav-item ${active ? 'active' : ''}`}
                onClick={() => { if (isMobile) setMobileMenuOpen(false); }}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <button className="admin-logout-btn" onClick={handleLogout}>
            <span>🚪</span> <span>Sign Out</span>
          </button>
          {user && (
            <div className="admin-user-info">
              <div className="admin-user-name">{user.name}</div>
              <div className="admin-user-email">{user.email}</div>
              <div className="admin-user-role">{user.is_admin ? 'Administrator' : 'Customer'}</div>
            </div>
          )}
        </div>
      </aside>

      <div className="admin-body">
        <header className="admin-header">
          <div className="admin-header-left">
            <h1 className="admin-page-title">{ADMIN_NAV.find(n => n.id === activeId)?.label || 'Admin'}</h1>
          </div>
          <div className="admin-header-right">
            <span className="admin-header-date">{currentDate}</span>
          </div>
        </header>

        <main className="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
