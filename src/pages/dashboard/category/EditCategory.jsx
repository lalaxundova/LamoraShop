import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { categoryUpdateAction } from '../../../tools/actions/categoryAction';
import CategoryForm from './CategoryForm';
import '../../../Scss/AdminList.scss';

const EditCategory = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const categoryData = useSelector((state) => state.category || []);
  const findData = categoryData.find((c) => String(c.id) === String(id));

  return (
    <section className="oa-wrapper">
      <div className="oa-header">
        <div>
          <h2>{t('admin.editCatTitle', 'Edit Category')}</h2>
          <span>{t('admin.editCatSub', 'Update category details')}</span>
        </div>
      </div>

      {findData ? (
        <CategoryForm
          editData={findData}
          formData={(fd) => categoryUpdateAction(findData.id, fd)}/>
      ) : (
        <p className="text-center py-4">{t('admin.loadingCat', 'Loading category...')}</p>
      )}
    </section>
  );
};

export default EditCategory;