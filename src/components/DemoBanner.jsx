import { useI18n } from '../i18n.jsx';

// Research-integrity banner: must stay visible on every view.
export default function DemoBanner() {
  const { t } = useI18n();
  return (
    <div className="demo-banner" role="alert">
      {t('banner')}
    </div>
  );
}
