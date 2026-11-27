import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productDeleteAction } from '../../../tools/actions/productAction';
import '../../../Scss/AdminList.scss';

const Product = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language === 'az';

  const productData = useSelector((state) => state.product || []);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = [
    ...new Set(
      productData
        .map((p) => (isAz ? p.category_az || p.category_en : p.category_en))
        .filter(Boolean)
    ),
  ];

  const filteredProducts = productData.filter((item) => {
    const itemCat = isAz ? item.category_az || item.category_en : item.category_en;
    const matchesCategory = selectedCategory === 'ALL' || itemCat === selectedCategory;

    const query = search.toLowerCase().trim();
    const matchesSearch =
      !query ||
      String(item.id).toLowerCase().includes(query) ||
      (item.title_en || '').toLowerCase().includes(query) ||
      (item.title_az || '').toLowerCase().includes(query) ||
      (item.category_en || '').toLowerCase().includes(query) ||
      (item.category_az || '').toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.productsTitle', 'Products')}</h2>
          <span>{t('admin.productsSub', 'Lamora Product Management')}</span>
        </div>

        <div className="oa-header-actions">
          <Link to="/dashboard" className="oa-btn oa-btn-outline">
            {t('admin.dashboard', 'Dashboard')}
          </Link>
          <Link to="/dashboard/product/add" className="oa-btn oa-btn-gold">
            {t('admin.newProduct', '+ New Product')}
          </Link>
        </div>
      </div>

      <div className="oa-box">
        <div className="oa-toolbar">
          <div className="oa-filters">
            <input
              type="text"
              className="oa-search"
              placeholder={t('admin.searchPlaceholder', 'Search product...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="oa-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? t('admin.allCategories', 'All Categories') : cat}
                </option>
              ))}
            </select>

            {(search || selectedCategory !== 'ALL') && (
              <button
                type="button"
                className="oa-btn oa-btn-muted"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('ALL');
                }}
              >
                {t('admin.reset', 'Reset')}
              </button>
            )}
          </div>

          <div className="oa-count">
            {isAz ? 'Göstərilir' : 'Showing'} <strong>{filteredProducts.length}</strong> /{' '}
            <strong>{productData.length}</strong>
          </div>
        </div>

        <div className="oa-table-responsive">
          <table className="oa-table">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>ID</th>
                <th style={{ width: '85px' }}>{isAz ? 'Şəkil' : 'Image'}</th>
                <th>{isAz ? 'Məhsul adı' : 'Product Title'}</th>
                <th>{isAz ? 'Digər dil' : 'Alt Language'}</th>
                <th>{isAz ? 'Kateqoriya' : 'Category'}</th>
                <th style={{ width: '110px' }}>{isAz ? 'Qiymət' : 'Price'}</th>
                <th style={{ width: '150px' }}>{isAz ? 'Əməliyyat' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="oa-empty">
                    {t('admin.noProducts', 'No products found.')}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((item) => {
                  const mainTitle = isAz
                    ? item.title_az || item.title_en
                    : item.title_en || item.title_az;
                  const altTitle = isAz ? item.title_en : item.title_az;
                  const catName = isAz
                    ? item.category_az || item.category_en || 'General'
                    : item.category_en || item.category_az || 'General';

                  return (
                    <tr key={item.id}>
                      <td className="oa-id">#{item.id}</td>
                      <td>
                        <img
                          src={item.image || 'https://via.placeholder.com/60'}
                          alt={mainTitle}
                          className="oa-thumb"
                        />
                      </td>
                      <td className="oa-title">{mainTitle}</td>
                      <td className="oa-sub">{altTitle || '—'}</td>
                      <td>
                        <span className="oa-badge">{catName}</span>
                      </td>
                      <td className="oa-price">${Number(item.price || 0).toFixed(2)}</td>
                      <td>
                        <div className="oa-row-actions">
                          <Link
                            to={`/dashboard/product/edit/${item.id}`}
                            className="oa-action-edit"
                          >
                            {t('admin.edit', 'Edit')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => productDeleteAction(item.id)}
                            className="oa-action-delete"
                          >
                            {t('admin.delete', 'Delete')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="oa-footer">
          <span>Lamora Admin • OpenAdmin Layout</span>
          <span>
            {isAz ? 'Say' : 'Total'}: {filteredProducts.length}
          </span>
        </div>
      </div>
    </section>
  );
};

export default Product;