import { FiBox, FiRefreshCw, FiHeadphones } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/About.scss';

const About = () => {
  const { t } = useTranslation();

  const features = [
    {
      id: 1,
      icon: <FiBox />,
      title: t('about.feat1.title', 'Free Shipping'),
      desc: t('about.feat1.desc', 'You will love at great low prices'),
    },
    {
      id: 2,
      icon: <FiRefreshCw />,
      title: t('about.feat2.title', '14 Day Returns'),
      desc: t('about.feat2.desc', 'Within 30 days for an exchange.'),
    },
    {
      id: 3,
      icon: <FiHeadphones />,
      title: t('about.feat3.title', 'Premium Support'),
      desc: t('about.feat3.desc', 'Outstanding premium support'),
    },
  ];

  return (
    <div className="about-page">
      <section
        className="about-banner"
        style={{
          backgroundImage:'url("https://wpbingo-lamora.myshopify.com/cdn/shop/files/slider-1-2.jpg?v=1767839182&width=2400")',
        }}>
        <div className="banner-overlay" />
        <div className="container">
          <h1>{t('about.bannerTitle', 'About Us')}</h1>
        </div>
      </section>

      <section className="philosophy-section">
        <div className="container narrow">
          <span className="eyebrow">
            {t('about.philosophyEyebrow', 'OUR PHILOSOPHY')}
          </span>
          <h2>
            {t(
              'about.philosophyTitle',
              'You Set The Gold Bar. We Simply Strive To Meet It.'
            )}
          </h2>
          <p>
            {t(
              'about.philosophyDesc',
              "We don't just believe in the gold standard, we live by it. What started out as designing jewelry turned into an industry rebellion. And let's be real, it was necessary."
            )}
          </p>
        </div>
      </section>

      <section className="story-blocks">
        <div className="container">
          <div className="story-row">
            <div className="story-img">
              <img src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/slider-1-1.jpg?v=1767839182&width=2400"
                alt="Everything Has A Story To Tell"/>
            </div>
            <div className="story-text">
              <h3>
                {t('about.story1Title', 'Everything Has A Story To Tell')}
              </h3>
              <p>
                {t(
                  'about.story1Desc',
                  "The inspiration for Lamora's designs has always been the art of sculpting refined everyday pieces with thoughtful proportions, clean lines, and lasting comfort."
                )}
              </p>
            </div>
          </div>

          <div className="story-row reverse">
            <div className="story-img">
              <img src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/slider-1.jpg?v=1767839182&width=2400"
                alt="Our Designs"/>
            </div>
            <div className="story-text">
              <h3>{t('about.story2Title', 'Our Designs')}</h3>
              <p>
                {t(
                  'about.story2Desc',
                  "We're a modern brand so we use digital craft and direct-to-community connection everywhere, especially when it comes to design—keeping a direct line with you with no unnecessary middlemen."
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-features">
        <div className="container">
          <div className="features-grid">
            {features.map((item) => (
              <div className="feature-item" key={item.id}>
                <div className="icon">{item.icon}</div>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;