import { useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { CLASS_KEYS, CLASS_COLORS, LEVEL_COLORS } from '../constants.js';

export default function Legend() {
  const { t } = useI18n();
  const [open, setOpen] = useState(window.innerWidth > 700);
  return (
    <div className="legend">
      <button className="legend-toggle" onClick={() => setOpen((o) => !o)}>
        {t('legend')} {open ? '▾' : '▴'}
      </button>
      {open && (
        <div className="legend-body">
          <div className="legend-section">{t('levelTitle')}</div>
          {['green', 'yellow', 'red'].map((k) => (
            <div key={k} className="legend-row">
              <span className="legend-dot tier1" style={{ background: LEVEL_COLORS[k] }} />
              {t(`legend_${k}`)}
            </div>
          ))}
          <div className="legend-section">{t('classesTitle')}</div>
          {CLASS_KEYS.map((k) => (
            <div key={k} className="legend-row">
              <span className="legend-dot tier1" style={{ background: CLASS_COLORS[k] }} />
              {t(k)}
            </div>
          ))}
          <div className="legend-section">{t('sourceTitle')}</div>
          <div className="legend-row">
            <span className="legend-line" />
            {t('routeOutline')}
          </div>
          <div className="legend-row legend-note">{t('legendNote')}</div>
          <div className="legend-row legend-note">{t('baseNote')}</div>
        </div>
      )}
    </div>
  );
}
