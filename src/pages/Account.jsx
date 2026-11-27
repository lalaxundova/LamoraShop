import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../Scss/Account.scss';

const Account = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    window.dispatchEvent(new Event('userChanged'));
    navigate('/login');
  };

  if (!currentUser) {
    return (
      <div className="account-page">
        <div className="account-box">
          <h2>
            {t('account.notLoggedInTitle', 'Hesaba daxil olmamısınız')}
          </h2>
          <p>
            {t(
              'account.notLoggedInDesc',
              'Profil məlumatlarınızı görmək üçün əvvəlcə daxil olun.'
            )}
          </p>
          <Link to="/login" className="account-link">
            {t('account.goLogin', 'Log In səhifəsinə get')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="account-page">
      <div className="account-box">
        <h2>{t('account.title', 'My Account')}</h2>
        <p>
          <strong>{t('account.username', 'Username')}:</strong> {currentUser.username}
        </p>
        <p>
          <strong>{t('account.email', 'Email')}:</strong> {currentUser.email}
        </p>
        <button type="button" onClick={handleLogout} className="logout-btn">
          {t('account.logout', 'Logout')}
        </button>
      </div>
    </div>
  );
};

export default Account;