import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../Scss/HolidayGift.scss';

const HolidayGift = () => {
  const { t } = useTranslation();

  return (
    <section className="holiday-gift-section">
      <div className="container">
        <div className="holiday-grid">
          <div className="holiday-images">
            <div className="image-card">
              <img src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/product-5-1.webp?v=1767772586&width=1200"
                alt="Holiday Gift 1"/>
            </div>
            <div className="image-card">
              <img src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/banner-15.jpg?v=1768468796&width=2400"
                alt="Holiday Gift 2"/>
            </div>
          </div>

          <div className="holiday-content">
            <h2>{t('holiday.title', 'Holiday Gift Guide')}</h2>
            <p>
              {t(
                'holiday.desc',
                'We did the hard work for you...check out our must-have gifts for that special someone on your list.'
              )}
            </p>
            <Link to="/shop" className="holiday-btn">
              {t('holiday.btn', 'Shop Holiday Gift')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HolidayGift;