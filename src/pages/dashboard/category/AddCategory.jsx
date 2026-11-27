import { useTranslation } from 'react-i18next';
import { categoryAddAction } from '../../../tools/actions/categoryAction';
import CategoryForm from './CategoryForm';
import '../../../Scss/AdminList.scss';

const AddCategory = () => {
  const { t } = useTranslation();

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.cat.addTitle', 'New Category')}</h2>
          <span>{t('admin.cat.addSub', 'Create a new category in Supabase')}</span>
        </div>
      </div>
      <CategoryForm formData={(fd) => categoryAddAction(fd)} />
    </section>
  );
};

export default AddCategory;