import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2 } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/Cart.scss';

const Cart = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('cart')) || [];
  });

  const [couponInput, setCouponInput] = useState('');
  const [discountRate, setDiscountRate] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');

  const updateCart = (updated) => {
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartChanged'));
  };

  const changeQty = (id, delta) => {
    const updated = cart
      .map((item) =>
        item.id === id ? { ...item, qty: (item.qty || 1) + delta } : item
      )
      .filter((item) => item.qty > 0);
    updateCart(updated);
  };

  const removeItem = (id) => {
    updateCart(cart.filter((item) => item.id !== id));
  };

  const applyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();

    if (code === 'LAMORA10') {
      setDiscountRate(0.1);
      setCouponMsg(t('cart.coupon10', '10% endirim tətbiq olundu.'));
    } else if (code === 'LAMORA20') {
      setDiscountRate(0.2);
      setCouponMsg(t('cart.coupon20', '20% endirim tətbiq olundu.'));
    } else {
      setDiscountRate(0);
      setCouponMsg(
        t('cart.couponNotFound', 'Kupon tapılmadı (LAMORA10 və ya LAMORA20 sına).')
      );
    }
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * (item.qty || 1),
    0
  );
  const discountAmount = subtotal * discountRate;
  const totalPrice = Math.max(0, subtotal - discountAmount);

  return (
    <section className="cart-page">
      <div className="cart-container">
        <h1>{t('cart.title', 'Shopping Cart')}</h1>

        {cart.length === 0 ? (
          <div className="cart-empty-box">
            <p>{t('cart.empty', 'Your cart is currently empty.')}</p>
            <Link to="/shop" className="shop-btn">
              {t('cart.goShop', 'Go to Shop')}
            </Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-list">
              {cart.map((item) => {
                const qty = item.qty || 1;
                return (
                  <div className="cart-row" key={item.id}>
                    <img src={item.image} alt={item.title} />

                    <div className="cart-details">
                      <h3>{item.title}</h3>
                      <p className="price">${item.price}.00</p>

                      <div className="qty-controls">
                        <button type="button" onClick={() => changeQty(item.id, -1)}>
                          -
                        </button>
                        <span>{qty}</span>
                        <button type="button" onClick={() => changeQty(item.id, 1)}>
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-row-right">
                      <strong>${(item.price * qty).toFixed(2)}</strong>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => removeItem(item.id)}
                        aria-label={t('cart.removeItem', 'Remove item')}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary">
              <h2>{t('cart.orderSummary', 'Order Summary')}</h2>

              <form className="coupon-box" onSubmit={applyCoupon}>
                <input
                  type="text"
                  placeholder={t('cart.couponPlaceholder', 'Coupon code (LAMORA10)')}
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="submit">{t('cart.apply', 'Apply')}</button>
              </form>

              {couponMsg && <p className="coupon-msg">{couponMsg}</p>}

              <div className="summary-line">
                <span>{t('cart.subtotal', 'Subtotal')}</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="summary-line">
                  <span>{t('cart.discount', 'Discount')}</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="summary-line total">
                <strong>{t('cart.total', 'Total')}</strong>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>
              <button
                type="button"
                className="checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                {t('cart.checkout', 'Checkout')}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Cart;