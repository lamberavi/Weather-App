import { useState } from 'react';
import { DOPPLER_SITES } from '../../data/weatherData';
import type { StationTelemetry } from '../../types/weather';
import { DopplerRadarBox } from '../DopplerRadarBox';

interface TravelRadarViewProps {
  activeStation: StationTelemetry;
}

export function TravelRadarView({ activeStation }: TravelRadarViewProps) {
  const [selectedSiteId, setSelectedSiteId] = useState(DOPPLER_SITES[0].id);

  const selectedSite =
    DOPPLER_SITES.find((s) => s.id === selectedSiteId) ?? DOPPLER_SITES[0];

  return (
    <div className="flex flex-col gap-space-lg w-full">
      <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
            IMD Doppler Network • Aviation METAR • Highway Corridors
          </span>
          <h1 className="font-headline-md text-primary font-bold mt-0.5">
            Travel &amp; Doppler Weather Radar Console
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            250km S-Band &amp; C-Band radar reflectivity scans, Damini lightning clusters, and ICAO airfield METAR telemetry.
          </p>
        </div>

        <div className="flex items-center gap-space-xs flex-wrap">
          {DOPPLER_SITES.map((site) => (
            <button
              key={site.id}
              type="button"
              onClick={() => setSelectedSiteId(site.id)}
              className={`px-space-md py-1.5 rounded-full font-label-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedSite.id === site.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {site.name}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-7">
          <DopplerRadarBox station={activeStation} tall />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-space-lg">
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-sm uppercase text-outline">
                  {selectedSite.band}
                </span>
                <h2 className="font-headline-sm text-primary font-bold">
                  {selectedSite.name}
                </h2>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded font-label-sm font-bold ${
                  selectedSite.flightCategory === 'VFR'
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-tertiary-fixed text-on-tertiary-fixed'
                }`}
              >
                {selectedSite.flightCategory} • {selectedSite.metarIcao}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-space-xs">
              <div className="bg-surface-container-low p-space-sm rounded-lg">
                <span className="font-label-sm text-outline">Max dBZ</span>
                <div className="font-data-metric text-primary tabular-nums">
                  {selectedSite.maxReflectivityDbz} dBZ
                </div>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg">
                <span className="font-label-sm text-outline">Echo Top</span>
                <div className="font-data-metric text-on-surface tabular-nums">
                  {selectedSite.echoTopKm} km
                </div>
              </div>
              <div className="bg-surface-container-low p-space-sm rounded-lg">
                <span className="font-label-sm text-outline">Damini 15m</span>
                <div className="font-data-metric text-tertiary tabular-nums">
                  {selectedSite.activeStrikes15m} strikes
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low p-space-sm rounded-lg">
              <div className="font-label-sm uppercase text-outline mb-1">
                Decoded Aviation METAR String
              </div>
              <code className="font-mono text-xs text-primary break-all leading-relaxed">
                {selectedSite.metarRaw}
              </code>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm">
            <span className="font-headline-sm text-primary">
              Corridor Weather Impact — {activeStation.shortName}
            </span>
            {activeStation.corridors.map((route) => (
              <div
                key={route.id}
                className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low"
              >
                <div>
                  <div className="font-body-md font-semibold text-on-surface">
                    {route.name}
                  </div>
                  <div className="font-label-sm text-secondary">{route.detail}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-label-sm font-semibold whitespace-nowrap ${
                    route.isDelayed
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : 'bg-surface-container text-primary'
                  }`}
                >
                  {route.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
