import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-mark">TT</span>
          <span className="brand-name">TechTrade</span>
          <p>Technology that fits your life. Shop smarter with AI-assisted recommendations, comparison and pricing.</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Shop</h4>
            <Link to="/shop?category=laptop">Laptops</Link>
            <Link to="/shop?category=smartphone">Smartphones</Link>
            <Link to="/shop?category=tv">TVs</Link>
            <Link to="/shop?category=audio">Audio</Link>
          </div>
          <div>
            <h4>TechTrade</h4>
            <Link to="/compare">Compare Products</Link>
            <Link to="/sell">Sell Electronics</Link>
            <Link to="/trade-in">Trade-In & Upgrade</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/orders">My Orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/account">Profile</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© 2026 TechTrade. A electronics marketplace built with React & Django.</div>
      </div>
    </footer>
  );
}
