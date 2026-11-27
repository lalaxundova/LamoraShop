import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../utils/supabase';
import '../Scss/Admin.scss';

const emptyForm = {
  title_en: '',
  title_az: '',
  category_en: '',
  category_az: '',
  price: '',
  image: '',
};

const Admin = () => {
  const { t, i18n } = useTranslation();
  const isAz = i18n.language === 'az';

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [starredIds, setStarredIds] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: false });

      if (!error && data) {
        setProducts(data);
      } else {
        const local = JSON.parse(localStorage.getItem('products') || '[]');
        setProducts(local);
        console.error('Products error:', error);
      }

      const { data: supaOrders, error: orderErr } = await supabase
        .from('orders')
        .select('*')
        .order('id', { ascending: false });

      if (!orderErr && supaOrders) {
        setOrders(supaOrders);
      } else {
        const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        setOrders(savedOrders);
        console.error('Orders error:', orderErr);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title_en.trim() || !form.price) return;

    const payload = {
      title_en: form.title_en.trim(),
      title_az: form.title_az.trim() || form.title_en.trim(),
      category_en: form.category_en.trim() || 'General',
      category_az:
        form.category_az.trim() || form.category_en.trim() || 'Ümumi',
      price: Number(form.price),
      image:
        form.image.trim() ||
        'https://via.placeholder.com/300x300?text=Lamora',
    };

    if (editId) {
      const { data, error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', editId)
        .select();

      if (error) {
        console.error('Update error:', error);
        alert(t('adminPanel.errUpdate', 'Product update failed!'));
        return;
      }

      if (data && data[0]) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editId ? data[0] : p))
        );
      }

      setEditId(null);
    } else {
      const { data, error } = await supabase
        .from('products')
        .insert([payload])
        .select();

      if (error) {
        console.error('Insert error:', error);
        alert(t('adminPanel.errAdd', 'Product could not be added!'));
        return;
      }

      if (data && data[0]) {
        setProducts((prev) => [data[0], ...prev]);
      }
    }

    setForm(emptyForm);
  };

  const handleEdit = (item) => {
    setEditId(item.id);

    setForm({
      title_en: item.title_en || '',
      title_az: item.title_az || '',
      category_en: item.category_en || '',
      category_az: item.category_az || '',
      price: item.price || '',
      image: item.image || '',
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleClone = async (item) => {
    const copyPayload = {
      title_en: `${item.title_en} (Copy)`,
      title_az: `${item.title_az || item.title_en} (Kopya)`,
      category_en: item.category_en || 'General',
      category_az: item.category_az || item.category_en || 'Ümumi',
      price: Number(item.price || 0),
      image:
        item.image ||
        'https://via.placeholder.com/300x300?text=Lamora',
    };

    const { data, error } = await supabase
      .from('products')
      .insert([copyPayload])
      .select();

    if (error) {
      console.error('Clone error:', error);
      return;
    }

    if (data && data[0]) {
      setProducts((prev) => [data[0], ...prev]);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      t(
        'adminPanel.confirmDelete',
        'Are you sure you want to delete this product?'
      )
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete error:', error);
      alert(t('adminPanel.errDelete', 'Product could not be deleted!'));
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== id));
    setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));

    if (previewItem?.id === id) {
      setPreviewItem(null);
    }
  };

  const allChecked =
    products.length > 0 &&
    products.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allChecked) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((item) => item.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const toggleStar = (id) => {
    setStarredIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
  };

  return (
    <section className="admin-page">
      <div className="admin-container">
        <div className="admin-top">
          <div>
            <h1>{t('adminPanel.title', 'Lamora Admin Panel')}</h1>
            <p>
              {t(
                'adminPanel.subtitle',
                'Manage products and customer orders'
              )}
            </p>
          </div>

          <div className="admin-tabs">
            <button
              type="button"
              className={tab === 'products' ? 'active' : ''}
              onClick={() => setTab('products')}>
              {t('adminPanel.tabProducts', 'Products')} ({products.length})
            </button>

            <button
              type="button"
              className={tab === 'orders' ? 'active' : ''}
              onClick={() => setTab('orders')}>
              {t('adminPanel.tabOrders', 'Orders')} ({orders.length})
            </button>
          </div>
        </div>

        {tab === 'products' ? (
          <>
            <form className="admin-form" onSubmit={handleSubmit}>
              <h3>
                {editId ? t('adminPanel.editFormTitle', 'Update Product') : t('adminPanel.addFormTitle', 'Add New Product')}
              </h3>

              <div className="form-grid">
                <input
                  type="text"
                  name="title_en"
                  placeholder={t(
                    'adminPanel.placeholderTitleEn',
                    'Title (EN) *'
                  )}
                  value={form.title_en}
                  onChange={handleChange}
                  required />

                <input
                  type="text"
                  name="title_az"
                  placeholder={t('adminPanel.placeholderTitleAz', 'Title (AZ)')}
                  value={form.title_az}
                  onChange={handleChange} />

                <input
                  type="text"
                  name="category_en"
                  placeholder={t(
                    'adminPanel.placeholderCategoryEn',
                    'Category (EN)'
                  )}
                  value={form.category_en}
                  onChange={handleChange} />

                <input
                  type="text"
                  name="category_az"
                  placeholder={t(
                    'adminPanel.placeholderCategoryAz',
                    'Category (AZ)'
                  )}
                  value={form.category_az}  />

                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="price"
                  placeholder={t(
                    'adminPanel.placeholderPrice',
                    'Price ($) *'
                  )}
                  value={form.price}
                  onChange={handleChange}
                  required />

                <input
                  type="text"
                  name="image"
                  placeholder={t('adminPanel.placeholderImage', 'Image URL')}
                  value={form.image}
                  onChange={handleChange} />
              </div>

              <div className="form-actions">
                <button type="submit" className="gold-btn">
                  {editId ? t('adminPanel.saveChanges', 'Save Changes'): t('adminPanel.addProductBtn', '+ Add Product')}
                </button>

                {editId && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={cancelEdit} >
                    {t('adminPanel.cancel', 'Cancel')}
                  </button>
                )}
              </div>
            </form>

            <div className="admin-card">
              <h3>{t('adminPanel.allProducts', 'All Products')}</h3>

              {loading ? (
                <p className="empty-msg">
                  {t('adminPanel.loading', 'Loading...')}
                </p>
              ) : products.length === 0 ? (
                <p className="empty-msg">
                  {t('adminPanel.noProducts', 'No products yet.')}
                </p>
              ) : (
                <div className="oa-sheet-wrap">
                  <table className="oa-sheet-table">
                    <thead>
                      <tr>
                        <th className="col-check">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={toggleSelectAll}/>
                        </th>

                        <th className="col-id">{t('adminPanel.colId', 'ID')} ↕</th>
                        <th>{t('adminPanel.colTitle', 'Title')}</th>
                        <th>{t('adminPanel.colCategory', 'Category')}</th>
                        <th>{t('adminPanel.colTags', 'Tags')}</th>
                        <th className="col-star">★</th>
                        <th>{t('adminPanel.colPrice', 'Price')}</th>
                        <th>{t('adminPanel.colCreatedAt', 'Created at')}</th>
                        <th className="col-action">
                          {t('adminPanel.colAction', 'Action')}
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {products.map((item) => {
                        const isSelected = selectedIds.includes(item.id);
                        const isStarred = starredIds.includes(item.id);

                        const displayTitle = isAz ? item.title_az || item.title_en : item.title_en || item.title_az;

                        const displayCat = isAz ? item.category_az || item.category_en : item.category_en || item.category_az;

                        return (
                          <tr
                            key={item.id}
                            className={isSelected ? 'is-selected' : ''}
                          >
                            <td className="col-check">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectRow(item.id)}
                              />
                            </td>

                            <td className="col-id">
                              {String(item.id).slice(0, 8)}
                            </td>

                            <td className="col-title">
                              <span>{displayTitle}</span>
                            </td>

                            <td>
                              <span>{displayCat || 'General'}</span>
                            </td>

                            <td>
                              <span className="tag-pill">
                                {item.category_en || 'lamora'}
                              </span>
                            </td>

                            <td className="col-star">
                              <button
                                type="button"
                                className={`star-btn ${isStarred ? 'active' : ''}`}
                                onClick={() => toggleStar(item.id)}
                                title="Star"
                              >
                                ★
                              </button>
                            </td>

                            <td className="col-price">
                              ${Number(item.price || 0).toFixed(2)}
                            </td>

                            <td>
                              {item.created_at ? String(item.created_at)
                                    .slice(0, 19)
                                    .replace('T', ' ') : '—'}
                            </td>

                            <td className="col-action">
                              <div className="icon-group">
                                <button
                                  type="button"
                                  className="icon-act"
                                  title={t('adminPanel.actionEdit', 'Edit')}
                                  onClick={() => handleEdit(item)}
                                >
                                  ✎
                                </button>

                                <button
                                  type="button"
                                  className="icon-act"
                                  title={t(
                                    'adminPanel.actionDelete',
                                    'Delete'
                                  )}
                                  onClick={() => handleDelete(item.id)}
                                >
                                  🗑
                                </button>

                                <button
                                  type="button"
                                  className="icon-act"
                                  title={t('adminPanel.actionClone', 'Clone')}
                                  onClick={() => handleClone(item)}
                                >
                                  🧪
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {previewItem && (
                <div className="oa-preview-strip">
                  <img
                    src={previewItem.image}
                    alt={previewItem.title_en}
                    className="oa-preview-img"
                  />

                  <div className="oa-preview-info">
                    <strong>
                      {isAz ? previewItem.title_az || previewItem.title_en : previewItem.title_en}
                    </strong>

                    <span>
                      {isAz ? previewItem.title_en : previewItem.title_az}
                      {' — $'}
                      {Number(previewItem.price || 0).toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setPreviewItem(null)}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="admin-card">
            <h3>
              {t('adminPanel.customerOrders', 'Customer Orders')}
            </h3>

            {orders.length === 0 ? (
              <p className="empty-msg">
                {t('adminPanel.noOrders', 'No orders placed yet.')}
              </p>
            ) : (
              <div className="oa-sheet-wrap">
                <table className="oa-sheet-table">
                  <thead>
                    <tr>
                      <th className="col-check">
                        <input type="checkbox" disabled />
                      </th>

                      <th className="col-id">{t('adminPanel.colId', 'ID')}</th>
                      <th>{t('adminPanel.colCustomer', 'Customer')}</th>
                      <th>{t('adminPanel.colEmail', 'Email')}</th>
                      <th>{t('adminPanel.colPayment', 'Payment')}</th>
                      <th>{t('adminPanel.colTotal', 'Total')}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="col-check">
                          <input type="checkbox" disabled />
                        </td>

                        <td className="col-id">#{ord.id}</td>

                        <td className="col-title">
                          <span>
                            {ord.customer_name ||
                              ord.customer ||
                              ord.name ||
                              '—'}
                          </span>
                        </td>

                        <td>{ord.email || '—'}</td>

                        <td>
                          <span className="tag-pill">
                            {ord.payment_method ||
                              ord.paymentMethod ||
                              ord.method ||
                              '—'}
                          </span>
                        </td>

                        <td className="col-price">
                          ${Number(ord.total || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Admin;