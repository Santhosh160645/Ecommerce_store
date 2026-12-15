import ProfilePage from './components/ProfilePage';
import { getSession, logoutUser, placeOrder } from './auth';
import BrandBar from './components/BrandBar';
import { useEffect, useState } from 'react';
import { fetchLiveLaptops } from './api';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LaptopGrid from './components/LaptopGrid';
import Cart from './components/Cart';
import AuthPage from './components/AuthPage';
import Footer from './components/Footer';
import PriceFilter, { getPriceRange } from './components/PriceFilter';
// import { getSession, logoutUser } from './auth';

export default function App() {
  const [view, setView] = useState('home');          // 'home', 'login' or 'register'
  const [user, setUser] = useState(getSession());    // logged-in user, remembered after refresh
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [brand, setBrand] = useState('All');   // selected brand
  const [priceRange, setPriceRange] = useState('all');
  const [laptops, setLaptops] = useState([]);
  const [laptopStatus, setLaptopStatus] = useState('loading');
  const [laptopError, setLaptopError] = useState('');

  useEffect(() => {
    let active = true;

    fetchLiveLaptops()
      .then((products) => {
        if (active) {
          setLaptops(products);
          setLaptopStatus('ready');
        }
      })
      .catch((error) => {
        if (active) {
          setLaptopStatus('error');
          setLaptopError(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const reloadLaptops = () => {
    setLaptopStatus('loading');
    setLaptopError('');
    fetchLiveLaptops()
      .then((products) => {
        setLaptops(products);
        setLaptopStatus('ready');
      })
      .catch((error) => {
        setLaptopStatus('error');
        setLaptopError(error.message);
      });
  };

  const addToCart = (laptop) => {
    setCart((prev) => {
      const found = prev.find((item) => item.id === laptop.id);
      if (found) {
        return prev.map((item) =>
          item.id === laptop.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...laptop, quantity: 1 }];
    });
  };

  const changeQty = (id, change) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + change } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((item) => item.id !== id));
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  // After a successful login or registration: save the user and go home.
  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setView('home');
  };
const handleLogout = () => {
  logoutUser();
  setUser(null);
  setBrand('All');
  setView('home');
};
  // Turn the cart into an order, then show it in the profile.
  const handleCheckout = async () => {
    if (!user) {
      setShowCart(false);
      setView('login');
      return;
    }
    if (cart.length === 0) return;
    try {
      await placeOrder(user.phone, cart);
      setCart([]);
      setShowCart(false);
      setView('profile');
    } catch (error) {
      window.alert(error.message);
    }
  };

  const handlePriceRange = (range) => {
    setPriceRange(range);
    setBrand('All');
  };

  return (
    <>
      <Navbar
        user={user}
        cartCount={count}
        onCartClick={() => setShowCart(true)}
        onNavigate={setView}
        onLogout={handleLogout}
      />
      {view === 'home' && (
        <>
          <BrandBar laptops={laptops} selected={brand} onSelect={setBrand} />
          <PriceFilter selected={priceRange} onSelect={handlePriceRange} />
        </>
      )}
      <main>
        {view === 'profile' && user ? (
          <ProfilePage user={user} onUserUpdate={setUser} />
        ) : view === 'login' || view === 'register' ? (
          <AuthPage key={view} mode={view === 'register' ? 'register' : 'login'} onSuccess={handleAuthSuccess} onSwitch={setView} />
        ) : (
          <>
            <Hero />
            {laptopStatus === 'loading' && <p className="catalog-message">Loading trending laptops...</p>}
            {laptopStatus === 'error' && (
              <div className="catalog-message error">
                <p>{laptopError}</p>
                <button className="btn small" onClick={reloadLaptops}>Try again</button>
              </div>
            )}
            {laptopStatus === 'ready' && (
              <LaptopGrid
                laptops={laptops}
                onAdd={addToCart}
                brand={brand}
                priceRange={getPriceRange(priceRange)}
              />
            )}
          </>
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
      <Footer />
    </>
  );
}