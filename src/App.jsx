import ProfilePage from './components/ProfilePage';
import { getSession, logoutUser, placeOrder } from './auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import { fetchDashboardProducts } from './api';
import Navbar from './components/Navbar';
import LaptopGrid from './components/LaptopGrid';
import Cart from './components/Cart';
import AuthPage from './components/AuthPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import Footer from './components/Footer';
import { getPriceRange } from './priceRanges';
import AdminPanel from './components/AdminPanel';
import AdminLayout from './components/AdminLayout';
import DashboardFilters from './components/DashboardFilters';
import ToastCenter from './components/ToastCenter';
import LaptopDetail from './components/LaptopDetail';
import CustomerService from './components/CustomerService';
import ScrollToTop from './components/ScrollToTop';
import Hero from './components/Hero';
import FlashDeals from './components/FlashDeals';
import HomeSections from './components/HomeSections';
import WishlistPage from './components/WishlistPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import OrderConfirmationPage from './components/OrderConfirmationPage';
import SellerLandingPage from './components/SellerLandingPage';
import SellerRegisterPage from './components/SellerRegisterPage';
import SellerLoginPage from './components/SellerLoginPage';
import SellerLayout from './components/SellerLayout';
import SellerDashboard from './components/SellerDashboard';
import SellerProducts from './components/SellerProducts';
import SellerAddProduct from './components/SellerAddProduct';
import SellerOrders from './components/SellerOrders';
import SellerInventory from './components/SellerInventory';
import SellerEarnings from './components/SellerEarnings';
import SellerReviews from './components/SellerReviews';
import SellerSettings from './components/SellerSettings';

const CART_KEY = 'shophub_cart';

function readStoredCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function resolveRoute(pathname) {
  if (pathname === '/wishlist') return { view: 'wishlist', category: 'All' };
  if (pathname === '/help') return { view: 'help', category: 'All' };
  if (pathname === '/cart') return { view: 'cart', category: 'All' };
  if (pathname === '/checkout') return { view: 'checkout', category: 'All' };
  if (pathname.startsWith('/order-confirmation/')) return { view: 'orderConfirmation', category: 'All' };
  if (pathname === '/profile') return { view: 'profile', category: 'All' };
  if (pathname === '/login') return { view: 'login', category: 'All' };
  if (pathname === '/register') return { view: 'register', category: 'All' };
  if (pathname === '/forgot-password') return { view: 'forgotPassword', category: 'All' };
  if (pathname === '/reset-password') return { view: 'resetPassword', category: 'All' };
  if (pathname === '/admin') return { view: 'admin', category: 'All' };
  if (pathname === '/seller') return { view: 'seller', category: 'All' };
  if (pathname === '/seller/register') return { view: 'sellerRegister', category: 'All' };
  if (pathname === '/seller/login') return { view: 'sellerLogin', category: 'All' };
  if (pathname === '/seller/dashboard') return { view: 'sellerDashboard', category: 'All' };
  if (pathname === '/seller/products') return { view: 'sellerProducts', category: 'All' };
  if (pathname === '/seller/add-product') return { view: 'sellerAddProduct', category: 'All' };
  if (pathname === '/seller/orders') return { view: 'sellerOrders', category: 'All' };
  if (pathname === '/seller/inventory') return { view: 'sellerInventory', category: 'All' };
  if (pathname === '/seller/earnings') return { view: 'sellerEarnings', category: 'All' };
  if (pathname === '/seller/reviews') return { view: 'sellerReviews', category: 'All' };
  if (pathname === '/seller/settings') return { view: 'sellerSettings', category: 'All' };
  if (pathname.startsWith('/store/')) return { view: 'sellerStore', category: 'All' };
  if (pathname === '/all-products') return { view: 'all-products', category: 'All' };
  if (pathname.startsWith('/product/') || pathname.startsWith('/laptop/')) {
    return { view: 'home', category: 'All' };
  }
  if (pathname !== '/') {
    const slug = pathname.replace(/^\/+/, '');
    if (slug) return { view: 'category', category: slug };
  }
  return { view: 'home', category: 'All' };
}

