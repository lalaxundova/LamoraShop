import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          'footer.hoursTitle': 'OPENING HOURS',
          'footer.email': 'Email: clientcare@lamora.com',
          'footer.phone': 'Phone: 1.888.838.3022',
          'footer.hoursText': 'Hours: Monday — Thursday: 9AM — 7PM ET, Friday: 9AM — 2PM ET',
          'footer.infoTitle': 'INFORMATION',
          'footer.myAccount': 'My Account',
          'footer.wishlist': 'Wishlist',
          'footer.aboutTitle': 'ABOUT US',
          'footer.aboutLink': 'About Us',
          'footer.careers': 'Careers',
          'footer.blog': 'Blog',
          'footer.newsletterTitle': 'SIGN UP FOR 10% OFF',
          'footer.newsletterDesc':
            'Be the first to know about new releases, exclusive promotions, events and styling tips!',
          'footer.emailPlaceholder': 'Email address',
          'footer.subscribeBtn': 'SUBSCRIBE',
        },
      },
      az: {
        translation: {
          'footer.hoursTitle': 'İŞ SAATLARI',
          'footer.email': 'E-poçt: clientcare@lamora.com',
          'footer.phone': 'Telefon: 1.888.838.3022',
          'footer.hoursText': 'İş saatları: Bazar ertəsi — Cümə axşamı: 09:00 — 19:00, Cümə: 09:00 — 14:00',
          'footer.infoTitle': 'MƏLUMAT',
          'footer.myAccount': 'Hesabım',
          'footer.wishlist': 'İstək Siyahısı',
          'footer.aboutTitle': 'HAQQIMIZDA',
          'footer.aboutLink': 'Haqqımızda',
          'footer.careers': 'Karyera',
          'footer.blog': 'Bloq',
          'footer.newsletterTitle': '10% ENDİRİM ÜÇÜN ABUNƏ OLUN',
          'footer.newsletterDesc':
            'Yeni kolleksiyalar, eksklüziv kampaniyalar, tədbirlər və stil tövsiyələrindən ilk siz xəbərdar olun!',
          'footer.emailPlaceholder': 'E-poçt ünvanı',
          'footer.subscribeBtn': 'ABUNƏ OL',
        },
      },
    },
    lng: localStorage.getItem('lang') || 'en',
    fallbackLng: 'en',
    keySeparator: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;