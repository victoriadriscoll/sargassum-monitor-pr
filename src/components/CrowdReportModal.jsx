import { useI18n, formatDateTime } from '../i18n.jsx';

export default function CrowdReportModal({ report, onClose }) {
  const { t, lang } = useI18n();
  if (!report) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet crowd-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={report.site_name}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button className="modal-close" onClick={onClose} aria-label={t('close')}>
          ✕
        </button>

        <header className="modal-header">
          <span className="tier2-chip">{t('unverifiedReport')}</span>
          <h2>{report.site_name}</h2>
          <div className="modal-subline">
            <span>
              {t('reportedAt')}: {formatDateTime(report.timestamp, lang)}
            </span>
          </div>
        </header>

        <div className="crowd-disclaimer">{t('crowdDisclaimer')}</div>

        <div className="presence-line">
          <strong>{t('presence')}:</strong>{' '}
          {report.sargassum_present ? t('reportedPresent') : t('reportedAbsent')}
        </div>

        <div className="photo-placeholder">
          {report.photo_thumbnail ? (
            <img src={report.photo_thumbnail} alt={t('photoPlaceholder')} />
          ) : (
            <div className="photo-empty">
              <span aria-hidden="true">📷</span>
              <span>{t('noPhoto')}</span>
            </div>
          )}
        </div>

        <footer className="provenance">
          <div className="prov-grid">
            <span>{t('location')}</span>
            <span>
              {report.lat.toFixed(4)}, {report.lon.toFixed(4)}
            </span>
          </div>
          <div className="prov-unverified">provenance: {report.provenance}</div>
        </footer>
      </div>
    </div>
  );
}
