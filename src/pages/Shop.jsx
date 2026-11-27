import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiShoppingBag, FiHeart } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/Shop.scss';

const parseList = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return val.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return null;
};

const Shop = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = (searchParams.get('search') || '').toLowerCase().trim();

  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [allProducts, setAllProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState(80);
  const [color, setColor] = useState('All');
  const [size, setSize] = useState('All');
  const [brand, setBrand] = useState('All');
  const [sortBy, setSortBy] = useState('az');

  useEffect(() => {
    const loadShop = async () => {
      setLoading(true);
      const [{ data: prodData, error: prodErr }, { data: catData, error: catErr }] =
        await Promise.all([
          supabase.from('products').select('*').order('id', { ascending: true }),
          supabase.from('categories').select('*').order('id', { ascending: true }),
        ]);

      if (prodErr) {
        console.error('Error loading products:', prodErr);
      } else if (prodData) {
        const normalized = prodData.map((p) => {
          const parsedColors = parseList(p.colors);
          const parsedSizes = parseList(p.sizes);
          return {
            ...p,
            title: isAz ? p.title_az || p.title_en || p.title : p.title_en || p.title_az || p.title,
            price: Number(p.price) || 0,
            oldPrice: p.old_price ?? p.oldPrice ?? null,
            category: p.category_en || p.category || '',
            categoryLabel: isAz ? p.category_az || p.category_en || p.category || '' : p.category_en || p.category_az || p.category || '',
            color: p.color || '',
            size: p.size || '',
            brand: p.brand || '',
            hoverImage: p.hover_image || p.hoverImage || '',
            inStock: p.in_stock ?? p.inStock ?? true,
            preOrder: p.pre_order ?? p.preOrder ?? false,
            colors: parsedColors,
            sizes: parsedSizes,
          };
        });
        setAllProducts(normalized);
      }

      if (catErr) {
        console.error('Error loading categories:', catErr);
      } else if (catData) {
        setDbCategories(catData);
      }

      setLoading(false);
    };

    loadShop();
  }, [isAz]);

  const categoryOptions = [
    { value: 'All', label: t('shop.cat.all', 'All') },
    ...(dbCategories.length > 0
      ? dbCategories.map((c) => ({
          value: c.title_en,
          label: isAz ? c.title_az || c.title_en : c.title_en,
        }))
      : [
          { value: 'Bracelets', label: t('shop.cat.bracelets', 'Bracelets') },
          { value: 'Charms', label: t('shop.cat.charms', 'Charms') },
          { value: 'Earings', label: t('shop.cat.earings', 'Earings') },
          { value: 'Necklaces', label: t('shop.cat.necklaces', 'Necklaces') },
          { value: 'Rings', label: t('shop.cat.rings', 'Rings') },
        ]),
  ];

  const colorOptions = [
    { name: 'Black', hex: '#111', label: t('shop.color.black', 'Black') },
    { name: 'Blue', hex: '#1d4ed8', label: t('shop.color.blue', 'Blue') },
    { name: 'Gold', hex: '#c59b27', label: t('shop.color.gold', 'Gold') },
    { name: 'Green', hex: '#15803d', label: t('shop.color.green', 'Green') },
    { name: 'Silver', hex: '#cbd5e1', label: t('shop.color.silver', 'Silver') },
  ];

  const filtered = allProducts.filter((p) => {
    if (
      searchQuery &&
      !p.title?.toLowerCase().includes(searchQuery) &&
      !p.category?.toLowerCase().includes(searchQuery) &&
      !p.categoryLabel?.toLowerCase().includes(searchQuery) &&
      !p.brand?.toLowerCase().includes(searchQuery)
    ) {
      return false;
    }
    if (category !== 'All') {
      const catMatch =
        p.category?.toLowerCase() === category.toLowerCase() ||
        p.categoryLabel?.toLowerCase() === category.toLowerCase() ||
        (category.toLowerCase() === 'earrings' && p.category?.toLowerCase() === 'earings') ||
        (category.toLowerCase() === 'earings' && p.category?.toLowerCase() === 'earrings');
      if (!catMatch) return false;
    }
    if (stockFilter === 'in' && !p.inStock) return false;
    if (stockFilter === 'out' && p.inStock) return false;
    if (p.price > maxPrice) return false;

    if (color !== 'All') {
      const targetColor = color.toLowerCase();
      const singleColorMatch = String(p.color || '').toLowerCase() === targetColor;
      const listColorMatch = Array.isArray(p.colors)
        ? p.colors.some((c) => String(c || '').toLowerCase() === targetColor)
        : false;
      if (!singleColorMatch && !listColorMatch) return false;
    }

    if (size !== 'All') {
      const targetSize = String(size).toLowerCase();
      const singleSizeMatch = String(p.size || '').toLowerCase() === targetSize;
      const listSizeMatch = Array.isArray(p.sizes)
        ? p.sizes.some((s) => String(s || '').toLowerCase() === targetSize)
        : false;
      if (!singleSizeMatch && !listSizeMatch) return false;
    }

    if (brand !== 'All') {
      const targetBrand = brand.toLowerCase();
      if (String(p.brand || '').toLowerCase() !== targetBrand) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'az') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'za') return (b.title || '').localeCompare(a.title || '');
    if (sortBy === 'low') return a.price - b.price;
    if (sortBy === 'high') return b.price - a.price;
    return 0;
  });

  const resetFilters = () => {
    setCategory('All');
    setStockFilter('All');
    setMaxPrice(80);
    setColor('All');
    setSize('All');
    setBrand('All');
    setSearchParams({});
  };

  const addToCart = (e, product, quantity = 1) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const saved = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = saved.find((item) => item.id === product.id);

    const updated = existing ? saved.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + quantity } : item
        )
      : [...saved, { ...product, qty: quantity }];

    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartChanged'));
    alert(`Added to cart: ${product.title}`);
  };

  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  });

  const toggleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    const saved = JSON.parse(localStorage.getItem('wishlist')) || [];
    const exists = saved.some((item) => item.id === product.id);

    const updated = exists ? saved.filter((item) => item.id !== product.id) : [...saved, product];

    setWishlist(updated);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistChanged'));
    alert(`Wishlist: ${product.title}`);
  };

  return (
    <div className="shop-page">
      <div
        className="shop-banner"
        style={{
          backgroundImage:
            'url("https://wpbingo-lamora.myshopify.com/cdn/shop/files/bg-breadcrumb.jpg")',
        }}
      >
        <h1>{t('shop.bannerTitle', 'Products')}</h1>
      </div>

      <div className="shop-container">
        <aside className="sidebar">
          <div className="filter-group">
            <h3>{t('shop.categoriesTitle', 'Categories')}</h3>
            {categoryOptions.map((cat) => (
              <button
                key={cat.value}
                className={category === cat.value ? 'active' : ''}
                onClick={() => setCategory(cat.value)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="filter-group">
            <h3>{t('shop.availabilityTitle', 'Availability')}</h3>
            <label>
              <input
                type="radio"
                name="stock"
                checked={stockFilter === 'All'}
                onChange={() => setStockFilter('All')}
              />
              {t('shop.avail.all', 'All')}
            </label>
            <label>
              <input
                type="radio"
                name="stock"
                checked={stockFilter === 'in'}
                onChange={() => setStockFilter('in')}
              />
              {t('shop.avail.inStock', 'In stock')}
            </label>
            <label>
              <input
                type="radio"
                name="stock"
                checked={stockFilter === 'out'}
                onChange={() => setStockFilter('out')}
              />
              {t('shop.avail.outOfStock', 'Out of stock')}
            </label>
          </div>

          <div className="filter-group">
            <h3>{t('shop.priceTitle', 'Price')}</h3>
            <input
              type="range"
              min="10"
              max="80"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <p className="price-text">
              {t('shop.priceLabel', 'Price:')} $0.00 — ${maxPrice}.00
            </p>
          </div>

          <div className="filter-group">
            <h3>{t('shop.colorTitle', 'Color')}</h3>
            <div className="color-list">
              {colorOptions.map((c) => (
                <button
                  key={c.name}
                  className={color === c.name ? 'active' : ''}
                  onClick={() => setColor(color === c.name ? 'All' : c.name)}
                >
                  <span className="dot" style={{ background: c.hex }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>{t('shop.sizeTitle', 'Size')}</h3>
            <div className="size-list">
              {['S', 'M', 'L', '4', '6', '8'].map((s) => (
                <button
                  key={s}
                  className={size === s ? 'active' : ''}
                  onClick={() => setSize(size === s ? 'All' : s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>{t('shop.brandTitle', 'Brand')}</h3>
            {['Baublebar', 'Foundre', 'Ippolita', 'Majuri', 'Tiffany'].map((b) => (
              <button
                key={b}
                className={brand === b ? 'active' : ''}
                onClick={() => setBrand(brand === b ? 'All' : b)}
              >
                {b}
              </button>
            ))}
          </div>

          <button className="reset-btn" onClick={resetFilters}>
            {t('shop.clearFilters', 'Clear Filters')}
          </button>

          <div className="filter-group">
            <h3>{t('shop.featureProductTitle', 'Feature Product')}</h3>
            {allProducts.slice(0, 3).map((item) => (
              <Link to={`/product/${item.id}`} className="mini-product" key={item.id}>
                <img src={item.image} alt={item.title} />
                <div>
                  <h4>{item.title}</h4>
                  <span>${item.price}.00</span>
                </div>
              </Link>
            ))}
          </div>
        </aside>

        <main className="products-area">
          <div className="top-bar">
            <span>
              {t('shop.viewedPrefix', "You've viewed")} {sorted.length}{' '}
              {t('shop.viewedMiddle', 'of')} {allProducts.length}{' '}
              {t('shop.viewedSuffix', 'products')}
            </span>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="az">
                {t('shop.sort.az', 'Alphabetically, A-Z')}
              </option>
              <option value="za">
                {t('shop.sort.za', 'Alphabetically, Z-A')}
              </option>
              <option value="low">
                {t('shop.sort.low', 'Price, low to high')}
              </option>
              <option value="high">
                {t('shop.sort.high', 'Price, high to low')}
              </option>
            </select>
          </div>

          {loading ? (
            <p>{t('common.loading', 'Loading...')}</p>
          ) : (
            <div className="products-grid">
              {sorted.map((item) => (
                <div className="card" key={item.id}>
                  <div className="img-box">
                    <Link to={`/productdetails/${item.id}`}>
                      <img src={item.image} alt={item.title} className="main-img" />
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="hover-img"
                        />
                      )}
                    </Link>

                    <div className="card-actions">
                      <button
                        type="button"
                        aria-label={t('shop.addToCartAria', 'Add to cart')}
                        onClick={(e) => addToCart(e, item, 1)}
                      >
                        <FiShoppingBag />
                      </button>
                      <button
                        type="button"
                        aria-label={t('shop.addToWishlistAria', 'Add to wishlist')}
                        className={
                          wishlist.some((w) => w.id === item.id) ? 'active' : ''
                        }
                        onClick={(e) => toggleWishlist(e, item)}
                      >
                        <FiHeart />
                      </button>
                    </div>

                    {!item.inStock && (
                      <span className="out-badge">
                        {t('shop.outOfStockBadge', 'OUT OF STOCK')}
                      </span>
                    )}
                    {item.discount && (
                      <span className="disc-badge">{item.discount}</span>
                    )}

                    {item.badge && (
                      <div className="sale-bar">
                        <div className="sale-track">
                          <span>
                            {item.badge} ⚡ {item.badge} ⚡ {item.badge} ⚡
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <Link to={`/product/${item.id}`} className="title">
                    {item.title}
                  </Link>

                  <p className="price">
                    {item.oldPrice && <del>${item.oldPrice}.00</del>} ${item.price}.00
                    {item.preOrder && (
                      <span className="preorder">
                        {t('shop.preOrder', ' ( Pre-order )')}
                      </span>
                    )}
                  </p>

                  {item.colors && (
                    <div className="card-swatches">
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
                    <div className="card-sizes">
                      {item.sizes.map((sz) => (
                        <span key={sz}>{sz}</span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className="quick-btn"
                    onClick={() => navigate(`/productdetails/${item.id}`)}
                  >
                    {t('shop.quickView', 'Quick View')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Shop;