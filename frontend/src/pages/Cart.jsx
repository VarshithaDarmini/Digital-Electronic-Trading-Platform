import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import EmptyState from '../components/EmptyState';

export default function Cart() {
  const { cart, updateCartItem, removeCartItem } = useApp();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="container">
        <EmptyState icon="🛒" title="Your cart is empty" message="Looks like you haven't added anything yet." actionLabel="Continue Shopping" actionTo="/shop" />
      </div>
    );
  }

  const subtotal = cart.subtotal;
  const delivery = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + delivery;

  return (
    <div className="container cart-page">
      <h1 className="page-title">Shopping Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.product_detail.image} alt={item.product_detail.name} />
              <div className="cart-item-info">
                <span className="product-brand">{item.product_detail.brand}</span>
                <Link to={`/product/${item.product}`}><h3>{item.product_detail.name}</h3></Link>
                <p className="price">₹{Number(item.product_detail.price).toLocaleString('en-IN')}</p>
              </div>
              <div className="qty-stepper">
                <button onClick={() => updateCartItem(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCartItem(item.id, item.quantity + 1)}>+</button>
              </div>
              <div className="cart-item-subtotal">₹{item.subtotal.toLocaleString('en-IN')}</div>
              <button className="remove-btn" onClick={() => removeCartItem(item.id)} aria-label="Remove">✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{delivery === 0 ? 'Free' : `₹${delivery}`}</span></div>
          <div className="summary-row total"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
          <button className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          <Link to="/shop" className="btn btn-outline btn-block">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
