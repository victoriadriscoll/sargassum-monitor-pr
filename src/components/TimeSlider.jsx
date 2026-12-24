import { useState } from 'react';
import { useI18n, formatDate } from '../i18n.jsx';
import { SEVERITY_COLORS, CLASS_KEYS, CLASS_COLORS } from '../constants.js';

export default function TimeSlider({ history }) {
  const { t, lang } = useI18n();
  const missions = history.missions;
  const [idx, setIdx] = useState(missions.length - 1);
  const m = missions[idx];
  const total = CLASS_KEYS.reduce((s, k) => s + (m.coverage_m2[k] || 0), 0);

  return (
    <section className="time-slider">
      <h3>{t('historyTitle')}</h3>
      <input
        type="range"
        min={0}
        max={missions.length - 1}
        step={1}
        value={idx}
        onChange={(e) => setIdx(Number(e.target.value))}
        aria-label={t('historyHint')}
      />
      <div className="slider-readout">
        <span className="slider-date">{formatDate(m.survey_timestamp, lang)}</span>
        <span className="severity-chip" style={{ background: SEVERITY_COLORS[m.severity || 'none'] }}>
          {t(m.severity || 'notRated')}
        </span>
        <span className="slider-total">
          {t('total')}: {total.toLocaleString(lang === 'es' ? 'es-PR' : 'en-US')} m²
        </span>
      </div>
      <div className="slider-bars">
        {CLASS_KEYS.map((k) => {
          const maxTotal = Math.max(
            ...missions.map((mm) => CLASS_KEYS.reduce((s, kk) => s + (mm.coverage_m2[kk] || 0), 0))
          );
          const w = maxTotal ? ((m.coverage_m2[k] || 0) / maxTotal) * 100 : 0;
          return (
            <div key={k} className="slider-bar-row">
              <span className="slider-bar-label">{t(k)}</span>
              <div className="slider-bar-track">
                <div
                  className="slider-bar-fill"
                  style={{ width: `${w}%`, background: CLASS_COLORS[k] }}
                />
              </div>
              <span className="slider-bar-value">{(m.coverage_m2[k] || 0).toLocaleString()} m²</span>
            </div>
          );
        })}
      </div>
      <p className="slider-hint">{t('historyHint')}</p>
    </section>
  );
}
