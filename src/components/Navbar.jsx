import { motion } from 'framer-motion';
import { formatCategoryLabel } from '../api';

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="20" r="1.4" fill="currentColor" />
      <circle cx="18" cy="20" r="1.4" fill="currentColor" />
      <path d="M2 3h3l2.2 10.5a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L20.5 6H6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function DealsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3" />
      <path d="M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3" />
      <path d="M4 12h16" />
      <path d="M12 4v16" />
    </svg>
  );
}

function BestSellersIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function Navbar({
  user,
  cartCount,
  activeView,
  categories = [],
  selectedCategory = 'All',
  searchQuery,
  onCategorySelect,
  onSearch,
  onCartClick,
  onNavigate,
  onQuickCollection,
  onOpenAllMenu,
  onGoOrders,
  onLogout,
}) {
  const submitSearch = (event) => {
    event.preventDefault();
    onNavigate('home');
  };

  const firstName = user ? (user.name || user.email || 'Account').split(' ')[0] : null;
  const quickDepartments = ['laptops', 'smartphones', 'fragrances', 'furniture', 'beauty', 'groceries']
    .filter((slug) => categories.includes(slug));
  const fallbackDepartments = quickDepartments.length ? quickDepartments : categories.slice(0, 6);

  const containerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  return (
    <motion.header
      className="nav amz-header"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="nav-top">
        <motion.div
          className="brand-wrapper"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <button
            type="button"
            className="brand link-btn amz-brand"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onQuickCollection?.('all') || onNavigate('home')}
            aria-label="ShopHub.in Home"
          >
            <img className="brand-logo" src="/shophub-logo.svg" alt="" />
            <span className="amz-brand-text">
              ShopHub<small>.in</small>
            </span>
          </button>
        </motion.div>

        <motion.div
          className="deliver-wrapper"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <button
            type="button"
            className="amz-deliver link-btn"
            whileHover={{ scale: 1.02 }}
            onClick={() => onNavigate(user ? 'profile' : 'login')}
          >
            <PinIcon />
            <span>
              <small>{user ? `Deliver to ${firstName}` : 'Delivering to'}</small>
              <strong>India</strong>
            </span>
          </button>
        </motion.div>

        <motion.div
          className="search-wrapper"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <form className="nav-search" onSubmit={submitSearch}>
            <select
              aria-label="Search category"
              value={selectedCategory}
              onChange={(event) => onCategorySelect?.(event.target.value)}
            >
              <option value="All">All</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {formatCategoryLabel(cat)}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search ShopHub.in"
              aria-label="Search ShopHub.in"
              whileFocus={{ scale: 1.02 }}
            />
            <button type="submit" aria-label="Search" whileHover={{ scale: 1.05 }}>
              <SearchIcon />
            </button>
          </form>
        </motion.div>

        <motion.div
          className="actions-wrapper"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <nav className="nav-actions" aria-label="Account, orders, and cart">
            {user ? (
              <>
                <motion.div
                  className="amz-nav-stack-wrapper"
                  whileHover={{ y: -2 }}
                >
                  <button
                    type="button"
                    className="amz-nav-stack link-btn"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('profile')}
                    aria-label="Account and Lists"
                  >
                    <small>Hello, {firstName}</small>
                    <strong>Account & Lists</strong>
                  </button>
                </motion.div>
                <motion.div
                  className="amz-nav-stack-wrapper amz-hide-xs"
                  whileHover={{ y: -2 }}
                >
                  <button
                    type="button"
                    className="amz-nav-stack link-btn amz-hide-xs"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={onGoOrders}
                  >
                    <small>Returns</small>
                    <strong>& Orders</strong>
                  </button>
                </motion.div>
                {user.is_admin && (
                  <motion.div
                    className="amz-nav-stack-wrapper"
                    whileHover={{ y: -2 }}
                  >
                    <button
                      type="button"
                      className="amz-nav-stack link-btn"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onNavigate('admin')}
                    >
                      <small>Seller</small>
                      <strong>Manage</strong>
                    </button>
                  </motion.div>
                )}
                <button
                  type="button"
                  className="link-btn amz-logout-btn"
                  whileHover={{ scale: 1.03 }}
                  onClick={onLogout}
                >
                  Sign out
                </button>
              </>
              ) : (
              <>
                <motion.div
                  className="amz-nav-stack-wrapper"
                  whileHover={{ y: -2 }}
                >
                  <button
                    type="button"
                    className="amz-nav-stack link-btn"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('login')}
                    disabled={activeView === 'login'}
                    aria-label="Hello, sign in"
                  >
                    <small>Hello, sign in</small>
                    <strong>Account & Lists</strong>
                  </button>
                </motion.div>
                <motion.div
                  className="amz-nav-stack-wrapper amz-hide-xs"
                  whileHover={{ y: -2 }}
                >
                  <button
                    type="button"
                    className="amz-nav-stack link-btn amz-hide-xs"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('help')}
                    disabled={activeView === 'help'}
                  >
                    <small>Need help?</small>
                    <strong>Help</strong>
                  </button>
                </motion.div>
              </>
            )}

            <motion.button
              type="button"
              className="nav-icon-link cart-link amz-cart-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={onCartClick}
              aria-label={`Cart (${cartCount} items)`}
            >
              <span className="amz-cart-icon-wrap">
                <CartIcon />
                <b>{cartCount}</b>
              </span>
              <span className="amz-cart-label">Cart</span>
            </motion.button>
          </nav>
        </motion.div>
      </div>

      <motion.div
        className="nav-bottom-wrapper"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <div className="nav-bottom">
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenAllMenu}
            aria-label="All categories"
          >
            <MenuIcon />
            <span>All</span>
          </motion.button>
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onQuickCollection?.('all')}
            aria-label="All products"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
            <span>All Products</span>
          </motion.button>
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onQuickCollection?.('deals')}
            aria-label="Today's deals"
          >
            <DealsIcon />
            <span>Deals</span>
          </motion.button>
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onQuickCollection?.('top-rated')}
            aria-label="Best sellers"
          >
            <BestSellersIcon />
            <span>Best Sellers</span>
          </motion.button>
          {fallbackDepartments.map((cat) => (
            <motion.button
              key={cat}
              type="button"
              className="nav-icon-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ textTransform: 'capitalize' }}
              onClick={() => onCategorySelect?.(cat)}
              aria-label={formatCategoryLabel(cat)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span>{formatCategoryLabel(cat)}</span>
            </motion.button>
          ))}
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('help')}
            aria-label="Customer service"
          >
            <HelpIcon />
            <span>Support</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.header>
  );
}
