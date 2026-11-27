import React from 'react';
import { Link } from 'react-router-dom';
import { HiArrowRight } from 'react-icons/hi';
import { useTranslation } from 'react-i18next';
import '../Scss/NotFound.scss';

const NotFound = () => {
  const { t } = useTranslation();

  return (
    <section className="not-found-page">
      <div className="not-found-container">
        <span className="error-code">{t('notFound.code', '404')}</span>
        <h1>
          {t('notFound.title', "Oops! That page can't be found.")}
        </h1>
        <div className="divider" />
        <p className="error-desc">
          {t(
            'notFound.desc',
            "We're really sorry but we can't seem to find the page you were looking for."
          )}
        </p>

        <Link to="/" className="back-home-btn">
          <span>{t('notFound.backHome', 'BACK THE HOMEPAGE')}</span>
          <HiArrowRight />
        </Link>
      </div>
    </section>
  );
};

export default NotFound;