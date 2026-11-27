import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/Login.scss';

const Login = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const savedUsers = JSON.parse(localStorage.getItem('users')) || [];
    const foundUser = savedUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
      window.dispatchEvent(new Event('userChanged'));
      navigate('/');
    } else {
      setError(
        t('login.errorInvalid', 'Email və ya şifrə səhvdir (əvvəlcə Sign up et)')
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h2>{t('login.title', 'Log In')}</h2>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input
              type="email"
              placeholder={t('login.emailPlaceholder', 'Email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group pass-group">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder={t('login.passwordPlaceholder', 'Password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span onClick={() => setShowPass(!showPass)}>
              {showPass ? <FiEye /> : <FiEyeOff />}
            </span>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="main-btn">
            {t('login.title', 'Log In')}
          </button>
        </form>

        <p className="switch-mode">
          {t('login.noAccount', "Don't have an account?")}{' '}
          <Link to="/register">{t('login.signUpLink', 'Sign Up')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;