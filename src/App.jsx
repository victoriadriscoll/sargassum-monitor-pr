import { useCallback, useMemo, useState } from 'react';
import { I18nProvider, useI18n } from './i18n.jsx';
import DemoBanner from './components/DemoBanner.jsx';
import MapView from './components/MapView.jsx';
import SiteModal from './components/SiteModal.jsx';
import Legend from './components/Legend.jsx';
import FilterBar from './components/FilterBar.jsx';
import LanguageToggle from './components/LanguageToggle.jsx';
import AboutPage from './components/AboutPage.jsx';
import missionsData from './data/missions/index.js';
import routesData from './data/routes.json';

const day = (iso) => iso.slice(0, 10);

function AppInner() {
  const { t } = useI18n();
  const [selectedMission, setSelectedMission] = useState(null);
  const [beach, setBeach] = useState(null);
  const [showAbout, setShowAbout] = useState(false);
  const [focus, setFocus] = useState(null);

  // The menu lists every flight, newest first.
  const [flight, setFlight] = useState(missionsData[0].mission_id);

  // The chosen flight, plus the latest flight of any other route on the same day.
  const missions = useMemo(() => {
    const chosen = missionsData.find((m) => m.mission_id === flight);
    const shown = [chosen];
    missionsData.forEach((m) => {
      if (
        day(m.survey_timestamp) === day(chosen.survey_timestamp) &&
        !shown.some((x) => x.route_id === m.route_id)
      )
        shown.push(m);
    });
    return shown;
  }, [flight]);
  const routesWithData = useMemo(() => new Set(missionsData.map((m) => m.route_id)), []);

  const routesWithBase = useMemo(() => new Set(routesData.map((r) => r.route_id)), []);

  const onSelectMission = useCallback((m, beachId = null) => {
    setBeach(beachId);
    setSelectedMission(m);
  }, []);
  const onFocus = useCallback((route) => setFocus({ route, n: Date.now() }), []);

  return (
    <div className="app">
      <DemoBanner />
      <header className="app-header">
        <div className="app-title">
          <h1>{t('appTitle')}</h1>
          <span className="app-subtitle">{t('appSubtitle')}</span>
        </div>
        <div className="header-actions">
          <button className="about-btn" onClick={() => setShowAbout(true)}>
            {t('about')}
          </button>
          <LanguageToggle />
        </div>
      </header>
      <FilterBar
        routesWithData={routesWithData}
        routesWithBase={routesWithBase}
        onFocus={onFocus}
        flights={missionsData}
        flight={flight}
        setFlight={setFlight}
      />
      <main className="map-wrap">
        <MapView missions={missions} onSelectMission={onSelectMission} focus={focus} />
        <Legend />
      </main>
      {selectedMission && (
        <SiteModal mission={selectedMission} beach={beach} onClose={() => setSelectedMission(null)} />
      )}
      {showAbout && <AboutPage onClose={() => setShowAbout(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppInner />
    </I18nProvider>
  );
}