export default function App() {
  const initialRoute = resolveRoute(typeof window === 'undefined' ? '/' : window.location.pathname);
  const [view, setView] = useState(initialRoute.view);
  const [profileTab, setProfileTab] = useState('orders');
  const [user, setUser] = useState(getSession());
  const [cart, setCart] = useState(readStoredCart);
  const [showCart, setShowCart] = useState(false);
  const [category, setCategory] = useState(initialRoute.category);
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

  useEffect(() => {
    const next = resolveRoute(location.pathname);
    setView(next.view);

    if (next.view === 'home') {
      setCategory('All');
      setPriceRange('all');
      setMinRating(0);
      setSearchQuery('');
      setSortBy('featured');
      setDealsOnly(false);
    } else if (next.view === 'all-products') {
      setCategory('All');
    } else if (next.view === 'category') {
      setCategory(next.category);
      setDealsOnly(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === '/profile' && !user) {
      navigate('/login', { replace: true });
    }

    if (user?.is_admin && location.pathname === '/') {
      navigate('/admin', { replace: true });
    }

    if (user?.role === 'seller' && location.pathname === '/') {
      navigate('/seller/dashboard', { replace: true });
    }

    if (location.pathname === '/admin' && !user?.is_admin) {
      if (user) {
        if (user.role === 'seller') {
          navigate('/seller/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
        navigate('/login', { replace: true });
      }
    }

    const sellerPublicPaths = ['/seller', '/seller/register', '/seller/login'];
    if (
      location.pathname.startsWith('/seller') &&
      !sellerPublicPaths.includes(location.pathname) &&
      !user?.is_admin &&
      user?.role !== 'seller'
    ) {
      if (user) {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [location.pathname, user, navigate]);

  const pathForView = (nextView) => {
    if (nextView === 'admin') return '/admin';
    if (nextView === 'profile') return '/profile';
    if (nextView === 'login') return '/login';
    if (nextView === 'register') return '/register';
    if (nextView === 'seller') return '/seller';
    if (nextView === 'sellerRegister') return '/seller/register';
    if (nextView === 'sellerLogin') return '/seller/login';
    if (nextView === 'sellerDashboard') return '/seller/dashboard';
    if (nextView === 'sellerProducts') return '/seller/products';
    if (nextView === 'sellerAddProduct') return '/seller/add-product';
    if (nextView === 'sellerOrders') return '/seller/orders';
    if (nextView === 'sellerInventory') return '/seller/inventory';
    if (nextView === 'sellerEarnings') return '/seller/earnings';
    if (nextView === 'sellerReviews') return '/seller/reviews';
    if (nextView === 'sellerSettings') return '/seller/settings';
    if (nextView === 'forgotPassword') return '/forgot-password';
    if (nextView === 'resetPassword') return '/reset-password';
    if (nextView === 'help') return '/help';
    if (nextView === 'wishlist') return '/wishlist';
    if (nextView === 'cart') return '/cart';
    if (nextView === 'checkout') return '/checkout';
    if (nextView === 'orderConfirmation') return '/order-confirmation';
    if (nextView === 'all-products' || nextView === 'category') return '/all-products';
    return '/';
  };

  const navigateTo = (nextView) => {
    setView(nextView);
    navigate(pathForView(nextView));
  };

  const goToCollection = ({
    category: nextCategory = 'All',
    dealsOnly: nextDealsOnly = false,
    sortBy: nextSortBy = 'featured',
    searchQuery: nextSearchQuery = '',
  }) => {
    setCategory(nextCategory);
    setDealsOnly(nextDealsOnly);
    setSortBy(nextSortBy);
    setSearchQuery(nextSearchQuery);
    navigate(nextCategory === 'All' ? '/all-products' : `/${nextCategory}`);
    setView(nextCategory === 'All' ? 'all-products' : 'category');
  };

  const MAX_TOASTS = 3;

  const showToast = useCallback((message, variant = 'success') => {
    setToasts((current) => {
      // Replace an existing toast with the same message so repeated actions
      // restart its timer instead of stacking duplicates.
      const withoutSame = current.filter((t) => t.message !== message || t.variant !== variant);
      const next = [...withoutSame, { id: `${Date.now()}-${Math.random()}`, message, variant }];
      return next.slice(-MAX_TOASTS);
    });
  }, []);

  const closeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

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

  const handleBuyNow = (item, qty) => {
    addToCart(item, qty);
    if (user) {
      navigateTo('checkout');
    } else {
      navigateTo('login');
    }
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'seller') {
      navigateTo('sellerDashboard');
    } else if (loggedInUser.is_admin) {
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

  const handleCheckout = async ({ closeDrawer = true } = {}) => {
    if (!user) {
      if (closeDrawer) setShowCart(false);
      navigateTo('login');
      return;
    }
    if (cart.length === 0) return;
    if (closeDrawer) setShowCart(false);
    navigateTo('checkout');
  };

  const handleQuickCollection = (mode) => {
    if (mode === 'all') {
      goToCollection({ category: 'All', dealsOnly: false, sortBy: 'featured', searchQuery: '' });
    } else if (mode === 'deals') {
      goToCollection({ category: 'All', dealsOnly: true, sortBy: 'discount-desc', searchQuery: '' });
    } else if (mode === 'top-rated') {
      goToCollection({ category: 'All', dealsOnly: false, sortBy: 'rating-desc', searchQuery: '' });
    }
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
    const reset = () => {
      setCategory('All');
      setPriceRange('all');
      setMinRating(0);
      setDealsOnly(false);
      setSortBy('featured');
      setSearchQuery('');
    };

    if (view === 'home') {
      reset();
    } else {
      goToCollection({ category: 'All', dealsOnly: false, sortBy: 'featured', searchQuery: '' });
    }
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
        goToCollection({ category: cat, dealsOnly: false, sortBy: 'featured', searchQuery: '' });
      }}
    />
  );

  const shopLayout = (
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
        onCategory={(nextCategory) =>
          goToCollection({
            category: nextCategory,
            dealsOnly: false,
            sortBy,
            searchQuery,
          })
        }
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
            onBuyNow={handleBuyNow}
            category={category}
            dealsOnly={dealsOnly}
            sortBy={sortBy}
            onSortChange={setSortBy}
            searchQuery={searchQuery}
            title={category === 'All' && view !== 'home' ? 'All Products' : undefined}
          />
        )}
      </div>
    </div>
  );

  const homeContent = (
    <>
      <Hero
        onExplore={() => handleQuickCollection('all')}
        onDeals={() => handleQuickCollection('deals')}
      />
      <FlashDeals
        products={products}
        onShowDeals={() => handleQuickCollection('deals')}
        onAddToCart={addToCart}
      />

      <HomeSections
        products={products}
        onSelectCategory={(cat) =>
          goToCollection({ category: cat, dealsOnly: false, sortBy: 'featured', searchQuery: '' })
        }
        onShowDeals={() => handleQuickCollection('deals')}
        onShowTopRated={() => handleQuickCollection('top-rated')}
        onAddToCart={addToCart}
        onBuyNow={handleBuyNow}
      />

      {shopLayout}
    </>
  );

  return (
    <>
      <ScrollToTop />
      <Navbar
        user={user}
        cartCount={count}
        activeView={view}
        categories={categories}
        selectedCategory={category}
        searchQuery={searchQuery}
onCategorySelect={(nextCat) =>
          goToCollection({
            category: nextCat,
            dealsOnly: false,
            sortBy,
            searchQuery,
          })
        }
        onSearch={(value) => setSearchQuery(value)}
        onSearchSubmit={(value, selectedCategory) =>
          goToCollection({
            category: selectedCategory,
            dealsOnly: false,
            sortBy,
            searchQuery: value,
          })
        }
        onCartClick={() => navigateTo('cart')}
        onNavigate={navigateTo}
        onWishlist={() => {
          setProfileTab('wishlist');
          navigateTo('wishlist');
        }}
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
        ) : view === 'wishlist' ? (
          <WishlistPage
            user={user}
            products={products}
            onAdd={addToCart}
            onBuyNow={handleBuyNow}
            onNotify={showToast}
          />
        ) : view === 'cart' ? (
          <CartPage
            items={cart}
            onChangeQty={changeQty}
            onRemove={removeItem}
            onCheckout={() => handleCheckout({ closeDrawer: false })}
            loggedIn={!!user}
          />
        ) : view === 'checkout' ? (
          <CheckoutPage
            items={cart}
            user={user}
            onClearCart={() => setCart([])}
            onNotify={showToast}
          />
        ) : view === 'orderConfirmation' ? (
          <OrderConfirmationPage user={user} />
        ) : view === 'profile' && user ? (
          <ProfilePage
            user={user}
            onUserUpdate={setUser}
            onAdd={addToCart}
            onBuyNow={handleBuyNow}
            initialTab={profileTab}
          />
        ) : view === 'profile' ? (
          <div className="catalog-message">Redirecting to sign in...</div>
        ) : view === 'help' ? (
          <CustomerService
            user={user}
            onNavigate={navigateTo}
            onGoOrders={handleGoOrders}
          />
        ) : view === 'forgotPassword' ? (
          <ForgotPasswordPage />
        ) : view === 'resetPassword' ? (
          <ResetPasswordPage />
        ) : view === 'login' || view === 'register' ? (
          <AuthPage
            key={view}
            mode={view === 'register' ? 'register' : 'login'}
            onSuccess={handleAuthSuccess}
            onSwitch={navigateTo}
          />
        ) : view === 'admin' ? (
          user?.is_admin ? (
            <AdminLayout>
              <AdminPanel />
            </AdminLayout>
          ) : null
        ) : view === 'seller' ? (
          <SellerLandingPage />
        ) : view === 'sellerRegister' ? (
          <SellerRegisterPage />
        ) : view === 'sellerLogin' ? (
          <SellerLoginPage />
        ) : view === 'sellerDashboard' ? (
          <SellerLayout>
            <SellerDashboard />
          </SellerLayout>
        ) : view === 'sellerProducts' ? (
          <SellerLayout>
            <SellerProducts />
          </SellerLayout>
        ) : view === 'sellerAddProduct' ? (
          <SellerLayout>
            <SellerAddProduct />
          </SellerLayout>
        ) : view === 'sellerOrders' ? (
          <SellerLayout>
            <SellerOrders />
          </SellerLayout>
        ) : view === 'sellerInventory' ? (
          <SellerLayout>
            <SellerInventory />
          </SellerLayout>
        ) : view === 'sellerEarnings' ? (
          <SellerLayout>
            <SellerEarnings />
          </SellerLayout>
        ) : view === 'sellerReviews' ? (
          <SellerLayout>
            <SellerReviews />
          </SellerLayout>
        ) : view === 'sellerSettings' ? (
          <SellerLayout>
            <SellerSettings />
          </SellerLayout>
        ) : view === 'all-products' || view === 'category' ? (
          shopLayout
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