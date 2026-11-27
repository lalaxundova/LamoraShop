import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { productUpdateAction } from '../../../tools/actions/productAction';
import ProductForm from './ProductForm';
import '../../../Scss/AdminList.scss';

const EditProduct = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const productData = useSelector((state) => state.product || []);
  const findData = productData.find((p) => String(p.id) === String(id));

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.prod.editTitle', 'Edit Product')}</h2>
          <span>{t('admin.prod.editSub', 'Update product information')}</span>
        </div>
      </div>

      {findData ? (
        <ProductForm
          editData={findData}
          formData={(fd) => productUpdateAction(findData.id, fd)} />
      ) : (
        <p className="text-center py-4">{t('admin.prod.loading', 'Loading product...')}</p>
      )}
    </section>
  );
};

export default EditProduct;