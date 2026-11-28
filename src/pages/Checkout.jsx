import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiCheckCircle } from 'react-icons/fi';
import Swal from 'sweetalert2';
import { supabase } from '../services/supabase';
import '../Scss/Checkout.scss';

const Checkout = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [cart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
  const [recommended, setRecommended] = useState([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [month, setMonth] = useState('01 - January');
  const [year, setYear] = useState('2026');
  const [cvv, setCvv] = useState('');
  const [done, setDone] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.qty || item.quantity || 1),
    0
  );

  useEffect(() => {
    const loadRecommended = async () => {
      const { data } = await supabase.from('products').select('*').limit(3);
      if (data) {
        setRecommended(
          data.map((p) => ({
            id: p.id,
            title: isAz ? p.title_az || p.title_en || p.title : p.title_en || p.title_az || p.title,
            price: Number(String(p.price ?? '').replace(/[^0-9.]/g, '')) || 0,
            image: p.image,
          }))
        );
      }
    };
    loadRecommended();
  }, [isAz]);

  const checkSignedIn = async () => {
    const possibleKeys = [
      'currentUser',
      'user',
      'loggedInUser',
      'authUser',
      'lamora_user',
      'token',
      'authToken',
      'isLoggedIn',
    ];

    for (const key of possibleKeys) {
      const val = localStorage.getItem(key) || sessionStorage.getItem(key);
      if (val && val !== 'false' && val !== 'null' && val !== 'undefined') {
        return true;
      }
    }

    // Supabase Auth session yoxlanışı
    try {
      const { data } = await supabase.auth.getUser();
      if (data?.user) return true;
    } catch {
      // ignore
    }

    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const signedIn = await checkSignedIn();
    if (!signedIn) {
      Swal.fire({
        icon: 'warning',
        title: isAz ? 'Giriş tələb olunur' : 'Sign In Required',
        text: isAz
          ? 'Sifarişi tamamlamaq üçün əvvəlcə hesabınıza daxil olmalısınız.'
          : 'You must sign in before completing your order.',
        confirmButtonText: isAz ? 'Daxil ol (Sign In)' : 'Go to Sign In',
        confirmButtonColor: '#111',
        showCancelButton: true,
        cancelButtonText: isAz ? 'Bağla' : 'Cancel',
      }).then((res) => {
        if (res.isConfirmed) navigate('/login');
      });
      return;
    }

    if (cart.length === 0) {
      Swal.fire({
        icon: 'error',
        title: isAz ? 'Səbət boşdur' : 'Cart is Empty',
        text: isAz ? 'Sifariş vermək üçün səbətə məhsul əlavə edin.' : 'Please add items to your cart first.',
        confirmButtonColor: '#111',
      });
      return;
    }

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      Swal.fire({
        icon: 'warning',
        title: isAz ? 'Məlumatlar tam deyil' : 'Missing Information',
        text: isAz ? 'Ad, soyad və e-poçt ünvanını daxil edin.' : 'Please enter your first name, last name, and email.',
        confirmButtonColor: '#111',
      });
      return;
    }

    const cleanCardNum = cardNumber.replace(/\s+/g, '');
    if (method === 'card' && (!cardName.trim() || cleanCardNum.length < 12 || cvv.trim().length < 3)) {
      Swal.fire({
        icon: 'warning',
        title: isAz ? 'Kart məlumatları natamamdır' : 'Incomplete Card Details',
        text: isAz
          ? 'Kart sahibinin adını, minimum 12 rəqəmli kart nömrəsini və CVV kodunu düzgün yazın.'
          : 'Please enter cardholder name, valid card number (min 12 digits), and CVV.',
        confirmButtonColor: '#111',
      });
      return;
    }

    const newOrder = {
      id: Date.now(),
      name: `${firstName.trim()} ${lastName.trim()}`,
      email: email.trim(),
      method: method === 'card' ? 'Credit Card' : 'PayPal',
      items: cart,
      total,
      status: 'PAID',
      date: new Date().toLocaleDateString(),
    };

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.unshift(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('cart', JSON.stringify([]));
    window.dispatchEvent(new Event('cartChanged'));

    setConfirmedOrder(newOrder);
    setDone(true);

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Ödəniş Tamamlandı!' : 'Payment Completed!',
      text: isAz
        ? 'Sifarişiniz uğurla rəsmiləşdirildi.'
        : 'Your order has been paid and confirmed.',
      confirmButtonColor: '#111',
      timer: 2000,
      showConfirmButton: false,
    });
  };

  if (done && confirmedOrder) {
    return (
      <div className="checkout-wrap">
        <div className="checkout-box confirmed-container">
          <div className="paid-receipt-card">
            <div className="paid-badge">
              <FiCheckCircle />
              <span>{isAz ? 'ÖDƏNİLİB (PAID)' : 'PAID'}</span>
            </div>

            <h2>{isAz ? 'Sifarişiniz Təsdiqləndi!' : t('checkout.confirmedTitle', 'Order Confirmed')}</h2>
            <p className="confirm-sub">
              {isAz
                ? 'Ödənişiniz uğurla qəbul edildi. Sifariş detalları aşağıdadır:'
                : 'Your payment has been processed successfully. Here are your receipt details:'}
            </p>

            <div className="receipt-details">
              <div className="r-row">
                <span>{isAz ? 'Sifariş №:' : 'Order ID:'}</span>
                <strong>#{confirmedOrder.id}</strong>
              </div>
              <div className="r-row">
                <span>{isAz ? 'Müştəri:' : 'Customer:'}</span>
                <strong>{confirmedOrder.name}</strong>
              </div>
              <div className="r-row">
                <span>{isAz ? 'E-poçt:' : 'Email:'}</span>
                <strong>{confirmedOrder.email}</strong>
              </div>
              <div className="r-row">
                <span>{isAz ? 'Ödəniş üsulu:' : 'Payment Method:'}</span>
                <strong>{confirmedOrder.method}</strong>
              </div>
              <div className="r-row total-row">
                <span>{isAz ? 'Ödənilmiş məbləğ:' : 'Total Paid:'}</span>
                <strong>${Number(confirmedOrder.total).toFixed(2)}</strong>
              </div>
            </div>

            <Link to="/shop" className="checkout-btn link-btn">
              {isAz ? 'Mağazaya Qayıt' : t('checkout.backToShop', 'Back to Shop')}
            </Link>
          </div>

          {recommended.length > 0 && (
            <div className="recommended-section">
              <h3>{isAz ? 'Sizin Üçün Tövsiyə Olunanlar' : 'Recommended Products'}</h3>
              <div className="recommended-grid">
                {recommended.map((item) => (
                  <Link
                    key={item.id}
                    to={`/productdetails/${item.id}`}
                    className="recommended-card"
                  >
                    <div className="rec-img-wrap">
                      <img src={item.image} alt={item.title} />
                    </div>
                    <div className="rec-info">
                      <h4>{item.title}</h4>
                      <span>${item.price.toFixed(2)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-wrap">
      <form className="checkout-box" onSubmit={handleSubmit}>
        <h1>{isAz ? 'Lamora Ödəniş' : t('checkout.title', 'Lamora Checkout')}</h1>
        <p className="sub">
          {isAz
            ? 'Sifarişi tamamlamaq üçün məlumatları doldurun.'
            : t('checkout.subtitle', 'Complete your order details below.')}
        </p>

        <h3>{isAz ? 'ƏLAQƏ MƏLUMATLARI' : t('checkout.contactTitle', 'CONTACT INFORMATION')}</h3>
        <div className="row-2">
          <input
            type="text"
            placeholder={isAz ? 'Ad' : t('checkout.firstName', 'First Name')}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            type="text"
            placeholder={isAz ? 'Soyad' : t('checkout.lastName', 'Last Name')}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
        <input
          type="email"
          placeholder={isAz ? 'E-poçt' : t('checkout.email', 'Email')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <h3>{isAz ? 'ÖDƏNİŞ MƏLUMATLARI' : t('checkout.paymentTitle', 'PAYMENT INFORMATION')}</h3>
        <div className="pay-types">
          <label>
            <input
              type="radio"
              checked={method === 'card'}
              onChange={() => setMethod('card')}
            />
            {isAz ? 'Kredit Kartı' : t('checkout.creditCard', 'Credit Card')}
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
              placeholder={isAz ? 'Kart üzərindəki ad' : t('checkout.nameOnCard', 'Name on card')}
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
            />
            <input
              type="text"
              placeholder={isAz ? 'Kart nömrəsi (16 rəqəm)' : t('checkout.cardNumber', 'Credit card number')}
              maxLength={19}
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
                placeholder={t('checkout.cvv', 'CVV')}
                maxLength={4}
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <p className="paypal-note">
            {isAz ? 'Ödəniş PayPal vasitəsilə tamamlanacaq.' : t('checkout.paypalNote', 'You will pay via PayPal.')}
          </p>
        )}

        <h3>{isAz ? 'SİFARİŞ XÜLASƏSİ' : t('checkout.summaryTitle', 'ORDER SUMMARY')}</h3>
        <div className="summary-card">
          <div className="line">
            <span>{isAz ? 'Ara cəm' : t('checkout.subTotal', 'Sub Total')}</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div className="big-total">
            <span>USD</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <div className="ssl">
            {isAz ? 'SSL Şifrələmə ilə Təhlükəsiz Ödəniş' : t('checkout.ssl', 'Secure Payment with SSL Encryption')}
          </div>
        </div>

        <button type="submit" className="checkout-btn">
          {isAz ? 'İNDİ ÖDƏ (BUY NOW!)' : t('checkout.buyNow', 'BUY NOW!')}
        </button>
      </form>
    </div>
  );
};

export default Checkout;