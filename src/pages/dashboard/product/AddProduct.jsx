import { useTranslation } from 'react-i18next';
import { productAddAction } from '../../../tools/actions/productAction';
import ProductForm from './ProductForm';
import '../../../Scss/AdminList.scss';

const AddProduct = () => {
  const { t } = useTranslation();

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.prod.addTitle', 'New Product')}</h2>
          <span>{t('admin.prod.addSub', 'Add a new product to Lamora store')}</span>
        </div>
      </div>
      <ProductForm formData={(fd) => productAddAction(fd)} />
    </section>
  );
};

export default AddProduct;