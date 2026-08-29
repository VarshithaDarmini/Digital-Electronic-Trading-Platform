import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart, showToast } = useApp();

  const moveToCart = async (item) => {
    await addToCart(item.product, 1);
    await toggleWishlist(item.product);
    showToast('Moved to cart', 'success');
  };

  if (wishlist.length === 0) {
    return (
      <div className="container">
        <EmptyState icon="♡" title="Your wishlist is empty" message="Save products you love to find them here later." actionLabel="Browse Products" actionTo="/shop" />
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">My Wishlist</h1>
      <div className="wishlist-grid">
        {wishlist.map((item) => (
          <div key={item.id} className="wishlist-card">
            <Link to={`/product/${item.product}`}>
              <img src={item.product_detail.image} alt={item.product_detail.name} />
            </Link>
            <div className="wishlist-card-body">
              <span className="product-brand">{item.product_detail.brand}</span>
              <Link to={`/product/${item.product}`}><h3>{item.product_detail.name}</h3></Link>
              <p className="price">₹{Number(item.product_detail.price).toLocaleString('en-IN')}</p>
              {item.price_drop > 0 && (
                <p className="price-drop-note">📉 Price dropped ₹{item.price_drop.toLocaleString('en-IN')} since you saved this</p>
              )}
              <div className="wishlist-actions">
                <button className="btn btn-primary btn-sm" onClick={() => moveToCart(item)}>Move to Cart</button>
                <button className="btn btn-outline btn-sm" onClick={() => toggleWishlist(item.product)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
