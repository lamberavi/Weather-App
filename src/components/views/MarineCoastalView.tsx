import { useState } from 'react';
import { MARINE_BASINS } from '../../data/weatherData';
import type { MarineBasinTelemetry } from '../../types/weather';

const ALERT_BADGE: Record<MarineBasinTelemetry['alertLevel'], string> = {
  NORMAL: 'bg-surface-container text-primary',
  'HIGH WAVE WATCH': 'bg-tertiary-fixed text-on-tertiary-fixed',
  'SQUALL ADVISORY': 'bg-error-container text-on-error-container',
};

export function MarineCoastalView() {
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'ARABIAN' | 'BOB'>('ALL');
  const [selectedBasinId, setSelectedBasinId] = useState<string>(MARINE_BASINS[0].id);

  const visibleBasins = MARINE_BASINS.filter((b) => {
    if (regionFilter === 'ARABIAN') return b.id.startsWith('arabian');
    if (regionFilter === 'BOB') return b.id.startsWith('bob');
    return true;
  });

  const activeBasin =
    visibleBasins.find((b) => b.id === selectedBasinId) ??
    visibleBasins[0] ??
    MARINE_BASINS[0];

  return (
    <div className="flex flex-col gap-space-lg w-full">
      <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
            INCOIS • MoES Ocean State Forecast &amp; Buoy Telemetry
          </span>
          <h1 className="font-headline-md text-primary font-bold mt-0.5">
            Marine, Swell &amp; Coastal Operations
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Live directional wave rider buoys, sea surface temperature (SST), harbour tide tables, and small-craft squall warnings.
          </p>
        </div>

        <div className="flex items-center gap-space-xs">
          {[
            { id: 'ALL' as const, label: 'All Indian Basins' },
            { id: 'ARABIAN' as const, label: 'Arabian Sea' },
            { id: 'BOB' as const, label: 'Bay of Bengal' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRegionFilter(tab.id)}
              className={`px-space-md py-1.5 rounded-full font-label-md transition-colors cursor-pointer whitespace-nowrap ${
                regionFilter === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-space-md">
          {visibleBasins.map((basin) => {
            const isSelected = basin.id === activeBasin.id;
            return (
              <button
                key={basin.id}
                type="button"
                onClick={() => setSelectedBasinId(basin.id)}
                className={`text-left bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm transition-all cursor-pointer ${
                  isSelected ? 'ring-2 ring-primary' : 'hover:bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-sm uppercase text-secondary font-semibold">
                    {basin.buoyCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-label-sm font-bold whitespace-nowrap ${
                      ALERT_BADGE[basin.alertLevel]
                    }`}
                  >
                    {basin.alertLevel}
                  </span>
                </div>
                <div className="font-headline-sm text-primary font-bold">
                  {basin.basin}
                </div>
                <div className="grid grid-cols-3 gap-space-xs mt-1">
                  <div className="bg-surface-container-low rounded p-2">
                    <span className="font-label-sm text-outline">Wave Ht</span>
                    <div className="font-data-metric text-primary tabular-nums">
                      {basin.significantWaveHeight}m
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded p-2">
                    <span className="font-label-sm text-outline">SST</span>
                    <div className="font-data-metric text-on-surface tabular-nums">
                      {basin.seaSurfaceTemp}°C
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded p-2">
                    <span className="font-label-sm text-outline">Wind</span>
                    <div className="font-data-metric text-on-surface tabular-nums">
                      {basin.windKnots} kt
                    </div>
                  </div>
                </div>
                <div className="font-body-sm text-on-surface-variant mt-1">
                  {basin.fishermanAdvisory}
                </div>
              </button>
            );
          })}
        </div>

        <section className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-sm uppercase text-outline">
                Selected Coastal Sector
              </span>
              <h2 className="font-headline-md text-primary font-bold">
                {activeBasin.basin}
              </h2>
            </div>
            <span className="material-symbols-outlined text-[32px] text-primary">
              tsunami
            </span>
          </div>

          <div className="grid grid-cols-2 gap-space-sm">
            <div className="bg-surface-container-low p-space-md rounded-lg">
              <span className="font-label-sm uppercase text-outline">
                Significant Wave Height
              </span>
              <div className="font-headline-lg text-primary font-bold tabular-nums">
                {activeBasin.significantWaveHeight} m
              </div>
              <span className="font-label-sm text-secondary tabular-nums">
                Swell Period {activeBasin.swellPeriodSec} sec
              </span>
            </div>
            <div className="bg-surface-container-low p-space-md rounded-lg">
              <span className="font-label-sm uppercase text-outline">
                Marine Surface Wind
              </span>
              <div className="font-headline-lg text-primary font-bold tabular-nums">
                {activeBasin.windKnots} kt
              </div>
              <span className="font-label-sm text-secondary">
                Vector {activeBasin.windDir}
              </span>
            </div>
          </div>

          <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs">
            <span className="font-label-sm uppercase text-outline font-semibold">
              Port Tide Table (IST)
            </span>
            <div className="flex items-center justify-between font-body-sm">
              <span className="text-on-surface-variant">High Tide Peak:</span>
              <span className="font-semibold text-primary tabular-nums">
                {activeBasin.highTide}
              </span>
            </div>
            <div className="flex items-center justify-between font-body-sm">
              <span className="text-on-surface-variant">Low Tide Window:</span>
              <span className="font-semibold text-on-surface tabular-nums">
                {activeBasin.lowTide}
              </span>
            </div>
          </div>

          <div className="p-space-md rounded-lg bg-surface-container flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
              sailing
            </span>
            <div className="font-body-sm text-on-surface">
              <strong className="text-primary">INCOIS Fisherman &amp; Harbour Bulletin:</strong>{' '}
              {activeBasin.fishermanAdvisory}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
