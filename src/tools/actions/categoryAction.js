import { supabase } from '../../utils/supabase';

export const getCategoryAction = (category) => ({
  type: 'GET_CATEGORY',
  category,
});

export const categoryAddAction = async (newCategory) => {
  const { error } = await supabase.from('categories').insert([newCategory]);
  if (error) {
    console.log('Add category error:', error);
    return;
  }
  window.location.assign('/dashboard/category');
};

export const categoryUpdateAction = async (id, update) => {
  const { error } = await supabase
    .from('categories')
    .update(update)
    .eq('id', id);

  if (error) {
    console.log('Update category error:', error);
    return;
  }
  window.location.assign('/dashboard/category');
};

export const categoryDeleteAction = async (id) => {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) {
    console.log('Delete category error:', error);
    return;
  }
  window.location.reload();
};