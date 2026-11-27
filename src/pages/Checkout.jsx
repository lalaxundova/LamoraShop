import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../Scss/Checkout.scss';

const RECOMMENDED_PRODUCTS = [
  {
    id: 1,
    title: '18k Gold Vermeil Lotus Birthstone',
    price: 60,
    image:
      'https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-13-6.webp?v=1767775567&width=1200',
  },
  {
    id: 2,
    title: 'Minimalist Pearl Drop Earrings',
    price: 45,
    image:
      'https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-13-6.webp?v=1767775567&width=1200',
  },
  {
    id: 3,
    title: 'Layered Signet Ring Set',
    price: 55,
    image:
      'https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-13-6.webp?v=1767775567&width=1200',
  },
];

const Checkout = () => {
  const { t } = useTranslation();

  const [cart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [month, setMonth] = useState('01 - January');
  const [year, setYear] = useState('2026');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [needSignIn, setNeedSignIn] = useState(false);
  const [done, setDone] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * (item.qty || 1), 0);

  const checkSignedIn = () => {
    return Boolean(
      localStorage.getItem('currentUser') ||
        localStorage.getItem('user') ||
        localStorage.getItem('token')
    );
  };

  const openPaidWindow = (orderName, orderEmail, orderTotal) => {
    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <h2>Payment Completed (PAID)</h2>
      <p>Customer: ${orderName} (${orderEmail})</p>
      <p>Status: Already Paid</p>
      <strong>Total Paid: $${orderTotal.toFixed(2)}</strong>
    `);
    win.document.close();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setNeedSignIn(false);

    if (!checkSignedIn()) {
      setNeedSignIn(true);
      return setError(t('checkout.errSignIn', 'Sifariş üçün əvvəlcə sign-in etməlisən.'));
    }
    if (cart.length === 0) {
      return setError(t('checkout.errEmptyCart', 'Səbət boşdur.'));
    }
    if (!firstName || !lastName || !email) {
      return setError(t('checkout.errFields', 'Ad, soyad və email yaz.'));
    }
    if (method === 'card' && (!cardName || cardNumber.length < 12 || !cvv)) {
      return setError(t('checkout.errCard', 'Kart məlumatlarını tam yazın.'));
    }

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.unshift({
      id: Date.now(),
      name: `${firstName} ${lastName}`,
      email,
      method,
      items: cart,
      total,
      status: 'paid',
    });

    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('cart', JSON.stringify([]));
    window.dispatchEvent(new Event('cartChanged'));

    setDone(true);
    openPaidWindow(`${firstName} ${lastName}`, email, total);
  };

  if (done) {
    return (
      <div className="checkout-wrap">
        <div className="checkout-box center">
          <h2>{t('checkout.confirmedTitle', 'Order Confirmed')}</h2>
          <p>
            {t('checkout.confirmedMsg', 'Sifarişin qəbul olundu. Total:')}{' '}
            ${total.toFixed(2)}
          </p>
          <Link to="/shop" className="checkout-btn link-btn">
            {t('checkout.backToShop', 'Back to Shop')}
          </Link>

          <div className="recommended-section">
            <h3>{t('checkout.recommendedTitle', 'Recommended Products')}</h3>
            <div className="recommended-grid">
              {RECOMMENDED_PRODUCTS.map((item) => (
                <Link
                  key={item.id}
                  to={`/productdetails/${item.id}`}
                  className="recommended-card"
                >
                  <img src={item.image} alt={item.title} />
                  <h4>{item.title}</h4>
                  <span>${item.price.toFixed(2)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-wrap">
      <form className="checkout-box" onSubmit={handleSubmit}>
        <h1>{t('checkout.title', 'Lamora Checkout')}</h1>
        <p className="sub">
          {t('checkout.subtitle', 'Complete your order details below.')}
        </p>

        <h3>{t('checkout.contactTitle', 'CONTACT INFORMATION')}</h3>
        <div className="row-2">
          <input
            type="text"
            placeholder={t('checkout.firstName', 'First Name')}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            type="text"
            placeholder={t('checkout.lastName', 'Last Name')}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
        <input
          type="email"
          placeholder={t('checkout.email', 'Email')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <h3>{t('checkout.paymentTitle', 'PAYMENT INFORMATION')}</h3>
        <div className="pay-types">
          <label>
            <input
              type="radio"
              checked={method === 'card'}
              onChange={() => setMethod('card')}
            />
            {t('checkout.creditCard', 'Credit Card')}
          </label>
          <label>
            <input
              type="radio"
              checked={method === 'paypal'}
              onChange={() => setMethod('paypal')}
            />
            {t('checkout.paypal', 'PayPal')}
          </label>
        </div>

        {method === 'card' ? (
          <div className="card-inputs">
            <input
              type="text"
              placeholder={t('checkout.nameOnCard', 'Name on card')}
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
            />
            <input
              type="text"
              placeholder={t('checkout.cardNumber', 'Credit card number')}
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
            />
            <div className="row-3">
              <select value={month} onChange={(e) => setMonth(e.target.value)}>
                <option>01 - January</option>
                <option>02 - February</option>
                <option>03 - March</option>
                <option>04 - April</option>
                <option>05 - May</option>
                <option>06 - June</option>
                <option>07 - July</option>
                <option>08 - August</option>
                <option>09 - September</option>
                <option>10 - October</option>
                <option>11 - November</option>
                <option>12 - December</option>
              </select>
              <select value={year} onChange={(e) => setYear(e.target.value)}>
                <option>2026</option>
                <option>2027</option>
                <option>2028</option>
                <option>2029</option>
                <option>2030</option>
              </select>
              <input
                type="text"
                placeholder={t('checkout.cvv', 'CVV Code')}
                maxLength={4}
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <p className="paypal-note">
            {t('checkout.paypalNote', 'You will pay via PayPal.')}
          </p>
        )}

        <h3>{t('checkout.summaryTitle', 'ORDER SUMMARY')}</h3>
        <div className="summary-card">
          <div className="line">
            <span>{t('checkout.subTotal', 'Sub Total')}</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="big-total">
            <span>USD</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <div className="ssl">
            {t('checkout.ssl', 'Secure Payment with SSL Encryption')}
          </div>
        </div>

        {error && (
          <div className="err">
            <p>{error}</p>
            {needSignIn && <Link to="/login">{t('checkout.goToSignIn', 'Sign In')}</Link>}
          </div>
        )}

        <button type="submit" className="checkout-btn">
          {t('checkout.buyNow', 'BUY NOW!')}
        </button>
      </form>
    </div>
  );
};

export default Checkout;