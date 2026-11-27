import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import emailjs from '@emailjs/browser';
import '../Scss/Contact.scss';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID 
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID 
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY 

const Contact = () => {
  const { t } = useTranslation();
  const formRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.message.trim()
    ) {
      setStatusMessage(
        t('contact.errRequired', 'Please fill in all required fields.')
      );
      return;
    }

    try {
      setSending(true);
      setStatusMessage('');

      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, {
        publicKey: PUBLIC_KEY,
      });

      setStatusMessage(
        t('contact.sentSuccess', 'Your message has been sent successfully.')
      );
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
      });
    } catch (error) {
      console.error('EmailJS error:', error);
      setStatusMessage(
        t(
          'contact.errSend',
          'Something went wrong while sending. Please try again.'
        )
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-img">
          <img
            src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/banner-23.jpg?v=1768383468&width=1200"
            alt="Rings on hand"
          />
        </div>

        <div className="contact-hero-content">
          <span className="eyebrow">{t('contact.eyebrow', 'QUESTIONS?')}</span>
          <h1>
            {t(
              'contact.heroTitle',
              "We're here to help with sizing, styling and anything else, 3 Year Warranty, Extended 90 Day Returns, Expedited Shipping"
            )}
          </h1>
          <Link to="/faq" className="read-faqs-btn">
            {t('contact.readFaqs', 'Read FAQs')}
          </Link>
        </div>
      </section>

      <section id="contact-form-section" className="contact-main-section">
        <div className="contact-main-container">
          <div className="contact-form-col">
            <h2>{t('contact.gotQuestions', 'Got Any Questions?')}</h2>
            <p className="subtitle">
              {t(
                'contact.formSub',
                'Use the form below to get in touch with the sales team'
              )}
            </p>

            <form ref={formRef} onSubmit={handleSubmit}>
              <div className="two-col-inputs">
                <div className="required-field">
                  <input
                    type="text"
                    name="from_name"
                    placeholder={t('contact.namePlaceholder', 'Your Name')}
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    required
                  />
                  <span className="asterisk">*</span>
                </div>

                <div className="required-field">
                  <input
                    type="email"
                    name="from_email"
                    placeholder={t('contact.emailPlaceholder', 'Your Email')}
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                  />
                  <span className="asterisk">*</span>
                </div>
              </div>

              <div className="required-field">
                <input
                  type="tel"
                  name="phone"
                  placeholder={t('contact.phonePlaceholder', 'Your phone')}
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  required
                />
                <span className="asterisk">*</span>
              </div>

              <textarea
                name="message"
                rows="7"
                placeholder={t('contact.messagePlaceholder', 'Your Message')}
                value={formData.message}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, message: e.target.value }))
                }
                required
              />

              <button type="submit" className="send-btn" disabled={sending}>
                {sending
                  ? t('contact.sending', 'Sending...')
                  : t('contact.sendBtn', 'Send Message')}
              </button>

              {statusMessage && <p className="status-text">{statusMessage}</p>}
            </form>
          </div>

          <aside className="contact-info-col">
            <h3>{t('contact.needMoreInfo', 'Need more information?')}</h3>

            <div className="info-address-row">
              <FiMapPin className="pin-icon" />
              <div>
                <p>{t('contact.addr1', '49 Boughtman Street')}</p>
                <p>{t('contact.addr2', 'Huntidale, Victoria(VIC), 3166')}</p>
                <p>{t('contact.phoneDisplay', '(03) 9238 8831')}</p>
              </div>
            </div>

            <p className="enquiry-note">
              {t(
                'contact.enquiryNote',
                'For all customer enquiries please contact us at:'
              )}{' '}
              <a href="mailto:hello@lamorademo.com">hello@lamorademo.com</a>{' '}
              {t(
                'contact.enquiryReply',
                'Please allow 24 to 48 hours for our team to respond to you.'
              )}
            </p>

            <div className="open-hours">
              <h4>{t('contact.openHoursTitle', 'Open hours')}</h4>
              <p>{t('contact.openHours1', 'Monday to Friday 8am to 5pm,')}</p>
              <p>
                {t('contact.openHours2', 'Australian Eastern Standard Time.')}
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="contact-map-section">
        <iframe
          title="San Francisco Location Map"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d100939.98555098464!2d-122.50764017948552!3d37.757814996609724!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80859a6d00690021%3A0x4a501367f076adff!2sSan%20Francisco%2C%20CA%2C%20USA!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>
    </div>
  );
};

export default Contact;