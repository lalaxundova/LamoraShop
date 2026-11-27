import i18n from './i18n';
import { supabase } from './utils/supabase';

export const loadTranslations = async () => {
  try {
    const { data, error } = await supabase
      .from('translations')
      .select('key, en, az');

    if (error) {
      console.error('Translations yüklənmə xətası:', error.message);
      return;
    }

    if (!data || data.length === 0) return;

    const enResources = {};
    const azResources = {};

    data.forEach((row) => {
      if (!row.key) return;
      if (row.en) enResources[row.key] = row.en;
      if (row.az) azResources[row.key] = row.az;
    });

    if (Object.keys(enResources).length > 0) {
      i18n.addResourceBundle('en', 'translation', enResources, true, true);
    }
    if (Object.keys(azResources).length > 0) {
      i18n.addResourceBundle('az', 'translation', azResources, true, true);
    }
  } catch (err) {
    console.error('Supabase tərcümə xətası:', err);
  }
};