import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Header() {
  const { user, cart, wishlist, notifications, logout, refreshNotifications } = useApp();
  const [search, setSearch] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setShowAccount(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(search)}`);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">TT</span>
          <span className="brand-name">TechTrade</span>
        </Link>

        <nav className="main-nav">
          <Link to="/" className={isActive('/') ? 'active' : ''}>Home</Link>
          <Link to="/shop" className={isActive('/shop') ? 'active' : ''}>Shop</Link>
          <Link to="/compare" className={isActive('/compare') ? 'active' : ''}>Compare</Link>
          <Link to="/sell" className={isActive('/sell') ? 'active' : ''}>Sell</Link>
        </nav>

        <form className="header-search" onSubmit={onSearch}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <input
            placeholder="Search laptops, phones, TVs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <div className="header-actions">
          <div className="notif-wrap" ref={notifRef}>
            <button
              className="icon-btn"
              aria-label="Notifications"
              onClick={() => { setShowNotifs((s) => !s); if (!showNotifs) refreshNotifications(); }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="1.8"/></svg>
              {notifications.unread_count > 0 && <span className="badge">{notifications.unread_count}</span>}
            </button>
            {showNotifs && (
              <div className="dropdown notif-dropdown">
                <div className="dropdown-title">Notifications</div>
                {notifications.notifications.length === 0 ? (
                  <div className="dropdown-empty">No notifications yet.</div>
                ) : (
                  <ul>
                    {notifications.notifications.slice(0, 8).map((n) => (
                      <li key={n.id} className={n.is_read ? '' : 'unread'}>
                        <p>{n.message}</p>
                        <span>{new Date(n.created_at).toLocaleDateString()}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7.5-4.6-10-9.3C.5 8 2.3 4.5 6 4.5c2.1 0 3.6 1 6 3 2.4-2 3.9-3 6-3 3.7 0 5.5 3.5 4 7.2C19.5 16.4 12 21 12 21z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </Link>

          <Link to="/cart" className="icon-btn" aria-label="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 6h15l-1.5 9h-12z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M6 6L5 2H2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="9" cy="20" r="1.4" fill="currentColor"/><circle cx="18" cy="20" r="1.4" fill="currentColor"/></svg>
            {cart.count > 0 && <span className="badge">{cart.count}</span>}
          </Link>

          {user ? (
            <div className="notif-wrap" ref={accountRef}>
              <button className="account-btn" onClick={() => setShowAccount((s) => !s)}>
                <span className="avatar">{user.username[0].toUpperCase()}</span>
              </button>
              {showAccount && (
                <div className="dropdown account-dropdown">
                  <div className="dropdown-title">{user.first_name || user.username}</div>
                  <Link to="/account" onClick={() => setShowAccount(false)}>My Profile</Link>
                  <Link to="/orders" onClick={() => setShowAccount(false)}>My Orders</Link>
                  <Link to="/sell/listings" onClick={() => setShowAccount(false)}>My Listings</Link>
                  <button className="dropdown-logout" onClick={() => { logout(); setShowAccount(false); navigate('/'); }}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
