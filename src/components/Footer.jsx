import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaWhatsapp, FaTiktok } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import '../Scss/Footer.scss';

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language?.toLowerCase().startsWith('az');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      Swal.fire({
        icon: 'warning',
        title: isAz ? 'Diqqət' : 'Warning',
        text: isAz ? 'Zəhmət olmasa e-poçt ünvanınızı daxil edin.' : 'Please enter your email address.',
        confirmButtonColor: '#111',
      });
      return;
    }

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Abunə oldunuz!' : 'Subscribed!',
      text: isAz
        ? `${email.trim()} ünvanı bülletenimizə əlavə edildi.`
        : `${email.trim()} has been subscribed to our newsletter.`,
      confirmButtonColor: '#111',
    });
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <h3>{t('footer.hoursTitle', 'OPENING HOURS')}</h3>
            <p>{t('footer.email', 'Email: clientcare@lamora.com')}</p>
            <p>{t('footer.phone', 'Phone: 1.888.838.3022')}</p>
            <p>
              {t(
                'footer.hoursText',
                'Hours: Monday — Thursday: 9AM — 7PM ET, Friday: 9AM — 2PM ET'
              )}
            </p>
          </div>

          <div className="footer-col">
            <h3>{t('footer.infoTitle', 'INFORMATION')}</h3>
            <ul>
              <li><Link to="/account">{t('footer.myAccount', 'My Account')}</Link></li>
              <li><Link to="/wishlist">{t('footer.wishlist', 'Wishlist')}</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{t('footer.aboutTitle', 'ABOUT US')}</h3>
            <ul>
              <li><Link to="/about">{t('footer.aboutLink', 'About Us')}</Link></li>
              <li><Link to="/contact">{t('footer.careers', 'Careers')}</Link></li>
              <li><Link to="/blog">{t('footer.blog', 'Blog')}</Link></li>
            </ul>
          </div>

          <div className="footer-col newsletter">
            <h3>{t('footer.newsletterTitle', 'SIGN UP FOR 10% OFF')}</h3>
            <p>
              {t(
                'footer.newsletterDesc',
                'Be the first to know about new releases, exclusive promotions, events and styling tips!'
              )}
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder={t('footer.emailPlaceholder', 'Email address')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit">{t('footer.subscribeBtn', 'SUBSCRIBE')}</button>
            </form>

            <div className="socials">
              <a href="#facebook" aria-label="Facebook"><FaFacebookF /></a>
              <a href="#x" aria-label="X"><FaXTwitter /></a>
              <a href="#whatsapp" aria-label="WhatsApp"><FaWhatsapp /></a>
              <a href="#tiktok" aria-label="TikTok"><FaTiktok /></a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;