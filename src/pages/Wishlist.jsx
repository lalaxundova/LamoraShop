import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiX } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import '../Scss/Wishlist.scss';

const Wishlist = () => {
  const { t } = useTranslation();

  const [items, setItems] = useState(() => {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  });

  const removeItem = (id) => {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistChanged'));
  };

  const addToCart = (product) => {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingIndex = currentCart.findIndex((c) => c.id === product.id);

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = currentCart.map((c, idx) =>
        idx === existingIndex ? { ...c, quantity: (c.quantity || 1) + 1 } : c
      );
    } else {
      updatedCart = [
        ...currentCart,
        {
          ...product,
          quantity: 1,
          selectedColor: product.colors?.[0] || null,
          selectedSize: product.sizes?.[0] || null,
        },
      ];
    }

    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartChanged'));
  };

  return (
    <div className="wishlist-page">
      <div
        className="wishlist-banner"
        style={{
          backgroundImage:
            'url("https://wpbingo-lamora.myshopify.com/cdn/shop/files/bg-breadcrumb.jpg")',
        }}
      >
        <h1>{t('wishlist.title', 'Wishlist')}</h1>
        <div className="breadcrumb">
          <Link to="/">{t('wishlist.home', 'Home')}</Link>
          <span>•</span>
          <p>{t('wishlist.title', 'Wishlist')}</p>
        </div>
      </div>

      <div className="wishlist-container">
        {items.length === 0 ? (
          <p className="empty-text">
            {t('wishlist.empty', 'There are no products in wishlist')}
          </p>
        ) : (
          <div className="wishlist-grid">
            {items.map((item) => (
              <div className="wish-card" key={item.id}>
                <div className="img-box">
                  <Link to={`/productdetails/${item.id}`}>
                    <img src={item.image} alt={item.title} />
                  </Link>

                  {item.discount && (
                    <span className="disc-badge">{item.discount}</span>
                  )}

                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                    aria-label={t('wishlist.removeAria', 'Remove from wishlist')}
                  >
                    <FiX />
                  </button>
                </div>

                <Link to={`/productdetails/${item.id}`} className="title">
                  {item.title}
                </Link>

                <p className="price">
                  {item.oldPrice && <del>${item.oldPrice}.00</del>} ${item.price}.00
                </p>

                {item.colors && (
                  <div className="swatches">
                    {item.colors.map((hex, i) => (
                      <span
                        key={i}
                        className="swatch"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                )}

                {item.sizes && (
                  <div className="sizes">
                    {item.sizes.map((sz) => (
                      <span key={sz}>{sz}</span>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="add-to-cart-btn"
                  onClick={() => addToCart(item)}
                >
                  {t('wishlist.addToCart', 'Add to Cart')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;