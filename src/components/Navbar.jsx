import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiSearch, FiUser, FiHeart, FiShoppingBag } from 'react-icons/fi';
import { HiMiniLanguage } from 'react-icons/hi2';
import { GoSun } from 'react-icons/go';
import { useTranslation } from 'react-i18next';
import '../Scss/Navbar.scss';

const getCartTotalQty = () => {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
};

const navItems = [
  { key: 'nav.home', fallback: 'HOME', path: '/' },
  { key: 'nav.about', fallback: 'ABOUT US', path: '/about' },
  { key: 'nav.shop', fallback: 'SHOP', path: '/shop' },
  { key: 'nav.blog', fallback: 'BLOG', path: '/blog' },
  { key: 'nav.contact', fallback: 'CONTACT', path: '/contact' },
];

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem('currentUser')) || null;
  });

  const [wishlistCount, setWishlistCount] = useState(() => {
    return (JSON.parse(localStorage.getItem('wishlist')) || []).length;
  });

  const [cartCount, setCartCount] = useState(getCartTotalQty);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');

  const toggleLang = () => {
    const nextLang = i18n.language === 'az' ? 'en' : 'az';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('lang', nextLang);
  };

  useEffect(() => {
    const syncUser = () => {
      setUser(JSON.parse(localStorage.getItem('currentUser')) || null);
    };

    const syncWishlist = () => {
      setWishlistCount((JSON.parse(localStorage.getItem('wishlist')) || []).length);
    };

    const syncCart = () => {
      setCartCount(getCartTotalQty());
    };

    window.addEventListener('userChanged', syncUser);
    window.addEventListener('wishlistChanged', syncWishlist);
    window.addEventListener('cartChanged', syncCart);

    return () => {
      window.removeEventListener('userChanged', syncUser);
      window.removeEventListener('wishlistChanged', syncWishlist);
      window.removeEventListener('cartChanged', syncCart);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?search=${search}`);
    setSearch('');
    setSearchOpen(false);
  };
const [theme, setTheme] = useState(() => localStorage.getItem('lamora-theme') || 'light');

useEffect(() => {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('lamora-theme', theme);
}, [theme]);

const toggleTheme = () => {
  setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
};
  return (
    <header className="site-header">
      <div className="header-top">
        <div className="header-top-container">
          <p className="welcome-text">{t('nav.welcome', 'Welcome to Lamora Store')}</p>
          <div className="top-actions">
 

<button type="button" className="top-btn" onClick={toggleTheme}>
  <GoSun /> {theme === 'dark' ? t('nav.light', 'Light') : t('nav.dark', 'Dark')}
</button>



            <button type="button" className="top-btn" onClick={toggleLang}>
              <HiMiniLanguage />{' '}
              <span>{i18n.language === 'az' ? 'AZ' : 'EN'}</span>
            </button>
          </div>
        </div>
      </div>

      <nav className="navbar">
        <div className="navbar-container">
          <ul className="nav-links">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}>
                  <p>{t(item.key, item.fallback)}</p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="navbar-logo">
            <Link to="/">
              <img src="https://wpbingo-lamora.myshopify.com/cdn/shop/files/logo.png?crop=center&height=106&v=1767836122&width=485"
                alt="Lamora Logo"/>
            </Link>
          </div>

          <div className="navbar-icons">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(!searchOpen)}>
              <FiSearch />
            </button>

            <Link to={user ? '/account' : '/login'} className="nav-user-link">
              <FiUser />
              {user && <span>{user.username}</span>}
            </Link>

            <Link to="/wishlist" className="icon-btn badge-btn">
              <FiHeart />
              <span className="badge">{wishlistCount}</span>
            </Link>

            <Link to="/cart" className="icon-btn badge-btn">
              <FiShoppingBag />
              <span className="badge">{cartCount}</span>
            </Link>
          </div>
        </div>

        {searchOpen && (
          <form className="nav-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder={t('nav.searchPlaceholder', 'Search...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">{t('nav.searchBtn', 'Search')}</button>
          </form>
        )}
      </nav>
    </header>
  );
};

export default Navbar;