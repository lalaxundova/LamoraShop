import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/Register.scss';

const Register = () => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();

    const savedUsers = JSON.parse(localStorage.getItem('users')) || [];
    const newUser = {
      username: name,
      email: email,
      password: password,
    };

    savedUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(savedUsers));
    localStorage.setItem('currentUser', JSON.stringify(newUser));

    window.dispatchEvent(new Event('userChanged'));
    navigate('/');
  };

  return (
    <div className="register-page">
      <div className="register-box">
        <h2>{t('register.title', 'Sign up')}</h2>

        <form onSubmit={handleRegister}>
          <div className="input-group active-field">
            <label>{t('register.nameLabel', 'Name')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <input
              type="email"
              placeholder={t('register.emailPlaceholder', 'Email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group pass-group">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder={t('register.passwordPlaceholder', 'Password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span onClick={() => setShowPass(!showPass)}>
              {showPass ? <FiEye /> : <FiEyeOff />}
            </span>
          </div>

          <button type="submit" className="main-btn">
            {t('register.submitBtn', 'Sign Up')}
          </button>
        </form>

        <p className="switch-mode">
          {t('register.haveAccount', 'Already have an account?')}{' '}
          <Link to="/login">{t('register.loginLink', 'Log In')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;