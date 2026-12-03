import { useState } from 'react';
import { AGROMET_DISTRICTS } from '../../data/weatherData';

export function AgrometKrishiView() {
  const [selectedDistrictId, setSelectedDistrictId] = useState(AGROMET_DISTRICTS[0].id);

  const selected =
    AGROMET_DISTRICTS.find((d) => d.id === selectedDistrictId) ?? AGROMET_DISTRICTS[0];

  return (
    <div className="flex flex-col gap-space-lg w-full">
      <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <span className="font-label-sm uppercase text-outline tracking-wider font-semibold">
            GKMS • Gramin Krishi Mausam Sewa (IMD &amp; ICAR)
          </span>
          <h1 className="font-headline-md text-primary font-bold mt-0.5">
            Agromet, Soil Moisture &amp; Crop Advisories
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Block-level soil moisture balance, crop evapotranspiration (ETo), and operational foliar spray windows.
          </p>
        </div>
        <div className="px-space-md py-1.5 rounded-lg bg-surface-container font-label-md text-primary">
          Kharif Pre-Sowing Cycle • Active
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <section className="lg:col-span-7 flex flex-col gap-space-md">
          {AGROMET_DISTRICTS.map((item) => {
            const isActive = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedDistrictId(item.id)}
                className={`text-left bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-sm transition-all cursor-pointer ${
                  isActive ? 'ring-2 ring-primary' : 'hover:bg-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <span className="font-label-sm uppercase text-outline">
                      {item.agroZone}
                    </span>
                    <h2 className="font-headline-sm text-primary font-bold">
                      {item.district}
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-label-sm font-semibold">
                    {item.riskTag}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-space-sm">
                  <div className="bg-surface-container-low p-space-sm rounded-lg">
                    <span className="font-label-sm text-outline">Primary Crop</span>
                    <div className="font-body-sm font-semibold text-on-surface mt-0.5">
                      {item.crop}
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-space-sm rounded-lg">
                    <span className="font-label-sm text-outline">Soil Moisture</span>
                    <div className="font-data-metric text-primary tabular-nums">
                      {item.soilMoisturePct}%
                    </div>
                  </div>
                  <div className="bg-surface-container-low p-space-sm rounded-lg">
                    <span className="font-label-sm text-outline">ETo Rate</span>
                    <div className="font-data-metric text-on-surface tabular-nums">
                      {item.etoMmDay} mm/d
                    </div>
                  </div>
                </div>

                <p className="font-body-sm text-on-surface-variant">
                  {item.recommendation}
                </p>
              </button>
            );
          })}
        </section>

        <section className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md h-fit">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-sm uppercase text-outline">
                Selected Agro Block
              </span>
              <h2 className="font-headline-md text-primary font-bold">
                {selected.district}
              </h2>
            </div>
            <span className="material-symbols-outlined text-[30px] text-primary">
              agriculture
            </span>
          </div>

          <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col gap-space-xs">
            <div className="flex items-center justify-between font-body-sm">
              <span className="text-on-surface-variant">Crop Phenology Stage:</span>
              <span className="font-semibold text-primary">{selected.stage}</span>
            </div>
            <div className="flex items-center justify-between font-body-sm">
              <span className="text-on-surface-variant">Recommended Spray Window:</span>
              <span className="font-semibold text-tertiary tabular-nums">
                {selected.sprayWindow}
              </span>
            </div>
            <div className="mt-2">
              <div className="flex items-center justify-between font-label-sm mb-1">
                <span className="text-outline">Available Root-Zone Moisture</span>
                <span className="text-primary font-bold tabular-nums">
                  {selected.soilMoisturePct}% FC
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-surface-container">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${selected.soilMoisturePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-space-md rounded-lg bg-surface-container font-body-sm text-on-surface">
            <strong className="text-primary">ICAR Field Officer Action:</strong>{' '}
            {selected.recommendation}
          </div>
        </section>
      </div>
    </div>
  );
}
