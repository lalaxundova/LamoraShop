import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHeart, FiShoppingBag, FiSearch } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import { supabase } from '../services/supabase';
import '../Scss/ProductSection.scss';

const ProductSection = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [activeTab, setActiveTab] = useState('BRACELETS');
  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  });

  useEffect(() => {
    const syncWishlist = () => {
      setWishlist(JSON.parse(localStorage.getItem('wishlist')) || []);
    };
    window.addEventListener('wishlistChanged', syncWishlist);
    return () => window.removeEventListener('wishlistChanged', syncWishlist);
  }, []);

  useEffect(() => {
    const loadSectionData = async () => {
      const [{ data: prodData, error: prodErr }, { data: catData, error: catErr }] =
        await Promise.all([
          supabase.from('products').select('*').order('id', { ascending: true }),
          supabase.from('categories').select('*').order('id', { ascending: true }),
        ]);

      if (prodErr) {
        console.error('Error loading section products:', prodErr);
      } else if (prodData) {
        const mapped = prodData.map((p) => {
          const rawCategory = (p.category_en || p.category || '').toUpperCase();
          const normalizedCategory =
            rawCategory === 'EARRINGS' || rawCategory === 'EARINGS'
              ? 'EARINGS'
              : rawCategory;

          const numericPrice =
            Number(String(p.price ?? '').replace(/[^0-9.]/g, '')) || 0;
          const formattedPrice =
            typeof p.price === 'string' && p.price.trim().startsWith('$')
              ? p.price.trim()
              : `$${numericPrice.toFixed(2)}`;

          return {
            id: p.id,
            category: normalizedCategory,
            title: isAz
              ? p.title_az || p.title_en || p.title
              : p.title_en || p.title_az || p.title,
            price: formattedPrice,
            numericPrice,
            image: p.image,
            badge:
              p.badge || (p.on_sale ? t('products.saleBadge', 'HOT SALE 20% OFF.') : ''),
            outOfStock: p.in_stock === false || p.outOfStock === true,
          };
        });
        setProducts(mapped);
      }

      if (catErr) {
        console.error('Error loading section categories:', catErr);
      } else if (catData) {
        setDbCategories(catData);
      }
    };

    loadSectionData();
  }, [isAz, t]);

  const handleAddToCart = (item) => {
    const saved = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = saved.find((p) => String(p.id) === String(item.id));

    const updated = existing
      ? saved.map((p) =>
          String(p.id) === String(item.id)
            ? {
                ...p,
                qty: (p.qty || p.quantity || 1) + 1,
                quantity: (p.quantity || p.qty || 1) + 1,
              }
            : p
        )
      : [
          ...saved,
          {
            ...item,
            price:
              item.numericPrice ??
              Number(String(item.price).replace(/[^0-9.]/g, '')) ??
              0,
            qty: 1,
            quantity: 1,
          },
        ];

    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartChanged'));

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Səbətə əlavə olundu!' : 'Added to Cart!',
      text: item.title,
      showConfirmButton: false,
      timer: 1500,
    });
  };

  const handleToggleWishlist = (item) => {
    const saved = JSON.parse(localStorage.getItem('wishlist')) || [];
    const exists = saved.some((p) => String(p.id) === String(item.id));

    const updated = exists
      ? saved.filter((p) => String(p.id) !== String(item.id))
      : [
          ...saved,
          {
            ...item,
            price:
              item.numericPrice ??
              Number(String(item.price).replace(/[^0-9.]/g, '')) ??
              0,
          },
        ];

    setWishlist(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistChanged'));

    Swal.fire({
      icon: exists ? 'info' : 'success',
      title: exists
        ? isAz
          ? 'İstək siyahısından silindi'
          : 'Removed from Wishlist'
        : isAz
        ? 'İstək siyahısına əlavə olundu!'
        : 'Added to Wishlist!',
      text: item.title,
      showConfirmButton: false,
      timer: 1500,
    });
  };

  const handleSearchClick = (item) => {
    navigate(`/shop?search=${encodeURIComponent(item.title)}`);
  };

  const fallbackCategories = [
    { id: 'BRACELETS', key: 'products.cat.bracelets', fallback: 'BRACELETS' },
    { id: 'EARINGS', key: 'products.cat.earings', fallback: 'EARINGS' },
    { id: 'NECKLACES', key: 'products.cat.necklaces', fallback: 'NECKLACES' },
    { id: 'RINGS', key: 'products.cat.rings', fallback: 'RINGS' },
  ];

  const tabCategories =
    dbCategories.length > 0
      ? dbCategories
          .filter((c) => {
            const upper = (c.title_en || '').toUpperCase();
            return ['BRACELETS', 'EARRINGS', 'EARINGS', 'NECKLACES', 'RINGS'].includes(
              upper
            );
          })
          .map((c) => {
            const upper = (c.title_en || '').toUpperCase();
            const tabId =
              upper === 'EARRINGS' || upper === 'EARINGS' ? 'EARINGS' : upper;
            const label = isAz
              ? (c.title_az || c.title_en || '').toUpperCase()
              : (c.title_en || '').toUpperCase();
            return { id: tabId, label };
          })
      : fallbackCategories.map((c) => ({
          id: c.id,
          label: t(c.key, c.fallback),
        }));

  const filteredProducts = products.filter((item) => item.category === activeTab);

  return (
    <section className="product-section">
      <div className="container">
        <div className="section-header">
          <h2>{t('products.title', 'Shop fine Jewelry')}</h2>
          <div className="categories">
            {tabCategories.map((cat) => (
              <button
                key={cat.id}
                className={`cat-btn ${activeTab === cat.id ? 'active' : ''}`}
                onClick={() => setActiveTab(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.map((item) => (
            <div className="product-card" key={item.id}>
              <div className="image-box">
                <Link to={`/productdetails/${item.id}`}>
                  <img src={item.image} alt={item.title} />
                </Link>

                {item.outOfStock && (
                  <span className="status-badge">
                    {t('products.outOfStock', 'OUT OF STOCK')}
                  </span>
                )}

                <div className="top-actions">
                  <button
                    type="button"
                    aria-label="Wishlist"
                    className={
                      wishlist.some((w) => String(w.id) === String(item.id))
                        ? 'active'
                        : ''
                    }
                    onClick={() => handleToggleWishlist(item)}
                  >
                    <FiHeart />
                  </button>
                </div>

                <div className="quick-actions">
                  <button
                    type="button"
                    aria-label="Add to cart"
                    onClick={() => handleAddToCart(item)}
                  >
                    <FiShoppingBag />
                  </button>
                  <button
                    type="button"
                    aria-label="Search"
                    onClick={() => handleSearchClick(item)}
                  >
                    <FiSearch />
                  </button>
                </div>

                {item.badge && (
                  <div className="sale-ticker">
                    <span>
                      {item.badge} {item.badge} {item.badge}
                    </span>
                  </div>
                )}
              </div>

              <div className="product-info">
                <Link to={`/productdetails/${item.id}`}>
                  <h3>{item.title}</h3>
                </Link>
                <p className="price">{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductSection;