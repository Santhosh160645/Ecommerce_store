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

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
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

function LaptopIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="17" x2="16" y2="17" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function SmartphoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}

function TabletIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}

function FragranceIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      <path d="M12 8c-2 0-3.5 1.5-3.5 3.5S10 15 12 15s3.5-1.5 3.5-3.5S14 8 12 8z" />
    </svg>
  );
}

function FurnitureIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6V4a2 2 0 0 0-2-2h-4" />
      <path d="M2 6v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6" />
      <path d="M6 10v8M10 10v8M14 10v8M18 10v8" />
    </svg>
  );
}

function BeautyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 0 1 5 5v2" />
      <path d="M12 2a5 5 0 0 0-5 5v2" />
      <path d="M7 19h10" />
      <path d="M12 4v16" />
      <path d="M7 19a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2" />
    </svg>
  );
}

function GroceryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 7h20" />
      <path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" />
      <path d="M10 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function WatchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="7" />
      <path d="M12 9v3l2 2" />
    </svg>
  );
}

function AudioIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a9 9 0 0 0-9-9" />
      <path d="M3 19a9 9 0 0 1 9-9" />
    </svg>
  );
}

function FashionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 0 1 5 5v2" />
      <path d="M12 2a5 5 0 0 0-5 5v2" />
      <path d="M7 19h10" />
      <path d="M12 4v16" />
    </svg>
  );
}

function ApplianceIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="18" rx="2" />
      <path d="M8 13h8M8 17h4" />
      <circle cx="16" cy="9" r="1" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function SportsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a5 5 0 0 1 5 5v2" />
      <path d="M12 2a5 5 0 0 0-5 5v2" />
      <path d="M7 19h10" />
      <path d="M12 4v16" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ToysIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function AutoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.3-1.4.7l-1.1.9C2.3 7.6 2 8.4 2 9.7v7c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}

const CATEGORY_ICONS = {
  laptops: LaptopIcon,
  smartphones: SmartphoneIcon,
  tablets: TabletIcon,
  'mobile-accessories': SmartphoneIcon,
  fragrances: FragranceIcon,
  furniture: FurnitureIcon,
  'home-decoration': FurnitureIcon,
  'kitchen-accessories': ApplianceIcon,
  beauty: BeautyIcon,
  groceries: GroceryIcon,
  'mens-watches': WatchIcon,
  'womens-bags': FashionIcon,
  sunglasses: FashionIcon,
  audio: AudioIcon,
  headphones: AudioIcon,
  earphones: AudioIcon,
  smartwatches: WatchIcon,
  wearables: WatchIcon,
  fitness: SportsIcon,
  appliances: ApplianceIcon,
  books: BookIcon,
  sports: SportsIcon,
  toys: ToysIcon,
  automotive: AutoIcon,
  fashion: FashionIcon,
};

const getCategoryIcon = (category) => CATEGORY_ICONS[category] || LaptopIcon;

export default function Navbar({
  user,
  cartCount,
  activeView,
  categories = [],
  selectedCategory = 'All',
  searchQuery,
  onCategorySelect,
  onSearch,
  onSearchSubmit,
  onCartClick,
  onNavigate,
  onQuickCollection,
  onOpenAllMenu,
  onGoOrders,
  onLogout,
  onWishlist,
}) {
  const submitSearch = (event) => {
    event.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery, selectedCategory);
      return;
    }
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
            onClick={() => onNavigate?.('home')}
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
            <span className="deliver-text">
              <small>Deliver to</small>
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
                {user.role === 'seller' && (
                  <motion.div
                    className="amz-nav-stack-wrapper"
                    whileHover={{ y: -2 }}
                  >
                    <button
                      type="button"
                      className="amz-nav-stack link-btn"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onNavigate('sellerDashboard')}
                    >
                      <small>Seller</small>
                      <strong>Dashboard</strong>
                    </button>
                  </motion.div>
                )}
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
                      <small>Admin</small>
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
                    onClick={() => onNavigate('seller')}
                    disabled={activeView === 'seller'}
                  >
                    <small>Sell on</small>
                    <strong>ShopHub</strong>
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
          {fallbackDepartments.map((cat) => {
            const Icon = getCategoryIcon(cat);
            return (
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
                <Icon />
                <span>{formatCategoryLabel(cat)}</span>
              </motion.button>
            );
          })}
          <motion.button
            type="button"
            className="nav-icon-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onWishlist || (() => onNavigate(user ? 'profile' : 'login'))}
            aria-label="Wishlist"
          >
            <HeartIcon />
            <span>Wishlist</span>
          </motion.button>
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
