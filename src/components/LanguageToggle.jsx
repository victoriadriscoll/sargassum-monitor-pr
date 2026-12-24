import { useI18n } from '../i18n.jsx';

export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <button
      className="lang-toggle"
      onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
      aria-label={t('langToggleLabel')}
      title={t('langToggleLabel')}
    >
      {t('langToggle')}
    </button>
  );
}
