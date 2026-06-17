import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { translate, translations } from '../i18n/translations';
import { img } from '../assets';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const { activeGroup } = useAuth();
  const [pickerLang, setPickerLangState] = useState(
    () => localStorage.getItem('rb_picker_lang') || 'he',
  );

  const lang = activeGroup?.groupLanguage === 'he' ? 'he' : activeGroup?.groupLanguage === 'en' ? 'en' : pickerLang;

  const setPickerLang = (l) => {
    setPickerLangState(l);
    localStorage.setItem('rb_picker_lang', l);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title = lang === 'he'
      ? 'טעמים מהבית — ספרי מתכונים משותפים'
      : 'Tastes from Home — Shared Recipe Books';
  }, [lang]);

  const value = useMemo(() => {
    const t = (key, vars) => translate(lang, key, vars);
    const navItems = [
      { to: '/', label: t('nav.home'), icon: img.iconHome, end: true },
      { to: '/settings', label: t('nav.settings'), icon: img.iconSettings },
      { to: '/folders/all', label: t('nav.allRecipes'), icon: img.iconAllRecipes },
      { to: '/folders/favorites', label: t('nav.favorites'), icon: img.iconFavorites },
      { to: '/folders/my', label: t('nav.myRecipes'), icon: img.iconMyRecipes },
      { to: '/folders/messages', label: t('nav.messages'), icon: img.iconMessages },
      { to: '/add-recipe', label: t('nav.addRecipe'), icon: img.iconAddRecipe },
    ];
    return { lang, t, navItems, pickerLang, setPickerLang, isRtl: lang === 'he', wizardSteps: translations[lang]?.wizard?.steps || translations.en.wizard.steps };
  }, [lang, pickerLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
