import { supabase } from '../../utils/supabase';

export const getProductAction = (product) => ({
  type: 'GET_PRODUCT',
  product,
});

export const productAddAction = async (newProduct) => {
  const { error } = await supabase.from('products').insert([newProduct]);
  if (error) {
    console.log('Add product error:', error);
    return;
  }
  window.location.assign('/dashboard/product');
};

export const productUpdateAction = async (id, update) => {
  const { error } = await supabase
    .from('products')
    .update(update)
    .eq('id', id);

  if (error) {
    console.log('Update product error:', error);
    return;
  }
  window.location.assign('/dashboard/product');
};

export const productDeleteAction = async (id) => {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    console.log('Delete product error:', error);
    return;
  }
  window.location.reload();
};