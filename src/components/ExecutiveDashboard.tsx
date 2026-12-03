import { useState } from 'react';
import { STATIONS } from '../data/weatherData';
import type { AlertSeverity, LensFilter, NavView, StationTelemetry } from '../types/weather';
import { downloadSynopticBulletin } from '../utils/downloadBulletin';
import { DopplerRadarBox } from './DopplerRadarBox';

interface ExecutiveDashboardProps {
  activeStation: StationTelemetry;
  pinnedStationIds: string[];
  onSelectStation: (stationId: string) => void;
  onTogglePinStation: (stationId: string) => void;
  activeLens: LensFilter;
  onSelectLens: (lens: LensFilter) => void;
  lastSyncedAt: string;
  isSyncing: boolean;
  onForceSync: () => void;
  onNavigateView: (view: NavView) => void;
}

const SEVERITY_DOT_CLASS: Record<AlertSeverity, string> = {
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  orange: 'bg-orange-500',
  red: 'bg-error',
};

const LENS_BUTTONS: { id: LensFilter; label: string }[] = [
  { id: 'all', label: 'All Lenses' },
  { id: 'health', label: 'Health & AQI' },
  { id: 'commute', label: 'Commute' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'agromet', label: 'Agromet' },
];

export function ExecutiveDashboard({
  activeStation,
  pinnedStationIds,
  onSelectStation,
  onTogglePinStation,
  activeLens,
  onSelectLens,
  lastSyncedAt,
  isSyncing,
  onForceSync,
  onNavigateView,
}: ExecutiveDashboardProps) {
  const [bulletinOpen, setBulletinOpen] = useState(false);
  const [selectedHourIdx, setSelectedHourIdx] = useState(2);
  const [showAddStationModal, setShowAddStationModal] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const pinnedStations = STATIONS.filter((st) => pinnedStationIds.includes(st.id));
  const selectedHour = activeStation.hourly[selectedHourIdx] ?? activeStation.hourly[0];

  const handleDownload = (kind: 'form14b' | 'imd7day') => {
    downloadSynopticBulletin(activeStation, kind);
    setDownloadFeedback(
      kind === 'form14b' ? 'Form 14-B bulletin downloaded' : '7-Day IMD outlook downloaded'
    );
    window.setTimeout(() => setDownloadFeedback(null), 2600);
  };

  const showHealthCard = activeLens === 'all' || activeLens === 'health';
  const showFitnessCard = activeLens === 'all' || activeLens === 'fitness';
  const showCommuteCard = activeLens === 'all' || activeLens === 'commute';
  const showAgrometCard = activeLens === 'agromet';

  // Stroke dasharray calculation for 0..300 AQI scale on 14r circle (circumference ~ 88)
  const aqiRatio = Math.min(1, Math.max(0.12, activeStation.aqi.value / 250));
  const aqiDash = Math.round(aqiRatio * 88);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* TOP NOWCAST SYNOPTIC HERO BANNER */}
      <section className="w-full bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-md">
            <div className="flex items-center gap-space-xs px-2.5 py-1 rounded bg-tertiary-fixed text-on-tertiary-fixed font-label-md uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
              <span>{activeStation.watchLevelLabel}</span>
            </div>
            <div className="font-body-md text-on-surface flex flex-wrap items-center gap-space-xs">
              <span className="font-headline-sm text-primary font-bold">
                {activeStation.corridorTitle}
              </span>
              <span className="text-outline">|</span>
              <span className="text-secondary font-medium tabular-nums">
                {activeStation.validUntil}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-md">
            <div className="hidden xl:flex items-center gap-space-xs font-label-sm text-secondary bg-surface-container-low px-space-md py-1 rounded-lg tabular-nums">
              <span className="material-symbols-outlined text-[16px] text-tertiary">bolt</span>
              <span>{activeStation.daminiStrikesText}</span>
            </div>
            <button
              type="button"
              onClick={() => setBulletinOpen((open) => !open)}
              className="flex items-center gap-space-xs px-space-md py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Synoptic Bulletin Details</span>
              <span
                className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${
                  bulletinOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>
          </div>
        </div>

        {bulletinOpen && (
          <div className="pt-space-xs text-body-sm text-on-surface-variant bg-surface-container-low rounded-lg p-space-md">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-space-md">
              <div className="flex flex-col">
                <span className="font-label-sm uppercase text-outline">Phenomenon</span>
                <span className="font-headline-sm text-primary">
                  {activeStation.bulletin.phenomenon}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm uppercase text-outline">
                  Peak Gust Forecast
                </span>
                <span className="font-headline-sm text-on-surface font-semibold tabular-nums">
                  {activeStation.bulletin.peakGust}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm uppercase text-outline">
                  DWR Echo Cloud Top
                </span>
                <span className="font-headline-sm text-on-surface font-semibold tabular-nums">
                  {activeStation.bulletin.cloudTop}
                </span>
              </div>
              <div className="flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => handleDownload('form14b')}
                  className="inline-flex items-center gap-space-xs text-primary font-label-md hover:underline text-left cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    file_download
                  </span>
                  <span>{activeStation.bulletin.formTitle}</span>
                </button>
                {downloadFeedback && (
                  <span className="font-label-sm text-secondary mt-1">
                    {downloadFeedback}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3-COLUMN EXECUTIVE DATA GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg w-full">
        {/* LEFT COLUMN: TELEMETRY & DOPPLER RADAR (4 COLS) */}
        <section className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
          {/* Surface AWS Observation Card */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-container shrink-0" />
                  <span className="font-label-sm uppercase text-secondary tracking-wider font-semibold">
                    {activeStation.awsCode}
                  </span>
                </div>
                <span className="font-headline-md text-primary font-bold truncate">
                  {activeStation.name}
                </span>
                <span className="font-body-sm text-outline tabular-nums">
                  {activeStation.coordinates}
                </span>
              </div>
              <span className="material-symbols-outlined text-[36px] text-surface-tint shrink-0">
                {activeStation.icon}
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-space-xs">
              <div className="flex items-baseline gap-space-xs">
                <span className="font-display-weather text-primary">
                  {activeStation.temp}
                </span>
                <span className="font-headline-lg text-secondary">°C</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-label-md text-on-surface-variant font-medium">
                  Feels Like
                </span>
                <span className="font-data-metric text-on-surface">
                  {activeStation.feelsLike}°C
                </span>
                <span className="font-label-sm text-error font-medium flex items-center gap-space-xs tabular-nums">
                  <span className="material-symbols-outlined text-[12px]">
                    arrow_upward
                  </span>
                  {activeStation.tempAnomaly}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-sm mt-space-xs">
              <div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col">
                <span className="font-label-sm uppercase text-outline">Barometric QNH</span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="font-data-metric text-on-surface">
                    {activeStation.pressureQnh}
                  </span>
                  <span className="font-label-sm text-secondary">hPa</span>
                </div>
                <span className="font-label-sm text-secondary tabular-nums">
                  {activeStation.pressureTrend}
                </span>
              </div>

              <div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col">
                <span className="font-label-sm uppercase text-outline">
                  Relative Humidity
                </span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="font-data-metric text-on-surface">
                    {activeStation.humidity}%
                  </span>
                  <span className="font-label-sm text-secondary tabular-nums">
                    Td {activeStation.dewPoint.toFixed(1)}°C
                  </span>
                </div>
                <span className="font-label-sm text-secondary">
                  {activeStation.humidityNote}
                </span>
              </div>

              <div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col">
                <span className="font-label-sm uppercase text-outline">Wind Vector</span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="font-data-metric text-on-surface">
                    {activeStation.windSpeed} km/h
                  </span>
                  <span className="font-label-sm text-primary font-semibold tabular-nums">
                    {activeStation.windDir}
                  </span>
                </div>
                <span className="font-label-sm text-tertiary font-semibold tabular-nums">
                  Gusting {activeStation.windGust} km/h
                </span>
              </div>

              <div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col">
                <span className="font-label-sm uppercase text-outline">
                  Visibility (MOR)
                </span>
                <div className="flex items-baseline justify-between mt-0.5">
                  <span className="font-data-metric text-on-surface">
                    {activeStation.visibilityMeters}
                  </span>
                  <span className="font-label-sm text-secondary">meters</span>
                </div>
                <span className="font-label-sm text-secondary">
                  {activeStation.visibilityNote}
                </span>
              </div>
            </div>
          </div>

          {/* Doppler Radar Module */}
          <DopplerRadarBox station={activeStation} />

          {/* 24-Hour Meteogram Forecast */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <span className="font-headline-sm text-primary">24h Meteogram Outlook</span>
              <span className="font-label-sm text-secondary">Hourly IMD WRF 3km</span>
            </div>
            <div className="flex items-center gap-space-sm overflow-x-auto pb-space-xs scrollbar-none">
              {activeStation.hourly.map((hour, idx) => {
                const isSelected = idx === selectedHourIdx;
                return (
                  <button
                    key={hour.time}
                    type="button"
                    onClick={() => setSelectedHourIdx(idx)}
                    className={`flex flex-col items-center p-space-sm rounded-lg min-w-[64px] shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-surface-container ring-1 ring-primary/25'
                        : 'bg-surface-container-low hover:bg-surface-container'
                    }`}
                  >
                    <span className="font-label-sm text-outline tabular-nums">
                      {hour.time}
                    </span>
                    <span
                      className={`material-symbols-outlined text-[20px] my-1 ${
                        hour.rainProb >= 60
                          ? 'text-tertiary'
                          : hour.rainProb >= 30
                            ? 'text-secondary'
                            : 'text-outline'
                      }`}
                    >
                      {hour.icon}
                    </span>
                    <span className="font-label-md text-primary font-bold tabular-nums">
                      {hour.temp}°
                    </span>
                    <span
                      className={`font-label-sm mt-1 tabular-nums ${
                        hour.rainProb >= 40 ? 'text-primary font-semibold' : 'text-outline'
                      }`}
                    >
                      {hour.rainProb}%
                    </span>
                  </button>
                );
              })}
            </div>
            {selectedHour && (
              <div className="px-space-sm py-1.5 rounded-lg bg-surface-container-low flex items-center justify-between font-label-sm text-on-surface-variant tabular-nums">
                <span>
                  {selectedHour.time} IST • {selectedHour.condition}
                </span>
                <span className="text-primary font-semibold">
                  Wind {selectedHour.windKmh} km/h
                </span>
              </div>
            )}
          </div>
        </section>

        {/* MIDDLE COLUMN: PERSONA INTELLIGENCE & LIFESTYLE LENSES (4 COLS) */}
        <section className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
          {/* Interactive Persona Filter Chips */}
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
                Lifestyle &amp; Sector Lenses
              </span>
              <span className="font-label-sm text-secondary">Tailored Telemetry</span>
            </div>
            <div className="flex items-center gap-space-xs overflow-x-auto pb-1 scrollbar-none">
              {LENS_BUTTONS.map((btn) => {
                const isActive = activeLens === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => onSelectLens(btn.id)}
                    className={`px-space-md py-1 rounded-full font-label-md whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CPCB Air Quality Index & Biomet Card */}
          {showHealthCard && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-space-xs min-w-0">
                  <span className="material-symbols-outlined text-[20px] text-tertiary shrink-0">
                    air
                  </span>
                  <span className="font-headline-sm text-primary truncate">
                    Air Quality &amp; Biomet (CPCB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateView('health-aqi-biomet')}
                  className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-label-sm font-semibold whitespace-nowrap shrink-0 hover:opacity-90 cursor-pointer"
                >
                  {activeStation.aqi.stationName}
                </button>
              </div>

              <div className="flex items-center justify-between p-space-md bg-surface-container-low rounded-lg">
                <div className="flex flex-col">
                  <span className="font-label-sm uppercase text-outline">
                    Current National AQI
                  </span>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-tertiary-container font-bold tabular-nums">
                      {activeStation.aqi.value}
                    </span>
                    <span className="font-label-md text-tertiary-container font-semibold">
                      {activeStation.aqi.category}
                    </span>
                  </div>
                  <span className="font-label-sm text-secondary">
                    Prominent Pollutant: {activeStation.aqi.prominentPollutant}
                  </span>
                </div>

                <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle
                      className="text-surface-container"
                      cx="18"
                      cy="18"
                      fill="none"
                      r="14"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    />
                    <circle
                      className="text-on-tertiary-container"
                      cx="18"
                      cy="18"
                      fill="none"
                      r="14"
                      stroke="currentColor"
                      strokeDasharray={`${aqiDash}, 100`}
                      strokeLinecap="round"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <span className="material-symbols-outlined text-[20px] absolute text-tertiary-container">
                    masks
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-space-xs">
                <div className="bg-surface-container-low rounded p-2 flex flex-col">
                  <span className="font-label-sm text-outline">PM2.5 Conc.</span>
                  <span className="font-data-metric text-on-surface">
                    {activeStation.aqi.pm25}{' '}
                    <span className="text-[10px] font-normal text-secondary">µg/m³</span>
                  </span>
                  <span className="font-label-sm text-tertiary">
                    {activeStation.aqi.whoRatio}
                  </span>
                </div>
                <div className="bg-surface-container-low rounded p-2 flex flex-col">
                  <span className="font-label-sm text-outline">UV Index</span>
                  <span className="font-data-metric text-on-surface">
                    {activeStation.aqi.uvIndex}{' '}
                    <span className="text-[10px] font-normal text-secondary">
                      {activeStation.aqi.uvLevel}
                    </span>
                  </span>
                  <span className="font-label-sm text-secondary">
                    {activeStation.aqi.uvNote}
                  </span>
                </div>
                <div className="bg-surface-container-low rounded p-2 flex flex-col">
                  <span className="font-label-sm text-outline">Grass Pollen</span>
                  <span className="font-data-metric text-tertiary">
                    {activeStation.aqi.pollenLevel}
                  </span>
                  <span className="font-label-sm text-secondary">
                    {activeStation.aqi.pollenNote}
                  </span>
                </div>
              </div>

              <div className="p-space-sm bg-surface-container rounded-lg flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                  medical_services
                </span>
                <p className="font-body-sm text-on-surface">
                  <strong className="font-semibold text-primary">
                    MoHFW Sensitive Cohort Advisory:
                  </strong>{' '}
                  {activeStation.aqi.advisory}
                </p>
              </div>
            </div>
          )}

          {/* Outdoor Fitness & Heat Index Window */}
          {showFitnessCard && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-space-xs min-w-0">
                  <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                    directions_run
                  </span>
                  <span className="font-headline-sm text-primary truncate">
                    Outdoor Fitness &amp; Heat Index
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-sm font-semibold whitespace-nowrap shrink-0">
                  Thermal Comfort
                </span>
              </div>

              <div className="flex items-center justify-between bg-surface-container-low p-space-md rounded-lg gap-space-sm">
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm uppercase text-outline">
                    Recommended Workout Window
                  </span>
                  <span className="font-headline-sm text-primary font-bold">
                    {activeStation.fitness.windowLabel}
                  </span>
                  <span className="font-body-sm text-secondary">
                    {activeStation.fitness.windowConditions}
                  </span>
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="font-headline-lg text-primary font-bold tabular-nums">
                    {activeStation.fitness.score}
                    <span className="font-data-metric text-secondary font-normal">/100</span>
                  </span>
                  <span className="font-label-sm text-secondary font-semibold">
                    {activeStation.fitness.slotTag}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                  <span className="font-label-sm text-outline">WBGT Index</span>
                  <span className="font-headline-sm text-on-surface tabular-nums">
                    {activeStation.fitness.wbgt}°C
                  </span>
                  <span className="font-label-sm text-secondary">
                    {activeStation.fitness.wbgtNote}
                  </span>
                </div>
                <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                  <span className="font-label-sm text-outline">Ephemeris</span>
                  <span className="font-headline-sm text-on-surface tabular-nums">
                    {activeStation.fitness.ephemeris}
                  </span>
                  <span className="font-label-sm text-secondary">Sunset / Sunrise IST</span>
                </div>
              </div>
            </div>
          )}

          {/* Commute & Highway Corridor Lens */}
          {showCommuteCard && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-space-xs min-w-0">
                  <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
                    traffic
                  </span>
                  <span className="font-headline-sm text-primary truncate">
                    NCR Transit Corridors
                  </span>
                </div>
                <span className="font-label-sm text-secondary font-medium whitespace-nowrap shrink-0">
                  NHAI • Traffic Police Live
                </span>
              </div>

              <div className="space-y-space-xs">
                {activeStation.corridors.map((route) => (
                  <div
                    key={route.id}
                    className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low gap-2"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-md text-on-surface font-semibold truncate">
                        {route.name}
                      </span>
                      <span
                        className={`font-label-sm truncate ${
                          route.isDelayed ? 'text-tertiary' : 'text-secondary'
                        }`}
                      >
                        {route.detail}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-label-sm whitespace-nowrap shrink-0 ${
                        route.isDelayed
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed font-semibold'
                          : 'bg-surface-container text-on-surface'
                      }`}
                    >
                      {route.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Agromet Lens Card (shown when Agromet lens selected) */}
          {showAgrometCard && (
            <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    agriculture
                  </span>
                  <span className="font-headline-sm text-primary">
                    GKMS Agromet &amp; Soil Moisture
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateView('agromet-krishi-advisory')}
                  className="font-label-sm text-primary hover:underline cursor-pointer"
                >
                  Full Krishi Desk →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-space-sm">
                <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                  <span className="font-label-sm text-outline">Agro Zone</span>
                  <span className="font-body-sm font-semibold text-primary mt-0.5">
                    {activeStation.agrometBrief.zone}
                  </span>
                </div>
                <div className="bg-surface-container-low p-space-sm rounded-lg flex flex-col">
                  <span className="font-label-sm text-outline">Soil Moisture / ETo</span>
                  <span className="font-body-sm font-semibold text-on-surface mt-0.5 tabular-nums">
                    {activeStation.agrometBrief.soilMoisture} •{' '}
                    {activeStation.agrometBrief.etoRate}
                  </span>
                </div>
              </div>
              <div className="p-space-sm bg-surface-container rounded-lg font-body-sm text-on-surface">
                <strong className="text-primary">Field Advisory:</strong>{' '}
                {activeStation.agrometBrief.advisory}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: SYNOPTIC OUTLOOK & ACTION CENTER (4 COLS) */}
        <section className="lg:col-span-4 flex flex-col gap-space-lg min-w-0">
          {/* 7-Day IMD Synoptic Outlook Table */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm uppercase text-outline font-semibold">
                  National Weather Bulletin
                </span>
                <span className="font-headline-sm text-primary">7-Day IMD Outlook</span>
              </div>
              <button
                type="button"
                onClick={() => handleDownload('imd7day')}
                className="p-1.5 rounded-lg text-primary hover:bg-surface-container transition-colors cursor-pointer"
                title="Download IMD Bulletin"
                aria-label="Download 7-Day IMD Outlook Bulletin"
              >
                <span className="material-symbols-outlined text-[20px]">
                  picture_as_pdf
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-space-xs">
              {activeStation.outlook.map((day, index) => (
                <div
                  key={day.dayLabel}
                  className={`flex items-center justify-between p-space-sm rounded-lg ${
                    index === 0 ? 'bg-surface-container' : 'bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-space-sm min-w-0">
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 ${
                        SEVERITY_DOT_CLASS[day.severity]
                      }`}
                      title={day.severityLabel}
                    />
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`font-body-md text-on-surface truncate ${
                          index === 0 || day.severity === 'orange'
                            ? 'font-semibold'
                            : 'font-normal'
                        }`}
                      >
                        {day.dayLabel}
                      </span>
                      <span
                        className={`font-label-sm truncate ${
                          day.severity === 'orange'
                            ? 'text-tertiary'
                            : index === 0
                              ? 'text-secondary'
                              : 'text-outline'
                        }`}
                      >
                        {day.condition}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-md shrink-0 tabular-nums">
                    <span
                      className={`font-label-sm ${
                        day.rainProb >= 40 ? 'text-primary font-bold' : 'text-outline'
                      }`}
                    >
                      {String(day.rainProb).padStart(2, '0')}% Rain
                    </span>
                    <span
                      className={`font-body-md text-on-surface ${
                        index === 0
                          ? 'font-medium'
                          : day.severity === 'orange'
                            ? 'font-semibold'
                            : ''
                      }`}
                    >
                      {day.maxTemp}° / {day.minTemp}°
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-space-xs text-secondary font-label-sm">
              <span>Official NWP GFS Ensemble</span>
              <span className="font-semibold text-primary tabular-nums">
                Issued: 12:00 IST Today
              </span>
            </div>
          </div>

          {/* Saved Micro-Locations Quick Switcher */}
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md relative">
            <div className="flex items-center justify-between">
              <span className="font-headline-sm text-primary">Pinned Stations</span>
              <button
                type="button"
                onClick={() => setShowAddStationModal((v) => !v)}
                className="font-label-md text-primary flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add_location</span>
                <span>Add Station</span>
              </button>
            </div>

            {showAddStationModal && (
              <div className="p-space-sm rounded-lg bg-surface-container border border-outline-variant/40 flex flex-col gap-space-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm uppercase text-primary font-bold">
                    Toggle Pinned IMD Stations
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddStationModal(false)}
                    className="font-label-sm text-secondary hover:text-primary cursor-pointer"
                  >
                    Done
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STATIONS.map((st) => {
                    const pinned = pinnedStationIds.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onTogglePinStation(st.id)}
                        className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                          pinned
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high'
                        }`}
                      >
                        {pinned ? '✓ ' : '+ '}
                        {st.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-space-sm">
              {pinnedStations.map((st) => {
                const isActive = st.id === activeStation.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStation(st.id)}
                    className={`p-space-sm rounded-lg text-left flex flex-col cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <span
                      className={`font-label-sm truncate ${
                        isActive ? 'text-secondary-fixed' : 'text-outline'
                      }`}
                    >
                      {st.shortName}
                      {isActive ? ' (Active)' : ''}
                    </span>
                    <span
                      className={`font-headline-sm font-bold tabular-nums ${
                        isActive ? 'text-on-primary' : 'text-primary'
                      }`}
                    >
                      {st.temp}°C
                    </span>
                    <span
                      className={`font-label-sm mt-1 truncate ${
                        isActive ? 'text-primary-fixed' : 'text-secondary'
                      }`}
                    >
                      {st.pinnedSubtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Telemetry Sync Engine Widget */}
          <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span
                  className={`material-symbols-outlined text-[18px] text-primary ${
                    isSyncing ? 'animate-spin' : ''
                  }`}
                >
                  sync
                </span>
                <span className="font-label-md text-primary uppercase font-bold tracking-wider">
                  Sync &amp; Offline Telemetry Engine
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-green-500" />
            </div>

            <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col gap-space-xs">
              <div className="flex items-center justify-between font-label-sm">
                <span className="text-on-surface-variant">SQLite Vector Cache:</span>
                <span className="text-on-surface font-semibold tabular-nums">
                  45.2 MB (Up to date)
                </span>
              </div>
              <div className="flex items-center justify-between font-label-sm">
                <span className="text-on-surface-variant">Background Periodic Sync:</span>
                <span className="text-on-surface font-semibold tabular-nums">
                  Last: {lastSyncedAt} • Next in 15m
                </span>
              </div>
              <div className="flex items-center justify-between font-label-sm">
                <span className="text-on-surface-variant">
                  Low-Bandwidth Satellite Link:
                </span>
                <span className="text-primary font-bold">READY (HAM / DMR Fallback)</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-space-xs">
              <button
                type="button"
                onClick={onForceSync}
                disabled={isSyncing}
                className="px-space-md py-1 rounded bg-surface-container hover:bg-surface-container-high text-primary font-label-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSyncing ? 'Syncing Telemetry...' : 'Force Manual Refresh'}
              </button>
              <span className="font-label-sm text-outline tabular-nums">
                Rev: 2025.05.2-MoES
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
