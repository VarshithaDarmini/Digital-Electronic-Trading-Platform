import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProductCard({ product, onCompareToggle, isComparing }) {
  const { user, wishlist, toggleWishlist, addToCart, showToast } = useApp();
  const inWishlist = wishlist.some((w) => w.product === product.id);

  const guard = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast('Please login to continue', 'info');
      return;
    }

    fn();
  };

  const imageUrl = product.image?.startsWith('http')
    ? product.image
    : `http://127.0.0.1:8000${product.image}`;

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card-image">
        <img
          src={imageUrl}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
        />

        {product.discount_percent > 0 && (
          <span className="chip chip-sale">
            -{product.discount_percent}%
          </span>
        )}

        {!product.in_stock && (
          <span className="chip chip-oos">
            Out of Stock
          </span>
        )}

        <button
          className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
          onClick={guard(() => toggleWishlist(product.id))}
          aria-label="Toggle wishlist"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={inWishlist ? '#E4483F' : 'none'}
          >
            <path
              d="M12 21s-7.5-4.6-10-9.3C.5 8 2.3 4.5 6 4.5c2.1 0 3.6 1 6 3 2.4-2 3.9-3 6-3 3.7 0 5.5 3.5 4 7.2C19.5 16.4 12 21 12 21z"
              stroke={inWishlist ? '#E4483F' : 'currentColor'}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>

        <h3 className="product-name">{product.name}</h3>

        <div className="product-rating">
          <span className="stars">
            ★ {product.rating}
          </span>

          <span className="review-count">
            ({product.review_count})
          </span>
        </div>

        <div className="product-price-row">
          <span className="price">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>

          {product.original_price && product.discount_percent > 0 && (
            <span className="price-strike">
              ₹{Number(product.original_price).toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <div className="product-card-actions">
          {onCompareToggle && (
            <button
              className={`btn btn-outline btn-xs ${
                isComparing ? 'active' : ''
              }`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCompareToggle(product);
              }}
            >
              {isComparing ? '✓ Comparing' : '⚖ Compare'}
            </button>
          )}

          <button
            className="btn btn-primary btn-xs"
            disabled={!product.in_stock}
            onClick={guard(() => addToCart(product.id, 1))}
          >
            {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </Link>
  );
}