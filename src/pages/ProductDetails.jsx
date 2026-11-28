import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiHeart, FiShoppingBag, FiMinus, FiPlus } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import Swal from 'sweetalert2';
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

const DEFAULT_COLORS = [
  { name: 'Gold', hex: '#d4af37' },
  { name: 'Silver', hex: '#c0c0c0' },
  { name: 'Rose Gold', hex: '#e5b4a2' },
];

const ProductDetail = () => {
  const { t, i18n } = useTranslation();
  const { productdetailsID } = useParams();
  const navigate = useNavigate();
  const isAz = i18n.language?.toLowerCase().startsWith('az');

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLORS[0].hex);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  // Reviews state (localStorage üzərindən məhsul ID-sinə görə saxlanır)
  const [reviews, setReviews] = useState([]);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem('wishlist')) || [];
  });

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
          const title = isAz
            ? p.title_az || p.title_en || p.title
            : p.title_en || p.title_az || p.title;
          const category = isAz
            ? p.category_az || p.category_en || p.category || ''
            : p.category_en || p.category_az || p.category || '';
          const description = isAz
            ? p.description_az ||
              p.description_en ||
              p.description ||
              'Gündəlik zəriflik və rahat istifadə üçün incəliklə hazırlanmış zinət əşyası.'
            : p.description_en ||
              p.description_az ||
              p.description ||
              'Delicate piece crafted for everyday elegance and effortless layering.';
          const shipping = isAz
            ? p.shipping_az ||
              p.shipping_en ||
              p.shipping ||
              'Sifarişlər 1–2 iş günü ərzində göndərilir.'
            : p.shipping_en ||
              p.shipping_az ||
              p.shipping ||
              'Complimentary standard shipping on qualifying orders. Dispatched within 1–2 business days.';
          const returnPolicy = isAz
            ? p.return_policy_az ||
              p.return_policy_en ||
              p.returnPolicy ||
              'İstifadə olunmamış məhsullar 14 gün ərzində geri qaytarıla və ya dəyişdirilə bilər.'
            : p.return_policy_en ||
              p.return_policy_az ||
              p.returnPolicy ||
              'Returns and exchanges are accepted within 14 days in original unworn condition.';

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
            colors: parseArrayField(
              p.colors,
              DEFAULT_COLORS.map((c) => c.hex)
            ),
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
    if (product) {
      if (product.sizes?.length) setSelectedSize(product.sizes[0]);
      if (product.colors?.length) setSelectedColor(product.colors[0]);
      setQuantity(1);

      const allSavedReviews =
        JSON.parse(localStorage.getItem('product_reviews')) || {};
      const productSpecific = allSavedReviews[product.id] || [
        {
          id: 101,
          author: 'Aysel M.',
          rating: 5,
          comment: isAz
            ? 'Keyfiyyəti və parıltısı çox gözəldir, gündəlik taxmaq üçün idealdır.'
            : 'Beautiful craftsmanship and subtle shine — looks even better in person.',
          date: '2026-11-15',
        },
      ];
      setReviews(productSpecific);
    }
  }, [product, isAz]);

  const isInWishlist = product
    ? wishlist.some((w) => String(w.id) === String(product.id))
    : false;

  const handleAddToCart = () => {
    if (!product) return;

    const saved = JSON.parse(localStorage.getItem('cart')) || [];
    const existingIndex = saved.findIndex(
      (item) =>
        String(item.id) === String(product.id) &&
        String(item.selectedSize || item.size || '') === String(selectedSize || '') &&
        String(item.selectedColor || '') === String(selectedColor || '')
    );

    const updated =
      existingIndex > -1
        ? saved.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  qty: (item.qty || item.quantity || 1) + quantity,
                  quantity: (item.quantity || item.qty || 1) + quantity,
                }
              : item
          )
        : [
            ...saved,
            {
              ...product,
              size: selectedSize,
              selectedSize,
              selectedColor,
              qty: quantity,
              quantity,
            },
          ];

    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cartChanged'));

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Səbətə əlavə olundu!' : 'Added to Cart!',
      text: `${product.title} (${quantity}x)`,
      showConfirmButton: false,
      timer: 1600,
    });
  };

  const handleToggleWishlist = () => {
    if (!product) return;

    const saved = JSON.parse(localStorage.getItem('wishlist')) || [];
    const exists = saved.some((p) => String(p.id) === String(product.id));

    const updated = exists
      ? saved.filter((p) => String(p.id) !== String(product.id))
      : [...saved, product];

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
      text: product.title,
      showConfirmButton: false,
      timer: 1500,
    });
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      Swal.fire({
        icon: 'warning',
        title: isAz ? 'Boş sahələr var' : 'Missing Fields',
        text: isAz
          ? 'Zəhmət olmasa adınızı və rəyinizi yazın.'
          : 'Please enter your name and review comment.',
        confirmButtonColor: '#111',
      });
      return;
    }

    const newRev = {
      id: Date.now(),
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
      date: new Date().toISOString().slice(0, 10),
    };

    const updatedReviews = [newRev, ...reviews];
    setReviews(updatedReviews);

    const allSavedReviews =
      JSON.parse(localStorage.getItem('product_reviews')) || {};
    allSavedReviews[product.id] = updatedReviews;
    localStorage.setItem('product_reviews', JSON.stringify(allSavedReviews));

    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');

    Swal.fire({
      icon: 'success',
      title: isAz ? 'Rəyiniz əlavə olundu!' : 'Review Submitted!',
      showConfirmButton: false,
      timer: 1500,
    });
  };

  const recommendedProducts = allProducts
    .filter((item) => String(item.id) !== String(product?.id))
    .slice(0, 4);

  if (loading) {
    return (
      <div className="product-detail-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {isAz ? 'Yüklənir...' : t('common.loading', 'Loading...')}
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-page">
        <p style={{ padding: '40px', textAlign: 'center' }}>
          {isAz ? 'Məhsul tapılmadı.' : t('productDetail.notFound', 'Product not found.')}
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
            <p className="price">
              {product.oldPrice && <del>${product.oldPrice}.00</del>} ${product.price.toFixed(2)}
            </p>
            <p className="short-desc">{product.description}</p>

            {/* Color Seçimi */}
            {product.colors && product.colors.length > 0 && (
              <div className="color-box">
                <span>{isAz ? 'Rəng:' : 'Color:'}</span>
                <div className="colors">
                  {product.colors.map((hex, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Color ${hex}`}
                      className={`color-swatch ${selectedColor === hex ? 'active' : ''}`}
                      style={{ backgroundColor: hex }}
                      onClick={() => setSelectedColor(hex)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Seçimi */}
            {product.sizes && (
              <div className="size-box">
                <span>{isAz ? 'Ölçü:' : t('productDetail.sizeLabel', 'Size:')}</span>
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

            {/* Quantity (Say artırıb-azaltma) + Add to Cart + Add to Wishlist */}
            <div className="purchase-actions">
              <div className="qty-control">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
                  aria-label="Decrease quantity"
                >
                  <FiMinus />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <FiPlus />
                </button>
              </div>

              <button
                type="button"
                className="add-btn"
                onClick={handleAddToCart}
              >
                <FiShoppingBag />
                <span>{isAz ? 'Səbətə Əlavə Et' : t('productDetail.addToCart', 'Add To Cart')}</span>
              </button>

              <button
                type="button"
                className={`wish-btn ${isInWishlist ? 'active' : ''}`}
                onClick={handleToggleWishlist}
              >
                <FiHeart />
                <span>
                  {isInWishlist
                    ? isAz
                      ? 'İstək Siyahısında'
                      : 'In Wishlist'
                    : isAz
                    ? 'İstək Siyahısına At'
                    : 'Add to Wishlist'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabs: Description, Reviews (Oxu + Yaz), Shipping, Return */}
        <div className="tabs-section">
          <div className="tabs-menu">
            <button
              type="button"
              className={activeTab === 'description' ? 'active' : ''}
              onClick={() => setActiveTab('description')}
            >
              {isAz ? 'Təsvir' : t('productDetail.tab.description', 'Description')}
            </button>
            <button
              type="button"
              className={activeTab === 'reviews' ? 'active' : ''}
              onClick={() => setActiveTab('reviews')}
            >
              {isAz ? `Rəylər (${reviews.length})` : `Reviews (${reviews.length})`}
            </button>
            <button
              type="button"
              className={activeTab === 'shipping' ? 'active' : ''}
              onClick={() => setActiveTab('shipping')}
            >
              {isAz ? 'Çatdırılma' : t('productDetail.tab.shipping', 'Shipping')}
            </button>
            <button
              type="button"
              className={activeTab === 'return' ? 'active' : ''}
              onClick={() => setActiveTab('return')}
            >
              {isAz ? 'Geri Qaytarma' : t('productDetail.tab.return', 'Return')}
            </button>
          </div>

          <div className="tabs-content">
            {activeTab === 'description' && <p>{product.description}</p>}

            {activeTab === 'reviews' && (
              <div className="reviews-panel">
                <div className="reviews-list">
                  {reviews.length === 0 ? (
                    <p>
                      {isAz
                        ? 'Hələ rəy yazılmayıb. İlk rəyi siz yazın!'
                        : 'No customer reviews yet. Be the first to review!'}
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div className="review-item" key={rev.id}>
                        <div className="rev-header">
                          <strong>{rev.author}</strong>
                          <span className="rev-date">{rev.date}</span>
                        </div>
                        <div className="rev-stars">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              color={star <= rev.rating ? '#c1ad71' : '#ddd'}
                            />
                          ))}
                        </div>
                        <p className="rev-text">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <form className="review-form" onSubmit={handleAddReview}>
                  <h4>{isAz ? 'Rəy Yazın' : 'Write a Review'}</h4>
                  <input
                    type="text"
                    placeholder={isAz ? 'Adınız' : 'Your Name'}
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                  />
                  <div className="rating-select">
                    <span>{isAz ? 'Qiymətləndirmə:' : 'Rating:'}</span>
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewRating(num)}
                        aria-label={`${num} stars`}
                      >
                        <FaStar color={num <= reviewRating ? '#c1ad71' : '#ddd'} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    placeholder={isAz ? 'Məhsul haqqında fikriniz...' : 'Share your thoughts about this product...'}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                  <button type="submit" className="submit-review-btn">
                    {isAz ? 'Rəyi Göndər' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'shipping' && <p>{product.shipping}</p>}
            {activeTab === 'return' && <p>{product.returnPolicy}</p>}
            <div className="content-divider" />
          </div>
        </div>

        {/* Recommended Products */}
        <div className="related-section">
          <h2>{isAz ? 'Tövsiyə Olunan Məhsullar' : 'Recommended Products'}</h2>

          <div className="related-grid">
            {recommendedProducts.map((item) => (
              <div className="rel-card" key={item.id}>
                <div className="rel-img">
                  <Link to={`/productdetails/${item.id}`}>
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

                <Link to={`/productdetails/${item.id}`} className="rel-title">
                  {item.title}
                </Link>

                <p className="rel-price">
                  {item.oldPrice && <del>${item.oldPrice}.00</del>} ${item.price.toFixed(2)}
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
                  onClick={() => {
                    navigate(`/productdetails/${item.id}`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {isAz ? 'Məhsula Bax' : t('productDetail.quickView', 'View Product')}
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