import { useI18n } from '../i18n.jsx';
import { STALE_THRESHOLD_HOURS } from '../constants.js';

export function getFreshness(iso) {
  const hours = Math.max(0, (Date.now() - new Date(iso).getTime()) / 36e5);
  return { hours, stale: hours > STALE_THRESHOLD_HOURS };
}

export default function FreshnessBadge({ timestamp }) {
  const { t } = useI18n();
  const { hours, stale } = getFreshness(timestamp);
  const days = Math.round(hours / 24);

  let label;
  if (stale) {
    label = t('staleLabel', { n: days });
  } else if (hours < 48) {
    label = t('surveyedHoursAgo', { n: Math.max(1, Math.round(hours)) });
  } else {
    label = t('surveyedDaysAgo', { n: days });
  }

  return (
    <span className={`freshness-badge ${stale ? 'stale' : 'fresh'}`}>{label}</span>
  );
}
