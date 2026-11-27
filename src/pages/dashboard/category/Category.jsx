import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { categoryDeleteAction } from '../../../tools/actions/categoryAction';
import '../../../Scss/AdminList.scss';

const Category = () => {
  const { t } = useTranslation();
  const categoryData = useSelector((state) => state.category || []);
  const [search, setSearch] = useState('');

  const filtered = categoryData.filter((item) => {
    const q = search.toLowerCase().trim();
    return (
      !q ||
      String(item.id).includes(q) ||
      (item.title_en || '').toLowerCase().includes(q) ||
      (item.title_az || '').toLowerCase().includes(q)
    );
  });

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.cat.listTitle', 'Categories')}</h2>
          <span>{t('admin.cat.listSub', 'Lamora Category Management')}</span>
        </div>
        <div className="oa-header-actions">
          <Link to="/dashboard" className="oa-btn oa-btn-outline">
            {t('admin.dashboard', 'Dashboard')}
          </Link>
          <Link to="/dashboard/category/add" className="oa-btn oa-btn-gold">
            {t('admin.newCatBtn', '+ New Category')}
          </Link>
        </div>
      </div>

      <div className="oa-box">
        <div className="oa-toolbar">
          <div className="oa-filters">
            <input
              type="text"
              className="oa-search"
              placeholder={t('admin.searchCat', 'Search category...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}/>
          </div>
          <div className="oa-count">
            {t('admin.total', 'Total')}: <strong>{filtered.length}</strong>
          </div>
        </div>

        <div className="oa-table-responsive">
          <table className="oa-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>{t('admin.id', 'ID')}</th>
                <th>{t('admin.titleEn', 'Title (EN)')}</th>
                <th>{t('admin.titleAz', 'Title (AZ)')}</th>
                <th style={{ width: '160px' }}>{t('admin.action', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="4" className="oa-empty">
                    {t('admin.noCat', 'No categories found.')}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="oa-id">#{item.id}</td>
                    <td className="oa-title">{item.title_en}</td>
                    <td className="oa-sub">{item.title_az || '—'}</td>
                    <td>
                      <div className="oa-row-actions">
                        <Link
                          to={`/dashboard/category/edit/${item.id}`}
                          className="oa-action-edit">
                          {t('admin.edit', 'Edit')}
                        </Link>
                        <button
                          type="button"
                          onClick={() => categoryDeleteAction(item.id)}
                          className="oa-action-delete">
                          {t('admin.delete', 'Delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="oa-footer">
          <span>{t('admin.footerCat', 'Lamora Admin • Categories')}</span>
          <span>{t('admin.count', 'Count')}: {filtered.length}</span>
        </div>
      </div>
    </section>
  );
};

export default Category;