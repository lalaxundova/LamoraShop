import { FiBox, FiRefreshCw, FiHeadphones } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/InspiredSection.scss';

const gallery = [
  'https://wpbingo-lamora.myshopify.com/cdn/shop/files/ig-1.jpg?v=1768356734&width=2400',
  'https://wpbingo-lamora.myshopify.com/cdn/shop/files/ig-2.jpg?v=1768356734&width=2400',
  'https://wpbingo-lamora.myshopify.com/cdn/shop/files/ig-3.jpg?v=1768356734&width=2400',
  'https://wpbingo-lamora.myshopify.com/cdn/shop/files/ig-4.jpg?v=1768356734&width=2400',
  'https://wpbingo-lamora.myshopify.com/cdn/shop/files/ig-5.jpg?v=1768356734&width=2400',
];

const InspiredSection = () => {
  const { t } = useTranslation();

  const features = [
    {
      id: 1,
      icon: <FiBox />,
      title: t('inspired.feat1.title', 'Free Shipping'),
      desc: t('inspired.feat1.desc', 'You will love at great low prices'),
    },
    {
      id: 2,
      icon: <FiRefreshCw />,
      title: t('inspired.feat2.title', '14 Day Returns'),
      desc: t('inspired.feat2.desc', 'Within 30 days for an exchange.'),
    },
    {
      id: 3,
      icon: <FiHeadphones />,
      title: t('inspired.feat3.title', 'Premium Support'),
      desc: t('inspired.feat3.desc', 'Outstanding premium support'),
    },
  ];

  return (
    <section className="inspired">
      <div className="container">
        <h2>{t('inspired.title', 'Get Inspired')}</h2>

        <div className="gallery">
          {gallery.map((img, i) => (
            <div className="photo" key={i}>
              <img src={img} alt={`Inspired ${i + 1}`} />
            </div>
          ))}
        </div>

        <div className="features">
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
  );
};

export default InspiredSection;