import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../../../Scss/AdminList.scss';

const CategoryForm = ({ formData, editData }) => {
  const { t } = useTranslation();
  const [titleEn, setTitleEn] = useState(editData ? editData.title_en : '');
  const [titleAz, setTitleAz] = useState(editData ? editData.title_az : '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!titleEn.trim()) return;

    formData({
      title_en: titleEn.trim(),
      title_az: titleAz.trim() || titleEn.trim(),
    });
  };

  return (
    <div className="oa-box" style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-semibold">
            {t('admin.catNameEn', 'Category Name (EN) *')}
          </label>
          <input
            type="text"
            className="form-control"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required/>
        </div>

        <div className="mb-4">
          <label className="form-label fw-semibold">
            {t('admin.catNameAz', 'Kateqoriya Adı (AZ)')}
          </label>
          <input
            type="text"
            className="form-control"
            value={titleAz}
            onChange={(e) => setTitleAz(e.target.value)}/>
        </div>

        <div className="d-flex gap-2">
          <button type="submit" className="oa-btn oa-btn-gold">
            {editData ? t('admin.saveChanges', 'Save Changes'): t('admin.addCatBtn', '+ Add Category')}
          </button>
          <Link to="/dashboard/category" className="oa-btn oa-btn-outline">
            {t('admin.cancel', 'Cancel')}
          </Link>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;