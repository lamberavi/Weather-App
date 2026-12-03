import { useState } from 'react';
import { CPCB_STATIONS } from '../../data/weatherData';
import type { CpcbStationDetail, StationTelemetry } from '../../types/weather';

interface HealthAqiViewProps {
  activeStation: StationTelemetry;
}

const CATEGORY_STYLE: Record<CpcbStationDetail['category'], string> = {
  GOOD: 'bg-green-100 text-green-900',
  SATISFACTORY: 'bg-secondary-container text-on-secondary-container',
  MODERATE: 'bg-tertiary-fixed text-on-tertiary-fixed',
  POOR: 'bg-error-container text-on-error-container',
  'VERY POOR': 'bg-error text-on-error',
};

const HOURLY_AQI_TREND = [
  { hour: '12:00', aqi: 148 },
  { hour: '13:00', aqi: 154 },
  { hour: '14:00', aqi: 161 },
  { hour: '15:00', aqi: 172 },
  { hour: '16:00', aqi: 176 },
  { hour: '17:00', aqi: 168 },
  { hour: '18:00 (Est)', aqi: 142 },
  { hour: '19:00 (Est)', aqi: 118 },
];

export function HealthAqiView({ activeStation }: HealthAqiViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'MODERATE' | 'SATISFACTORY' | 'POOR'>('ALL');
  const [selectedCpcbId, setSelectedCpcbId] = useState<string>(CPCB_STATIONS[0].id);

  const filteredStations =
    selectedCategory === 'ALL'
      ? CPCB_STATIONS
      : CPCB_STATIONS.filter((s) => s.category === selectedCategory);

  const focusedStation =
    CPCB_STATIONS.find((s) => s.id === selectedCpcbId) ?? CPCB_STATIONS[0];

  return (
    <div className="flex flex-col gap-space-lg w-full">
      {/* Header Banner */}
      <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
            CPCB • SAFAR • MoHFW Biometeorology Network
          </span>
          <h1 className="font-headline-md text-primary font-bold mt-0.5">
            Health, AQI &amp; Biomet Telemetry — {activeStation.shortName}
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Continuous ambient air quality monitoring, particulate washout projection, UV radiation, and respiratory cohort advisories.
          </p>
        </div>
        <div className="flex items-center gap-space-xs flex-wrap">
          {(['ALL', 'SATISFACTORY', 'MODERATE', 'POOR'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-space-md py-1.5 rounded-full font-label-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {cat === 'ALL' ? 'All Stations' : cat}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* CPCB Station Matrix Table */}
        <section className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <span className="font-headline-sm text-primary">
              Continuous CPCB Monitoring Stations ({filteredStations.length})
            </span>
            <span className="font-label-sm text-secondary">Real-time 15m Average</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/40 font-label-sm uppercase text-outline">
                  <th className="py-2 pr-3">Station &amp; Zone</th>
                  <th className="py-2 px-3 text-right">AQI</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3 text-right">PM2.5</th>
                  <th className="py-2 px-3 text-right">PM10</th>
                  <th className="py-2 px-3 text-right">NO₂</th>
                  <th className="py-2 pl-3 text-right">O₃</th>
                </tr>
              </thead>
              <tbody>
                {filteredStations.map((row) => {
                  const isSelected = row.id === focusedStation.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedCpcbId(row.id)}
                      className={`border-b border-outline-variant/20 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-surface-container'
                          : 'hover:bg-surface-container-low'
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-body-md font-semibold text-primary">
                          {row.station}
                        </div>
                        <div className="font-label-sm text-outline">
                          {row.zone} • {row.updatedAt}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-data-metric text-primary tabular-nums">
                        {row.aqi}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded font-label-sm whitespace-nowrap ${
                            CATEGORY_STYLE[row.category]
                          }`}
                        >
                          {row.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-body-sm tabular-nums">
                        {row.pm25} µg/m³
                      </td>
                      <td className="py-2.5 px-3 text-right font-body-sm tabular-nums">
                        {row.pm10} µg/m³
                      </td>
                      <td className="py-2.5 px-3 text-right font-body-sm tabular-nums">
                        {row.no2} ppb
                      </td>
                      <td className="py-2.5 pl-3 text-right font-body-sm tabular-nums">
                        {row.o3} ppb
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Focused Station Breakdown & Hourly Trend */}
        <section className="lg:col-span-4 flex flex-col gap-space-lg">
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-sm uppercase text-outline">
                  Selected Station
                </span>
                <h2 className="font-headline-sm text-primary">
                  {focusedStation.station}
                </h2>
              </div>
              <span className="font-headline-lg text-tertiary-container font-bold tabular-nums">
                {focusedStation.aqi}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-space-sm">
              <div className="bg-surface-container-low p-space-sm rounded-lg">
                <span className="font-label-sm text-outline">SO₂ Conc.</span>
                <div className="font-data-metric text-on-surface tabular-nums">
                  {focusedStation.so2} µg/m³
                </div>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg">
                <span className="font-label-sm text-outline">Dispersion Trend</span>
                <div className="font-data-metric text-primary capitalize">
                  {focusedStation.trend}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-space-xs">
                <span className="font-label-sm uppercase text-outline">
                  8-Hour AQI Washout Trajectory
                </span>
                <span className="font-label-sm text-secondary">WRF-Chem</span>
              </div>
              <div className="flex items-end gap-1.5 h-28 bg-surface-container-low p-space-sm rounded-lg">
                {HOURLY_AQI_TREND.map((pt) => {
                  const heightPct = Math.min(100, Math.round((pt.aqi / 220) * 100));
                  return (
                    <div
                      key={pt.hour}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-1"
                    >
                      <span className="text-[10px] font-semibold text-primary tabular-nums">
                        {pt.aqi}
                      </span>
                      <div
                        className="w-full rounded-t bg-primary/80 transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[9px] text-outline whitespace-nowrap">
                        {pt.hour.replace(' (Est)', '*')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-[20px] text-primary">
                medical_services
              </span>
              <span className="font-headline-sm text-primary">
                MoHFW Cohort Guidance
              </span>
            </div>
            <div className="p-space-sm rounded-lg bg-surface-container-low font-body-sm">
              <strong className="text-primary">Asthma &amp; COPD:</strong> Carry rescue inhaler; limit outdoor transit between 18:00–20:30 IST.
            </div>
            <div className="p-space-sm rounded-lg bg-surface-container-low font-body-sm">
              <strong className="text-primary">Outdoor Athletes:</strong> Shift high-intensity endurance sessions to 05:30–07:15 IST post-washout.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
