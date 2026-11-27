import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../../../Scss/AdminList.scss';

const ProductForm = ({ formData, editData }) => {
  const { t } = useTranslation();
  const categoryData = useSelector((state) => state.category || []);

  const [image, setImage] = useState(editData ? editData.image : '');
  const [titleEn, setTitleEn] = useState(editData ? editData.title_en : '');
  const [titleAz, setTitleAz] = useState(editData ? editData.title_az : '');
  const [price, setPrice] = useState(editData ? editData.price : '');
  const [descriptionEn, setDescriptionEn] = useState(editData ? editData.description_en : '');
  const [descriptionAz, setDescriptionAz] = useState(editData ? editData.description_az : '');
  const [categoryEn, setCategoryEn] = useState(editData ? editData.category_en : '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedCat = categoryData.find((c) => c.title_en === categoryEn);

    formData({
      image,
      title_en: titleEn.trim(),
      title_az: titleAz.trim() || titleEn.trim(),
      price: Number(price),
      description_en: descriptionEn,
      description_az: descriptionAz || descriptionEn,
      category_en: categoryEn,
      category_az: selectedCat?.title_az || categoryEn,
    });
  };

  return (
    <div className="oa-box" style={{ maxWidth: '720px', margin: '0 auto', padding: '24px' }}>
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.titleEn', 'Title (EN) *')}
            </label>
            <input
              type="text"
              className="form-control"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              required/>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.titleAz', 'Adı (AZ)')}
            </label>
            <input
              type="text"
              className="form-control"
              value={titleAz}
              onChange={(e) => setTitleAz(e.target.value)} />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.price', 'Price ($) *')}
            </label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required/>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.category', 'Category')}
            </label>
            <select
              className="form-select"
              value={categoryEn}
              onChange={(e) => setCategoryEn(e.target.value)} >
              <option value="">{t('admin.form.selectCategory', 'Select category')}</option>
              {categoryData.map((item) => (
                <option key={item.id} value={item.title_en}>
                  {item.title_en} {item.title_az ? `/ ${item.title_az}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold">
              {t('admin.form.imageUrl', 'Image URL')}
            </label>
            <input
              type="text"
              className="form-control"
              value={image}
              onChange={(e) => setImage(e.target.value)}/>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.descEn', 'Description (EN)')}
            </label>
            <textarea
              rows="2"
              className="form-control"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)} />
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">
              {t('admin.form.descAz', 'Təsvir (AZ)')}
            </label>
            <textarea
              rows="2"
              className="form-control"
              value={descriptionAz}
              onChange={(e) => setDescriptionAz(e.target.value)}/>
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="oa-btn oa-btn-gold">
            {editData ? t('admin.form.saveChanges', 'Save Changes') : t('admin.form.addProduct', '+ New Product')}
          </button>
          <Link to="/dashboard/product" className="oa-btn oa-btn-outline">
            {t('admin.form.cancel', 'Cancel')}
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;