import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../services/supabase';
import '../Scss/ProductDetails.scss';

const parseArrayField = (val, fallback = []) => {
  if (Array.isArray(val)) return val.length ? val : fallback;
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      const split = val.split(',').map((s) => s.trim()).filter(Boolean);
      if (split.length) return split;
    }
  }
  return fallback;
};

const ProductDetail = () => {
  const { t, i18n } = useTranslation();
  const { productdetailsID } = useParams();
  const navigate = useNavigate();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('M');
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const loadProductDetails = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Error loading product details:', error);
      } else if (data) {
        const mapped = data.map((p) => {
          const title = isAz ? p.title_az || p.title_en || p.title : p.title_en || p.title_az || p.title;
          const category = isAz ? p.category_az || p.category_en || p.category || '' : p.category_en || p.category_az || p.category || '';
          const description = isAz ? p.description_az || p.description_en || p.description ||
              t(
                'productDetail.defaultDesc',
                'Delicate piece crafted for everyday elegance and effortless layering.'
              )
            : p.description_en || p.description_az || p.description ||
              t(
                'productDetail.defaultDesc',
                'Delicate piece crafted for everyday elegance and effortless layering.'
              );
          const shipping = isAz ? p.shipping_az || p.shipping_en || p.shipping ||
              t(
                'productDetail.defaultShipping',
                'Complimentary standard shipping on qualifying orders. Dispatched within 1–2 business days.'
              ): p.shipping_en || p.shipping_az || p.shipping ||
              t(
                'productDetail.defaultShipping',
                'Complimentary standard shipping on qualifying orders. Dispatched within 1–2 business days.'
              );
          const returnPolicy = isAz ? p.return_policy_az || p.return_policy_en || p.returnPolicy ||
              t(
                'productDetail.defaultReturn',
                'Returns and exchanges are accepted within 14 days in original unworn condition.'
              ) : p.return_policy_en || p.return_policy_az || p.returnPolicy ||
              t(
                'productDetail.defaultReturn',
                'Returns and exchanges are accepted within 14 days in original unworn condition.'
              );

          return {
            id: p.id,
            title,
            price: Number(String(p.price ?? '').replace(/[^0-9.]/g, '')) || 0,
            oldPrice: p.old_price ?? p.oldPrice ?? null,
            discount: p.discount || '',
            badge:
              p.badge || (p.on_sale ? t('products.saleBadge', 'HOT SALE 20% OFF.') : ''),
            category,
            sizes: parseArrayField(p.sizes, ['S', 'M', 'L']),
            image: p.image,
            description,
            shipping,
            returnPolicy,
          };
        });
        setAllProducts(mapped);
      }
      setLoading(false);
    };

    loadProductDetails();
  }, [isAz, t]);

  const product =
    allProducts.find((item) => String(item.id) === String(productdetailsID)) ||
    allProducts[0];

  useEffect(() => {
    if (product?.sizes?.length) {
      setSelectedSize(product.sizes[0]);
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;

    const saved = JSON.parse(localStorage.getItem('cart')) || [];
    const existingIndex = saved.findIndex(
      (item) =>
        String(item.id) === String(product.id) &&
        String(item.selectedSize || item.size || '') === String(selectedSize || '')
    );

    const updated =
      existingIndex > -1
        ? saved.map((item, idx) =>
            idx === existingIndex ? { ...item, qty: (item.qty || 1) + 1 } : item
          )
        : [
            ...saved,
            {
              ...product,
              size: selectedSize,
              selectedSize,
              qty: 1,
            },
          ];

    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartChanged'));
    alert(`Added to cart: ${product.title}`);
  };

  const relatedProducts = allProducts
    .filter((item) => item.id !== product?.id)
    .slice(0, 4);

  if (loading) {
    return (
      <div className="product-detail-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {t('common.loading', 'Loading...')}
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {t('productDetail.notFound', 'Product not found.')}
        </p>
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <div className="detail-container">
        <div className="main-product">
          <div className="detail-img">
            <img src={product.image} alt={product.title} />
          </div>

          <div className="detail-info">
            <span className="category">{product.category}</span>
            <h1>{product.title}</h1>
            <p className="price">${product.price}.00</p>
            <p className="short-desc">{product.description}</p>

            {product.sizes && (
              <div className="size-box">
                <span>{t('productDetail.sizeLabel', 'Size:')}</span>
                <div className="sizes">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={selectedSize === sz ? 'active' : ''}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              className="qv-add"
              onClick={handleAddToCart}
            >
              {t('productDetail.addToCart', 'Add To Cart')}
            </button>
          </div>
        </div>

        <div className="tabs-section">
          <div className="tabs-menu">
            <button
              type="button"
              className={activeTab === 'description' ? 'active' : ''}
              onClick={() => setActiveTab('description')}
            >
              {t('productDetail.tab.description', 'Description')}
            </button>
            <button
              type="button"
              className={activeTab === 'reviews' ? 'active' : ''}
              onClick={() => setActiveTab('reviews')}
            >
              {t('productDetail.tab.reviews', 'Reviews')}
            </button>
            <button
              type="button"
              className={activeTab === 'shipping' ? 'active' : ''}
              onClick={() => setActiveTab('shipping')}
            >
              {t('productDetail.tab.shipping', 'Shipping')}
            </button>
            <button
              type="button"
              className={activeTab === 'return' ? 'active' : ''}
              onClick={() => setActiveTab('return')}
            >
              {t('productDetail.tab.return', 'Return')}
            </button>
          </div>

          <div className="tabs-content">
            {activeTab === 'description' && <p>{product.description}</p>}
            {activeTab === 'reviews' && (
              <p>
                {t(
                  'productDetail.noReviews',
                  'No customer reviews yet for this piece. Share your thoughts after purchase.'
                )}
              </p>
            )}
            {activeTab === 'shipping' && <p>{product.shipping}</p>}
            {activeTab === 'return' && <p>{product.returnPolicy}</p>}
            <div className="content-divider" />
          </div>
        </div>

        <div className="related-section">
          <h2>{t('productDetail.relatedTitle', 'Related Products')}</h2>

          <div className="related-grid">
            {relatedProducts.map((item) => (
              <div className="rel-card" key={item.id}>
                <div className="rel-img">
                  <Link to={`/product/${item.id}`}>
                    <img src={item.image} alt={item.title} />
                  </Link>
                  {item.discount && <span className="disc">{item.discount}</span>}
                  {item.badge && (
                    <div className="sale-bar">
                      <span>
                        {item.badge} ⚡ {item.badge} ⚡
                      </span>
                    </div>
                  )}
                </div>

                <Link to={`/product/${item.id}`} className="rel-title">
                  {item.title}
                </Link>

                <p className="rel-price">
                  {item.oldPrice && <del>${item.oldPrice}.00</del>} ${item.price}.00
                </p>

                {item.sizes && (
                  <div className="rel-sizes">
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
                  {t('productDetail.quickView', 'Quick View')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;