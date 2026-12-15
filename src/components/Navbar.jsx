export default function Navbar({ user, cartCount, onCartClick, onNavigate, onLogout }) {
  return (
    <header className="nav">
      <button className="brand link-btn" onClick={() => onNavigate('home')}>
        <img className="brand-logo" src="/lapstore-logo.svg" alt="" />
        <span>LapStore</span>
      </button>
      <nav className="nav-actions">
        <button className="link-btn" onClick={onCartClick}>Cart ({cartCount})</button>
        {user ? (
          <>
            <button className="link-btn" onClick={() => onNavigate('profile')}>
              Hi, {user.name.split(' ')[0]}
        </button>
            <button className="link-btn" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <>
            <button className="link-btn" onClick={() => onNavigate('login')}>Log in</button>
            <button className="btn small" onClick={() => onNavigate('register')}>Register</button>
          </>
        )}
      </nav>
    </header>
  );
}