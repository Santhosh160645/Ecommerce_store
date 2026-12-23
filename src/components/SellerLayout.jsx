import { Link, useNavigate, useLocation } from 'react-router-dom';

const MENU_ITEMS = [
  { key: 'sellerDashboard', label: 'Overview', path: '/seller/dashboard', icon: '📊' },
  { key: 'sellerProducts', label: 'Products', path: '/seller/products', icon: '📦' },
  { key: 'sellerAddProduct', label: 'Add Product', path: '/seller/add-product', icon: '➕' },
  { key: 'sellerOrders', label: 'Orders', path: '/seller/orders', icon: '🛒' },
  { key: 'sellerInventory', label: 'Inventory', path: '/seller/inventory', icon: '📋' },
  { key: 'sellerEarnings', label: 'Earnings', path: '/seller/earnings', icon: '💰' },
  { key: 'sellerReviews', label: 'Reviews', path: '/seller/reviews', icon: '⭐' },
  { key: 'sellerSettings', label: 'Store Profile', path: '/seller/settings', icon: '🏪' },
];

export default function SellerLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('lapstore_session');
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="h-16 flex items-center justify-center border-b">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold text-amber-600">ShopHub</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">seller</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {MENU_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => navigate(item.path, { replace: true })}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-50 text-amber-700 border-r-4 border-amber-600'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-8">
        {children}
      </div>
    </div>
  );
}
