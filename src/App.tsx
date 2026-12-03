import { useState } from 'react';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { AgrometKrishiView } from './components/views/AgrometKrishiView';
import { HealthAqiView } from './components/views/HealthAqiView';
import { MarineCoastalView } from './components/views/MarineCoastalView';
import { PersonaSettingsView } from './components/views/PersonaSettingsView';
import { TravelRadarView } from './components/views/TravelRadarView';
import { PERSONA_OPTIONS, STATIONS } from './data/weatherData';
import type { LanguageCode, LensFilter, NavView, PersonaId } from './types/weather';

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('executive-dashboard');
  const [activeStationId, setActiveStationId] = useState<string>('del-safdarjung');
  const [pinnedStationIds, setPinnedStationIds] = useState<string[]>([
    'del-safdarjung',
    'ggn-cyberhub',
    'del-civillines',
    'hr-karnal',
  ]);
  const [activeLens, setActiveLens] = useState<LensFilter>('all');
  const [activePersona, setActivePersona] = useState<PersonaId>('urban-executive');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [lastSyncedAt, setLastSyncedAt] = useState('17:15 IST');
  const [isSyncing, setIsSyncing] = useState(false);
  const [stationLatencyMs, setStationLatencyMs] = useState(420);

  const activeStation =
    STATIONS.find((s) => s.id === activeStationId) ?? STATIONS[0];

  const handleSelectPersona = (personaId: PersonaId) => {
    setActivePersona(personaId);
    const found = PERSONA_OPTIONS.find((p) => p.id === personaId);
    if (found) {
      setActiveLens(found.defaultLens);
    }
  };

  const handleTogglePinStation = (stationId: string) => {
    setPinnedStationIds((prev) => {
      if (prev.includes(stationId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== stationId);
      }
      return [...prev, stationId];
    });
  };

  const handleForceSync = () => {
    setIsSyncing(true);
    window.setTimeout(() => {
      const now = new Date();
      const istStr = now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      setLastSyncedAt(`${istStr} IST`);
      setStationLatencyMs(385 + Math.floor(Math.random() * 45));
      setIsSyncing(false);
    }, 650);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        language={language}
        stationLatencyMs={stationLatencyMs}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-72 flex flex-col min-h-screen">
        <TopHeader
          stations={STATIONS}
          activeStation={activeStation}
          onSelectStation={(id) => {
            setActiveStationId(id);
            if (!pinnedStationIds.includes(id)) {
              setPinnedStationIds((prev) => [...prev, id]);
            }
          }}
          activePersona={activePersona}
          onSelectPersona={handleSelectPersona}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateView={setActiveView}
        />

        <main className="w-full pt-24 px-space-md lg:px-space-lg pb-space-xl bg-background flex-1">
          {activeView === 'executive-dashboard' && (
            <ExecutiveDashboard
              activeStation={activeStation}
              pinnedStationIds={pinnedStationIds}
              onSelectStation={setActiveStationId}
              onTogglePinStation={handleTogglePinStation}
              activeLens={activeLens}
              onSelectLens={setActiveLens}
              lastSyncedAt={lastSyncedAt}
              isSyncing={isSyncing}
              onForceSync={handleForceSync}
              onNavigateView={setActiveView}
            />
          )}

          {activeView === 'health-aqi-biomet' && (
            <HealthAqiView activeStation={activeStation} />
          )}

          {activeView === 'marine-coastal-incois' && <MarineCoastalView />}

          {activeView === 'agromet-krishi-advisory' && <AgrometKrishiView />}

          {activeView === 'travel-radar-events' && (
            <TravelRadarView activeStation={activeStation} />
          )}

          {activeView === 'persona-alert-settings' && (
            <PersonaSettingsView
              activePersona={activePersona}
              onSelectPersona={handleSelectPersona}
              language={language}
              onChangeLanguage={setLanguage}
              lastSyncedAt={lastSyncedAt}
              isSyncing={isSyncing}
              onForceSync={handleForceSync}
            />
          )}
        </main>
      </div>
    </div>
  );
}
