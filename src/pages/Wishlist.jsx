import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiShoppingBag } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import { supabase } from '../services/supabase';
import '../Scss/Wishlist.scss';

const Wishlist = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [items, setItems] = useState(() => {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  });
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    const loadRecommended = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .limit(4);

      if (data) {
        const mapped = data.map((p) => ({
          id: p.id,
          title: isAz ? p.title_az || p.title_en || p.title : p.title_en || p.title_az || p.title,
          price: Number(String(p.price ?? '').replace(/[^0-9.]/g, '')) || 0,
          oldPrice: p.old_price ?? p.oldPrice ?? null,
          image: p.image,
          sizes: ['S', 'M', 'L'],
          colors: ['#d4af37', '#c0c0c0', '#e5b4a2'],
        }));
        setRecommended(mapped);
      }
    };

    loadRecommended();
  }, [isAz]);

  const removeItem = (id) => {
    const updated = items.filter((item) => String(item.id) !== String(id));
    setItems(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistChanged'));

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title: isAz ? 'İstək siyahısından silindi' : 'Removed from wishlist',
      showConfirmButton: false,
      timer: 1800,
    });
  };

  const addToCart = (product) => {
    const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingIndex = currentCart.findIndex(
      (c) => String(c.id) === String(product.id)
    );

    const numericPrice =
      Number(String(product.price ?? '').replace(/[^0-9.]/g, '')) || 0;

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = currentCart.map((c, idx) =>
        idx === existingIndex
          ? {
              ...c,
              qty: (c.qty || c.quantity || 1) + 1,
              quantity: (c.quantity || c.qty || 1) + 1,
            }
          : c
      );
    } else {
      updatedCart = [
        ...currentCart,
        {
          ...product,
          price: numericPrice,
          qty: 1,
          quantity: 1,
          selectedColor: product.colors?.[0] || '#d4af37',
          selectedSize: product.sizes?.[0] || 'M',
        },
      ];
    }

    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartChanged'));

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Səbətə əlavə olundu!' : 'Added to Cart!',
      text: product.title,
      showConfirmButton: false,
      timer: 1600,
    });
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
        <h1>{isAz ? 'İstək Siyahısı' : t('wishlist.title', 'Wishlist')}</h1>
        <div className="breadcrumb">
          <Link to="/">{isAz ? 'Ana səhifə' : t('wishlist.home', 'Home')}</Link>
          <span>•</span>
          <p>{isAz ? 'İstək Siyahısı' : t('wishlist.title', 'Wishlist')}</p>
        </div>
      </div>

      <div className="wishlist-container">
        {items.length === 0 ? (
          <p className="empty-text">
            {isAz
              ? 'İstək siyahısında məhsul yoxdur.'
              : t('wishlist.empty', 'There are no products in wishlist')}
          </p>
        ) : (
          <div className="wishlist-grid">
            {items.map((item) => {
              const displayPrice =
                Number(String(item.price ?? '').replace(/[^0-9.]/g, '')) || 0;

              return (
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
                      aria-label="Remove from wishlist"
                    >
                      <FiX />
                    </button>
                  </div>

                  <Link to={`/productdetails/${item.id}`} className="title">
                    {item.title}
                  </Link>

                  <p className="price">
                    {item.oldPrice && <del>${item.oldPrice}.00</del>}${displayPrice.toFixed(2)}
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
                    <FiShoppingBag />
                    <span>{isAz ? 'Səbətə əlavə et' : t('wishlist.addToCart', 'Add to Cart')}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {recommended.length > 0 && (
          <div className="wishlist-recommended">
            <h2>{isAz ? 'Tövsiyə Olunan Məhsullar' : 'Recommended Products'}</h2>
            <div className="rec-grid">
              {recommended.map((rec) => (
                <div className="rec-card" key={rec.id}>
                  <Link to={`/productdetails/${rec.id}`} className="rec-img">
                    <img src={rec.image} alt={rec.title} />
                  </Link>
                  <Link to={`/productdetails/${rec.id}`} className="rec-title">
                    {rec.title}
                  </Link>
                  <p className="rec-price">${rec.price.toFixed(2)}</p>
                  <button
                    type="button"
                    className="add-to-cart-btn"
                    onClick={() => addToCart(rec)}
                  >
                    <FiShoppingBag />
                    <span>{isAz ? 'Səbətə əlavə et' : 'Add to Cart'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;