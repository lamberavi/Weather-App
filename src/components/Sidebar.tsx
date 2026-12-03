import type { LanguageCode, NavView } from '../types/weather';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  language: LanguageCode;
  stationLatencyMs: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavView; icon: string; labelEn: string; labelHi: string }[] = [
  {
    id: 'executive-dashboard',
    icon: 'space_dashboard',
    labelEn: 'Executive Dashboard',
    labelHi: 'कार्यकारी डैशबोर्ड',
  },
  {
    id: 'health-aqi-biomet',
    icon: 'air',
    labelEn: 'Health, AQI & Biomet',
    labelHi: 'स्वास्थ्य, AQI एवं बायोमेट',
  },
  {
    id: 'marine-coastal-incois',
    icon: 'tsunami',
    labelEn: 'Marine & Coastal (INCOIS)',
    labelHi: 'समुद्री एवं तटीय (INCOIS)',
  },
  {
    id: 'agromet-krishi-advisory',
    icon: 'agriculture',
    labelEn: 'Agromet & Krishi',
    labelHi: 'कृषि मौसम एवं सलाह',
  },
  {
    id: 'travel-radar-events',
    icon: 'radar',
    labelEn: 'Travel & Doppler Radar',
    labelHi: 'यात्रा एवं डॉपलर रडार',
  },
  {
    id: 'persona-alert-settings',
    icon: 'tune',
    labelEn: 'Persona & Alerts',
    labelHi: 'प्रोफ़ाइल एवं अलर्ट',
  },
];

export function Sidebar({
  activeView,
  onSelectView,
  language,
  stationLatencyMs,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-primary/30 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-surface-container-low z-50 flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-space-lg flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-on-primary font-headline-md font-bold shrink-0">
              <span className="material-symbols-outlined text-[24px]">cyclone</span>
            </div>
            <div>
              <div className="font-headline-sm text-primary tracking-tight font-bold whitespace-nowrap">
                MAUSAM HUB
              </div>
              <div className="font-label-sm text-on-surface-variant uppercase tracking-wider whitespace-nowrap">
                MoES • IMD Govt of India
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
            aria-label="Close navigation menu"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="px-space-md py-space-xs mx-space-md mb-space-sm rounded-lg bg-surface-container flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="w-2 h-2 rounded-full bg-error shrink-0" />
            <span className="font-label-sm text-on-surface font-semibold whitespace-nowrap">
              RADAR NET: ACTIVE
            </span>
          </div>
          <span className="font-label-sm text-secondary font-medium tabular-nums whitespace-nowrap">
            37 DWRs
          </span>
        </div>

        <nav className="flex-1 px-space-md flex flex-col gap-space-xs overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full text-left flex items-center gap-space-md px-space-md py-space-sm rounded-lg transition-all cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-body-md'
                }`}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0">
                  {item.icon}
                </span>
                <span className="truncate">
                  {language === 'hi' ? item.labelHi : item.labelEn}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-space-md bg-surface-container-lowest m-space-md rounded-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-space-xs">
            <span className="font-label-sm text-on-surface-variant uppercase">
              National Telemetry
            </span>
            <span className="font-label-sm text-secondary font-semibold tabular-nums">
              SYNC 100%
            </span>
          </div>
          <div className="font-body-sm text-on-surface">
            INSAT-3DR / 3DS Uplink Nominal
          </div>
          <div className="mt-space-xs font-label-sm text-outline tabular-nums">
            Station Latency: {stationLatencyMs}ms
          </div>
        </div>
      </aside>
    </>
  );
}
