import ProfilePage from './components/ProfilePage';
import { getSession, logoutUser, placeOrder } from './auth';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import { fetchDashboardProducts } from './api';
import Navbar from './components/Navbar';
import LaptopGrid from './components/LaptopGrid';
import Cart from './components/Cart';
import AuthPage from './components/AuthPage';
import Footer from './components/Footer';
import { getPriceRange } from './priceRanges';
import AdminPanel from './components/AdminPanel';
import DashboardFilters from './components/DashboardFilters';
import ToastCenter from './components/ToastCenter';
import LaptopDetail from './components/LaptopDetail';
import CustomerService from './components/CustomerService';
import Hero from './components/Hero';
import HotDeals from './components/HotDeals';

const CART_KEY = 'shophub_cart';

function readStoredCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState('home');
  const [user, setUser] = useState(getSession());
  const [cart, setCart] = useState(readStoredCart);
  const [showCart, setShowCart] = useState(false);
  const [category, setCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [dealsOnly, setDealsOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState([]);
  const [productStatus, setProductStatus] = useState('loading');
  const [productError, setProductError] = useState('');
  const [toasts, setToasts] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const isDetailView = /^\/(?:product|laptop)\/[^/]+$/.test(location.pathname);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    let active = true;

    fetchDashboardProducts({ limit: 0 })
      .then((items) => {
        if (active) {
          setProducts(items);
          setProductStatus('ready');
        }
      })
      .catch((error) => {
        if (active) {
          setProductStatus('error');
          setProductError(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const reloadProducts = () => {
    setProductStatus('loading');
    setProductError('');
    fetchDashboardProducts({ limit: 0 })
      .then((items) => {
        setProducts(items);
        setProductStatus('ready');
      })
      .catch((error) => {
        setProductStatus('error');
        setProductError(error.message);
      });
  };

  const navigateTo = (nextView) => {
    setView(nextView);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const showToast = (message, variant = 'success') => {
    setToasts((current) => [
      ...current,
      { id: `${Date.now()}-${Math.random()}`, message, variant },
    ]);
  };

  const closeToast = (id) =>
    setToasts((current) => current.filter((toast) => toast.id !== id));

  const addToCart = (product, qty = 1) => {
    const stock = Number(product.stock ?? 0);
    if (stock <= 0) {
      showToast('This product is out of stock.', 'warning');
      return;
    }
    const existing = cart.find((item) => item.id === product.id);
    const currentQty = existing ? existing.quantity : 0;
    const requestedTotal = currentQty + qty;
    if (requestedTotal > stock) {
      showToast(`Only ${stock} units are available.`, 'warning');
      return;
    }
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id);
      if (found) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
    showToast(`Added ${qty > 1 ? `${qty} × ` : ''}${product.name} to Cart.`, 'success');
  };

  const changeQty = (id, change) => {
    const item = cart.find((entry) => entry.id === id);
    if (item && change > 0 && item.quantity >= item.stock) {
      showToast(`Only ${item.stock} units are available.`, 'warning');
      return;
    }
    setCart((prev) =>
      prev
        .map((entry) => (entry.id === id ? { ...entry, quantity: entry.quantity + change } : entry))
        .filter((entry) => entry.quantity > 0)
    );
    showToast('Cart quantity updated.', 'info');
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed from Cart.', 'warning');
  };

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    if (loggedInUser.is_admin) {
      navigateTo('admin');
    } else {
      navigateTo('home');
    }
    showToast(`Welcome, ${loggedInUser.name}.`, 'success');
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setCategory('All');
    navigateTo('home');
    showToast('You have signed out.', 'info');
  };

  const handleCheckout = async () => {
    if (!user) {
      setShowCart(false);
      navigateTo('login');
      return;
    }
    if (cart.length === 0) return;
    try {
      await placeOrder(user.phone, cart);
      setCart([]);
      setShowCart(false);
      navigateTo('profile');
      showToast('Order placed successfully.', 'success');
    } catch (error) {
      showToast(error.message, 'danger');
    }
  };

  const handleQuickCollection = (mode) => {
    if (mode === 'all') {
      setCategory('All');
      setPriceRange('all');
      setMinRating(0);
      setSearchQuery('');
      setDealsOnly(false);
      setSortBy('featured');
    } else if (mode === 'deals') {
      setCategory('All');
      setDealsOnly(true);
      setSortBy('discount-desc');
    } else if (mode === 'top-rated') {
      setCategory('All');
      setDealsOnly(false);
      setSortBy('rating-desc');
    }
    navigateTo('home');
  };

  const handleGoOrders = () => {
    navigateTo(user ? 'profile' : 'login');
  };

  const categories = useMemo(
    () => [...new Set(products.map((item) => item.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const range = getPriceRange(priceRange);

    const matched = products.filter((product) => {
      const categoryMatches = category === 'All' || product.category === category;
      const priceMatches = product.price >= range.min && product.price < range.max;
      const ratingMatches = Number(product.rating || 0) >= minRating;
      const dealMatches = !dealsOnly || product.discountPercentage >= 12;
      const searchMatches =
        !normalizedSearch ||
        [
          product.name,
          product.brand,
          product.category,
          product.description,
          ...(product.tags || []),
        ].some((value) => String(value || '').toLowerCase().includes(normalizedSearch));

      return categoryMatches && priceMatches && ratingMatches && dealMatches && searchMatches;
    });

    if (sortBy === 'price-asc') {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating-desc') {
      return [...matched].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'discount-desc') {
      return [...matched].sort((a, b) => b.discountPercentage - a.discountPercentage);
    }
    return matched;
  }, [products, category, priceRange, minRating, searchQuery, sortBy, dealsOnly]);

  const clearAllFilters = () => {
    setCategory('All');
    setPriceRange('all');
    setMinRating(0);
    setDealsOnly(false);
    setSortBy('featured');
    setSearchQuery('');
  };

  const detailViewContent = (
    <LaptopDetail
      user={user}
      onAdd={addToCart}
      onBuyNow={(item, qty) => {
        addToCart(item, qty);
        setShowCart(true);
      }}
      onSelectCategory={(cat) => {
        setCategory(cat);
        setDealsOnly(false);
        navigateTo('home');
      }}
      onSearchBrand={(brand) => {
        setSearchQuery(brand);
        navigateTo('home');
      }}
    />
  );

  const homeContent = (
    <>
      <Hero
        onExplore={() => navigateTo('home')}
        onDeals={() => handleQuickCollection('deals')}
      />
      <HotDeals
        products={products}
        onSelectCategory={(cat) => {
          setCategory(cat);
          setDealsOnly(false);
        }}
        onShowDeals={() => handleQuickCollection('deals')}
      />

      <div className="shop-layout">
        <button
          type="button"
          className="filter-toggle"
          onClick={() => setShowFilters((prev) => !prev)}
          aria-expanded={showFilters}
        >
          <span>{showFilters ? 'Close filters' : 'Filters & Departments'}</span>
          {(category !== 'All' || priceRange !== 'all' || minRating > 0 || dealsOnly) && (
            <span className="filter-active-dot" aria-label="Active filters">•</span>
          )}
        </button>
        <DashboardFilters
          className={showFilters ? 'open' : ''}
          categories={categories}
          selectedCategory={category}
          onCategory={setCategory}
          selectedPrice={priceRange}
          onPrice={setPriceRange}
          minRating={minRating}
          onMinRating={setMinRating}
          dealsOnly={dealsOnly}
          onDealsOnly={setDealsOnly}
          onClear={clearAllFilters}
          onClose={() => setShowFilters(false)}
        />
        <div className="shop-content">
          <div
            className={`filter-backdrop ${showFilters ? 'open' : ''}`}
            onClick={() => setShowFilters(false)}
            aria-hidden={!showFilters}
          ></div>
          {productStatus === 'loading' && (
            <p className="catalog-message">Loading products from DummyJSON...</p>
          )}
          {productStatus === 'error' && (
            <div className="catalog-message error">
              <p>{productError}</p>
              <button type="button" className="amz-btn-primary" onClick={reloadProducts}>Try again</button>
            </div>
          )}
          {productStatus === 'ready' && (
            <LaptopGrid
              laptops={filteredProducts}
              onAdd={addToCart}
              category={category}
              dealsOnly={dealsOnly}
              sortBy={sortBy}
              onSortChange={setSortBy}
              searchQuery={searchQuery}
            />
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      <Navbar
        user={user}
        cartCount={count}
        activeView={view}
        categories={categories}
        selectedCategory={category}
        searchQuery={searchQuery}
        onCategorySelect={(nextCat) => {
          setCategory(nextCat);
          setDealsOnly(false);
          navigateTo('home');
        }}
        onSearch={(value) => {
          setSearchQuery(value);
          if (location.pathname !== '/') navigate('/');
          if (view !== 'home') setView('home');
        }}
        onCartClick={() => setShowCart(true)}
        onNavigate={navigateTo}
        onQuickCollection={handleQuickCollection}
        onOpenAllMenu={() => {
          navigateTo('home');
          setShowFilters(true);
        }}
        onGoOrders={handleGoOrders}
        onLogout={handleLogout}
      />

      <main className="amz-main">
        {isDetailView ? (
          <Routes>
            <Route path="/product/:id" element={detailViewContent} />
            <Route path="/laptop/:id" element={detailViewContent} />
          </Routes>
        ) : view === 'admin' && user?.is_admin ? (
          <AdminPanel />
        ) : view === 'profile' && user ? (
          <ProfilePage user={user} onUserUpdate={setUser} />
        ) : view === 'help' ? (
          <CustomerService
            user={user}
            onNavigate={navigateTo}
            onGoOrders={handleGoOrders}
          />
        ) : view === 'login' || view === 'register' ? (
          <AuthPage
            key={view}
            mode={view === 'register' ? 'register' : 'login'}
            onSuccess={handleAuthSuccess}
            onSwitch={navigateTo}
          />
        ) : (
          homeContent
        )}
      </main>

      {showCart && (
        <Cart
          items={cart}
          onChangeQty={changeQty}
          onRemove={removeItem}
          onClose={() => setShowCart(false)}
          onCheckout={handleCheckout}
          loggedIn={!!user}
        />
      )}
      <ToastCenter toasts={toasts} onClose={closeToast} />
      <Footer
        onNavigate={navigateTo}
        onQuickCollection={handleQuickCollection}
        onGoOrders={handleGoOrders}
      />
    </>
  );
}