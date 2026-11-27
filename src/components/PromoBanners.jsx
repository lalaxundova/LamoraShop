import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/PromoBanners.scss';

const PromoBanners = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language?.toLowerCase().startsWith('az');
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const loadBanners = async () => {
      const { data, error } = await supabase
        .from('promo_banners')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Error loading promo banners:', error);
      } else if (data) {
        const mapped = data.map((b) => ({
          id: b.id,
          subtitle: isAz ? b.subtitle_az || b.subtitle_en : b.subtitle_en,
          title: isAz ? b.title_az || b.title_en : b.title_en,
          image: b.image,
        }));
        setBanners(mapped);
      }
    };

    loadBanners();
  }, [isAz]);

  return (
    <section className="promo-banners">
      <div className="banners-container">
        {banners.map((banner) => (
          <div className="banner-card" key={banner.id}>
            <div className="banner-image-wrapper">
              <img src={banner.image} alt={banner.title} />
            </div>
            <div className="banner-content">
              <span className="banner-subtitle">{banner.subtitle}</span>
              <h3 className="banner-title">{banner.title}</h3>
              <Link to="/shop" className="banner-btn">
                {t('banners.shopNow', 'Shop Now')}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PromoBanners;