import { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import 'swiper/css';
import 'swiper/css/pagination';
import '../Scss/HeroSlider.scss';

const HeroSlider = () => {
  const { t, i18n } = useTranslation();
  const [slides, setSlides] = useState([]);

  const isAz = i18n.language?.toLowerCase().startsWith('az');

  useEffect(() => {
    const fetchSlides = async () => {
      const { data, error } = await supabase
        .from('hero_slides')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Error fetching hero slides:', error);
      } else if (data) {
        setSlides(data);
      }
    };

    fetchSlides();
  }, []);


  return (
    <div className="hero-section">
      <Swiper
        modules={[Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        loop={slides.length > 1}
        className="hero-swiper"
      >
        {slides.map((slide) => {
          const subtitle = isAz ? slide.subtitle_az || slide.subtitle_en: slide.subtitle_en;
          const title = isAz ? slide.title_az || slide.title_en : slide.title_en;
          return (
            <SwiperSlide key={slide.id}>
              <div
                className="hero-slide-content"
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="hero-text-side">
                  <span className="hero-subtitle">{subtitle}</span>
                  <h1 className="hero-title" style={{ whiteSpace: 'pre-line' }}>
                    {title}
                  </h1>
                  <Link to="/shop" className="shop-now-btn">
                    {t('hero.shopNow', 'SHOP NOW')}
                  </Link>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
};

export default HeroSlider;