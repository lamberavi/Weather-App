import { useState } from 'react';
import { PERSONA_OPTIONS } from '../../data/weatherData';
import type { LanguageCode, PersonaId } from '../../types/weather';

interface PersonaSettingsViewProps {
  activePersona: PersonaId;
  onSelectPersona: (persona: PersonaId) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  lastSyncedAt: string;
  isSyncing: boolean;
  onForceSync: () => void;
}

export function PersonaSettingsView({
  activePersona,
  onSelectPersona,
  language,
  onChangeLanguage,
  lastSyncedAt,
  isSyncing,
  onForceSync,
}: PersonaSettingsViewProps) {
  const [aqiThreshold, setAqiThreshold] = useState(150);
  const [gustThreshold, setGustThreshold] = useState(40);
  const [wbgtThreshold, setWbgtThreshold] = useState(28);
  const [satelliteFallback, setSatelliteFallback] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="flex flex-col gap-space-lg w-full">
      <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
            Personalization &amp; Alert Routing
          </span>
          <h1 className="font-headline-md text-primary font-bold mt-0.5">
            Persona Profiles, Thresholds &amp; Offline Sync
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Configure operational persona lenses, custom alert trigger thresholds, language preference, and offline SQLite / HAM fallback sync.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          {savedNotice && (
            <span className="font-label-md text-secondary font-semibold">
              Thresholds saved
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="px-space-lg py-2 rounded-lg bg-primary text-on-primary font-label-md hover:bg-primary-container transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <span className="font-headline-sm text-primary">Active Intelligence Persona</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
            {PERSONA_OPTIONS.map((persona) => {
              const isSelected = persona.id === activePersona;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSelectPersona(persona.id)}
                  className={`text-left p-space-md rounded-xl flex flex-col gap-space-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-headline-sm font-bold">
                      {persona.shortLabel}
                    </span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-[18px]">
                        check_circle
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-body-sm ${
                      isSelected ? 'text-primary-fixed' : 'text-on-surface-variant'
                    }`}
                  >
                    {persona.roleDescription}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {persona.priorityAlerts.map((tag) => (
                      <span
                        key={tag}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          isSelected
                            ? 'bg-primary-container text-on-primary'
                            : 'bg-surface-container text-secondary'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 flex flex-col gap-space-lg">
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <span className="font-headline-sm text-primary">
              Custom Alert Thresholds
            </span>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between font-body-sm">
                <span className="text-on-surface-variant">CPCB AQI Alert Trigger</span>
                <span className="font-bold text-primary tabular-nums">
                  &ge; {aqiThreshold} AQI
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={350}
                step={10}
                value={aqiThreshold}
                onChange={(e) => setAqiThreshold(Number(e.target.value))}
                className="accent-primary cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between font-body-sm">
                <span className="text-on-surface-variant">Squall Wind Gust Trigger</span>
                <span className="font-bold text-primary tabular-nums">
                  &ge; {gustThreshold} km/h
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={80}
                step={5}
                value={gustThreshold}
                onChange={(e) => setGustThreshold(Number(e.target.value))}
                className="accent-primary cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between font-body-sm">
                <span className="text-on-surface-variant">WBGT Heat Stress Trigger</span>
                <span className="font-bold text-primary tabular-nums">
                  &ge; {wbgtThreshold}°C
                </span>
              </div>
              <input
                type="range"
                min={24}
                max={34}
                step={0.5}
                value={wbgtThreshold}
                onChange={(e) => setWbgtThreshold(Number(e.target.value))}
                className="accent-primary cursor-pointer"
              />
            </label>

            <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between">
              <span className="font-body-sm text-on-surface">Interface Language</span>
              <div className="flex items-center rounded-lg bg-surface-container-low p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`px-3 py-1 rounded font-label-sm cursor-pointer ${
                    language === 'en' ? 'bg-primary text-on-primary' : 'text-on-surface'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('hi')}
                  className={`px-3 py-1 rounded font-label-sm cursor-pointer ${
                    language === 'hi' ? 'bg-primary text-on-primary' : 'text-on-surface'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
            <span className="font-headline-sm text-primary">
              Offline Vector Cache &amp; Satellite Link
            </span>
            <label className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low cursor-pointer">
              <span className="font-body-sm text-on-surface">
                Enable HAM / DMR Low-Bandwidth Fallback
              </span>
              <input
                type="checkbox"
                checked={satelliteFallback}
                onChange={(e) => setSatelliteFallback(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
            </label>
            <div className="flex items-center justify-between font-body-sm text-on-surface-variant">
              <span>Last Telemetry Sync:</span>
              <span className="font-semibold text-primary tabular-nums">
                {lastSyncedAt}
              </span>
            </div>
            <button
              type="button"
              onClick={onForceSync}
              disabled={isSyncing}
              className="mt-1 px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSyncing ? 'Refreshing Telemetry Cache...' : 'Force Manual Refresh'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
