import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const PAYMENT_METHODS = [
  { value: 'card', label: 'Credit/Debit Card' },
  { value: 'upi', label: 'UPI' },
  { value: 'netbanking', label: 'Net Banking' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'cod', label: 'Cash on Delivery' },
];

export default function Checkout() {
  const { cart, user, refreshCart, showToast } = useApp();
  const [step, setStep] = useState(1);

  const [address, setAddress] = useState({
    full_name: user
      ? `${user.first_name} ${user.last_name}`.trim() || user.username
      : '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [order, setOrder] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paidOrder, setPaidOrder] = useState(null);

  if (cart.items.length === 0 && !paidOrder) {
    return (
      <div className="container">
        <p className="empty-note">
          Your cart is empty.{' '}
          <Link to="/shop">Continue shopping</Link>.
        </p>
      </div>
    );
  }

  const subtotal = cart.subtotal;
  const delivery = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + delivery;

  const submitAddress = (e) => {
    e.preventDefault();

    for (const field of [
      'full_name',
      'phone',
      'address',
      'city',
      'state',
      'pincode',
    ]) {
      if (!address[field]) {
        setError('Please fill in all required fields.');
        return;
      }
    }

    setError('');
    setStep(2);
  };

  const placeOrder = async () => {
    setProcessing(true);
    setError('');

    try {
      const createdOrder = await api.post('/checkout/', {
        ...address,
        payment_method: paymentMethod,
      });

      setOrder(createdOrder);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const completePayment = async () => {
    setProcessing(true);
    setError('');

    try {
      await api.post(
        '/payment/create/',
        { order_id: order.order_id },
        { auth: true }
      );

      const verified = await api.post('/payment/verify/', {
        order_id: order.order_id,
      });

      setPaidOrder(verified);

      await refreshCart();

      showToast('Payment successful', 'success');
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  };

  if (paidOrder) {
    return (
      <div className="container checkout-success">
        <div className="success-card">

          <div className="success-icon">✓</div>

          <h1>Payment Successful</h1>

          <div className="success-details">

            <div>
              <span>Order ID</span>
              <strong>{paidOrder.order_id}</strong>
            </div>

            <div>
              <span>Amount</span>
              <strong>
                ₹{Number(paidOrder.total).toLocaleString('en-IN')}
              </strong>
            </div>

            <div>
              <span>Payment Method</span>
              <strong>
                {
                  PAYMENT_METHODS.find(
                    (m) => m.value === paidOrder.payment.method
                  )?.label
                }
              </strong>
            </div>

            <div>
              <span>Delivery Estimate</span>
              <strong>3-5 business days</strong>
            </div>

          </div>

          <div className="success-actions">
            <Link to="/shop" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="container checkout-page">

      <h1 className="page-title">Checkout</h1>

      <div className="checkout-steps">

        <span className={step >= 1 ? 'active' : ''}>
          1. Delivery Address
        </span>

        <span className={step >= 2 ? 'active' : ''}>
          2. Order Summary
        </span>

        <span className={step >= 3 ? 'active' : ''}>
          3. Payment
        </span>

      </div>

      <div className="checkout-layout">

        <div className="checkout-main">

          {/* STEP 1: DELIVERY ADDRESS */}

          {step === 1 && (
            <form
              className="checkout-form"
              onSubmit={submitAddress}
            >

              <h2>Delivery Address</h2>

              <input
                placeholder="Full Name"
                value={address.full_name}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    full_name: e.target.value,
                  })
                }
                required
              />

              <input
                placeholder="Phone"
                value={address.phone}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    phone: e.target.value,
                  })
                }
                required
              />

              <input
                placeholder="Address"
                value={address.address}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    address: e.target.value,
                  })
                }
                required
              />

              <div className="form-row">

                <input
                  placeholder="City"
                  value={address.city}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      city: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="State"
                  value={address.state}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      state: e.target.value,
                    })
                  }
                  required
                />

              </div>

              <div className="form-row">

                <input
                  placeholder="PIN Code"
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      pincode: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Country"
                  value={address.country}
                  onChange={(e) =>
                    setAddress({
                      ...address,
                      country: e.target.value,
                    })
                  }
                />

              </div>

              {error && (
                <p className="form-error">
                  {error}
                </p>
              )}

              <button className="btn btn-primary btn-block">
                Continue to Summary
              </button>

            </form>
          )}

          {/* STEP 2: ORDER SUMMARY */}

          {step === 2 && (
            <div className="checkout-form">

              <h2>Order Summary</h2>

              <div className="order-review-list">

                {cart.items.map((item) => (

                  <div
                    key={item.id}
                    className="order-review-item"
                  >

                    <img
                      src={item.product_detail.image}
                      alt=""
                    />

                    <div>

                      <p>
                        {item.product_detail.brand}{' '}
                        {item.product_detail.name}
                      </p>

                      <span>
                        Qty {item.quantity}
                      </span>

                    </div>

                    <span>
                      ₹{item.subtotal.toLocaleString('en-IN')}
                    </span>

                  </div>

                ))}

              </div>

              <h3>Delivering to</h3>

              <p className="address-preview">
                {address.full_name},{' '}
                {address.address},{' '}
                {address.city},{' '}
                {address.state}{' '}
                {address.pincode}
              </p>

              {error && (
                <p className="form-error">
                  {error}
                </p>
              )}

              <div className="form-row">

                <button
                  className="btn btn-outline"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>

                <button
                  className="btn btn-primary"
                  onClick={placeOrder}
                  disabled={processing}
                >
                  {processing
                    ? 'Placing order...'
                    : 'Continue to Payment'}
                </button>

              </div>

            </div>
          )}

          {/* STEP 3: PAYMENT */}

          {step === 3 && order && (
            <div className="checkout-form">

              <h2>Payment</h2>

              <div className="payment-methods">

                {PAYMENT_METHODS.map((m) => (

                  <label
                    key={m.value}
                    className={`payment-method-option ${
                      paymentMethod === m.value
                        ? 'selected'
                        : ''
                    }`}
                  >

                    <input
                      type="radio"
                      name="payment"
                      checked={
                        paymentMethod === m.value
                      }
                      onChange={() =>
                        setPaymentMethod(m.value)
                      }
                    />

                    {m.label}

                  </label>

                ))}

              </div>

              {error && (
                <p className="form-error">
                  {error}
                </p>
              )}

              <button
                className="btn btn-primary btn-block btn-lg"
                onClick={completePayment}
                disabled={processing}
              >
                {processing
                  ? 'Processing payment...'
                  : `Pay ₹${Number(
                      order.total
                    ).toLocaleString('en-IN')}`}
              </button>

            </div>
          )}

        </div>

        {/* ORDER TOTAL */}

        <div className="cart-summary">

          <h3>Order Total</h3>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>
              ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>
              {delivery === 0
                ? 'Free'
                : `₹${delivery}`}
            </span>
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span>
              ₹{total.toLocaleString('en-IN')}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}