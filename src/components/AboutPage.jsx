import { useI18n } from '../i18n.jsx';

export default function AboutPage({ onClose }) {
  const { t } = useI18n();
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet about-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={t('aboutTitle')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-handle" aria-hidden="true" />
        <button className="modal-close" onClick={onClose} aria-label={t('close')}>
          ✕
        </button>
        <h2>{t('aboutTitle')}</h2>
        <p>{t('aboutP1')}</p>
        <p>{t('aboutP2')}</p>
        <p>
          {t('modelLine1')} {t('modelLine2')}
        </p>
        <p>{t('aboutP3')}</p>
        <p className="about-mock-note">{t('aboutP4')}</p>
        <div className="about-arch">
          <span>🛸 DJI Air 3S</span>
          <span aria-hidden="true">→</span>
          <span>⚡ Jetson Orin Nano (U-Net FP16, offline)</span>
          <span aria-hidden="true">→</span>
          <span>📦 Mission package</span>
          <span aria-hidden="true">→</span>
          <span>🗺️ Public map (per-mission sync)</span>
        </div>
      </div>
    </div>
  );
}
