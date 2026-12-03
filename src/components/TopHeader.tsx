import { useEffect, useRef, useState } from 'react';
import { PERSONA_OPTIONS } from '../data/weatherData';
import type { LanguageCode, NavView, PersonaId, StationTelemetry } from '../types/weather';

interface TopHeaderProps {
  stations: StationTelemetry[];
  activeStation: StationTelemetry;
  onSelectStation: (stationId: string) => void;
  activePersona: PersonaId;
  onSelectPersona: (persona: PersonaId) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenMobileMenu: () => void;
  onNavigateView: (view: NavView) => void;
}

export function TopHeader({
  stations,
  activeStation,
  onSelectStation,
  activePersona,
  onSelectPersona,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  onNavigateView,
}: TopHeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
        setShowLocationMenu(false);
        setShowPersonaMenu(false);
        setShowNotifications(false);
        setShowProfilePopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentPersona =
    PERSONA_OPTIONS.find((p) => p.id === activePersona) ?? PERSONA_OPTIONS[0];

  const matchingStations = searchQuery.trim()
    ? stations.filter((s) => {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.awsCode.toLowerCase().includes(q) ||
          s.regionTag.toLowerCase().includes(q) ||
          s.agrometBrief.zone.toLowerCase().includes(q)
        );
      })
    : stations;

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 lg:left-72 right-0 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex flex-col justify-between"
    >
      <div className="h-12 w-full px-space-md lg:px-space-lg flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm lg:gap-space-md flex-1 max-w-xl min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-container-high shrink-0"
            aria-label="Open navigation menu"
          >
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>

          <div className="relative w-full min-w-0">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px] pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSearchResults(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              placeholder={
                language === 'hi'
                  ? 'ज़िला, पिन कोड, कृषि क्षेत्र, तटीय बेसिन खोजें...'
                  : 'Search district, pin code, agro zone, coastal basin...'
              }
              className="w-full pl-9 pr-4 py-1.5 bg-surface-container-low rounded-lg font-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary/20"
            />

            {showSearchResults && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/40 py-1.5 z-50 max-h-72 overflow-y-auto">
                <div className="px-3 py-1 font-label-sm text-outline uppercase">
                  IMD AWS &amp; Regional Stations ({matchingStations.length})
                </div>
                {matchingStations.length === 0 ? (
                  <div className="px-3 py-3 font-body-sm text-on-surface-variant">
                    No matching stations or agro zones for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  matchingStations.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onSelectStation(st.id);
                        setSearchQuery('');
                        setShowSearchResults(false);
                      }}
                      className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-surface-container-low transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-body-md font-semibold text-primary truncate">
                          {st.name}
                        </div>
                        <div className="font-label-sm text-on-surface-variant truncate">
                          {st.awsCode} • {st.regionTag} • AQI {st.aqi.value}
                        </div>
                      </div>
                      <span className="font-data-metric text-primary ml-3 shrink-0">
                        {st.temp}°C
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="relative shrink-0 hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setShowLocationMenu((prev) => !prev);
                setShowPersonaMenu(false);
                setShowNotifications(false);
                setShowProfilePopover(false);
              }}
              className="flex items-center gap-space-xs px-space-md py-1.5 rounded-lg bg-surface-container text-on-surface font-body-sm hover:bg-surface-container-high transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">
                location_on
              </span>
              <span>{activeStation.name}</span>
              <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>

            {showLocationMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/40 py-1.5 z-50">
                <div className="px-3 py-1 font-label-sm text-outline uppercase">
                  Switch Observation Station
                </div>
                {stations.map((st) => {
                  const selected = st.id === activeStation.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onSelectStation(st.id);
                        setShowLocationMenu(false);
                      }}
                      className={`w-full px-3 py-2 text-left flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-surface-container text-primary font-semibold'
                          : 'hover:bg-surface-container-low text-on-surface'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-body-sm font-semibold truncate">{st.name}</div>
                        <div className="font-label-sm text-outline truncate">
                          {st.regionTag} • {st.pinnedSubtitle}
                        </div>
                      </div>
                      <span className="font-label-md text-primary tabular-nums ml-2">
                        {st.temp}°C
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-space-sm lg:gap-space-md shrink-0">
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => {
                setShowPersonaMenu((prev) => !prev);
                setShowLocationMenu(false);
                setShowNotifications(false);
                setShowProfilePopover(false);
              }}
              className="flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm hover:bg-secondary-fixed transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">badge</span>
              <span>{currentPersona.label}</span>
            </button>

            {showPersonaMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-72 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/40 py-1.5 z-50">
                <div className="px-3 py-1 font-label-sm text-outline uppercase">
                  Select Intelligence Persona
                </div>
                {PERSONA_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPersona(p.id);
                      setShowPersonaMenu(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex flex-col gap-0.5 transition-colors cursor-pointer ${
                      p.id === activePersona
                        ? 'bg-surface-container text-primary'
                        : 'hover:bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <span className="font-body-sm font-semibold">{p.shortLabel}</span>
                    <span className="font-label-sm text-on-surface-variant leading-tight">
                      {p.roleDescription}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="flex items-center rounded-lg bg-surface-container-low p-0.5"
            role="group"
            aria-label="Language selection"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-2 py-0.5 rounded font-label-sm transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-primary text-on-primary font-bold'
                  : 'text-on-surface-variant hover:text-on-surface font-medium'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('hi')}
              className={`px-2 py-0.5 rounded font-label-sm transition-colors cursor-pointer ${
                language === 'hi'
                  ? 'bg-primary text-on-primary font-bold'
                  : 'text-on-surface-variant hover:text-on-surface font-medium'
              }`}
            >
              hi
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowLocationMenu(false);
                setShowPersonaMenu(false);
                setShowProfilePopover(false);
              }}
              className="relative p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
              aria-label="Open active IMD alerts"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-error" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-1.5 w-80 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/40 p-space-md z-50 flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-headline-sm text-primary">Active IMD Alerts</span>
                  <span className="font-label-sm text-error font-semibold">3 Active</span>
                </div>
                <div className="p-space-sm rounded-lg bg-error-container/60 text-on-error-container">
                  <div className="font-label-sm font-bold uppercase">Nowcast Squall</div>
                  <div className="font-body-sm mt-0.5">{activeStation.nowcastBanner}</div>
                </div>
                <div className="p-space-sm rounded-lg bg-tertiary-fixed/70 text-on-tertiary-fixed">
                  <div className="font-label-sm font-bold uppercase">Damini Lightning</div>
                  <div className="font-body-sm mt-0.5">{activeStation.daminiStrikesText}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigateView('persona-alert-settings');
                  }}
                  className="text-left font-label-md text-primary hover:underline cursor-pointer"
                >
                  Configure threshold alerts →
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfilePopover((prev) => !prev);
                setShowNotifications(false);
                setShowLocationMenu(false);
                setShowPersonaMenu(false);
              }}
              className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:bg-primary-container transition-colors cursor-pointer"
              aria-label="Operator profile"
            >
              <span className="material-symbols-outlined text-on-primary text-[18px]">
                person
              </span>
            </button>

            {showProfilePopover && (
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/40 p-space-md z-50 flex flex-col gap-space-xs">
                <div className="font-body-md font-bold text-primary">
                  MoES Executive Desk
                </div>
                <div className="font-body-sm text-on-surface-variant">
                  {currentPersona.shortLabel} • {activeStation.shortName}
                </div>
                <div className="pt-2 border-t border-outline-variant/30 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfilePopover(false);
                      onNavigateView('persona-alert-settings');
                    }}
                    className="w-full py-1.5 px-3 rounded-lg bg-surface-container text-primary font-label-md hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    Manage Persona &amp; Sync
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="h-8 bg-error-container w-full px-space-md lg:px-space-lg flex items-center justify-between overflow-hidden gap-space-md">
        <div className="flex items-center gap-space-sm overflow-hidden min-w-0">
          <span className="px-1.5 py-0.5 rounded bg-error text-on-error font-label-sm uppercase font-bold tracking-wider shrink-0 whitespace-nowrap">
            {language === 'hi' ? 'नाउकास्ट अलर्ट' : 'NOWCAST ALERT'}
          </span>
          <span className="font-body-sm text-on-error-container truncate font-medium">
            {activeStation.nowcastBanner}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onNavigateView('travel-radar-events')}
          className="flex items-center gap-space-xs font-label-sm text-on-error-container whitespace-nowrap font-semibold hover:underline shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">sensors</span>
          <span>{activeStation.radarHeaderTag}</span>
        </button>
      </div>
    </header>
  );
}
