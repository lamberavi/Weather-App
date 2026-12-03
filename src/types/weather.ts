export type NavView =
  | 'executive-dashboard'
  | 'health-aqi-biomet'
  | 'marine-coastal-incois'
  | 'agromet-krishi-advisory'
  | 'travel-radar-events'
  | 'persona-alert-settings';

export type LensFilter = 'all' | 'health' | 'commute' | 'fitness' | 'agromet';

export type PersonaId =
  | 'urban-executive'
  | 'agromet-officer'
  | 'coastal-mariner'
  | 'aviation-ops'
  | 'health-sensitive';

export type LanguageCode = 'en' | 'hi';

export type AlertSeverity = 'green' | 'yellow' | 'orange' | 'red';

export interface HourlyForecast {
  time: string;
  icon: string;
  temp: number;
  rainProb: number;
  windKmh: number;
  condition: string;
}

export interface DailyOutlook {
  dayLabel: string;
  condition: string;
  rainProb: number;
  maxTemp: number;
  minTemp: number;
  severity: AlertSeverity;
  severityLabel: string;
}

export interface TransitCorridor {
  id: string;
  name: string;
  detail: string;
  status: string;
  isDelayed: boolean;
}

export interface StationTelemetry {
  id: string;
  awsCode: string;
  name: string;
  shortName: string;
  regionTag: string;
  coordinates: string;
  elevation: string;
  icon: string;
  temp: number;
  feelsLike: number;
  tempAnomaly: string;
  pressureQnh: number;
  pressureTrend: string;
  humidity: number;
  dewPoint: number;
  humidityNote: string;
  windSpeed: number;
  windDir: string;
  windGust: number;
  visibilityMeters: number;
  visibilityNote: string;
  pinnedSubtitle: string;
  nowcastBanner: string;
  radarHeaderTag: string;
  radarStationName: string;
  radarDrift: string;
  radarBeamElev: string;
  watchLevelLabel: string;
  watchSeverity: AlertSeverity;
  corridorTitle: string;
  validUntil: string;
  daminiStrikesText: string;
  bulletin: {
    phenomenon: string;
    peakGust: string;
    cloudTop: string;
    formTitle: string;
  };
  aqi: {
    stationName: string;
    value: number;
    category: string;
    prominentPollutant: string;
    pm25: number;
    whoRatio: string;
    uvIndex: string;
    uvLevel: string;
    uvNote: string;
    pollenLevel: string;
    pollenNote: string;
    advisory: string;
  };
  fitness: {
    windowLabel: string;
    windowConditions: string;
    score: number;
    slotTag: string;
    wbgt: number;
    wbgtNote: string;
    ephemeris: string;
  };
  agrometBrief: {
    zone: string;
    soilMoisture: string;
    etoRate: string;
    advisory: string;
  };
  corridors: TransitCorridor[];
  hourly: HourlyForecast[];
  outlook: DailyOutlook[];
}

export interface CpcbStationDetail {
  id: string;
  station: string;
  zone: string;
  aqi: number;
  category: 'GOOD' | 'SATISFACTORY' | 'MODERATE' | 'POOR' | 'VERY POOR';
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  trend: 'rising' | 'steady' | 'improving';
  updatedAt: string;
}

export interface MarineBasinTelemetry {
  id: string;
  basin: string;
  buoyCode: string;
  alertLevel: 'NORMAL' | 'HIGH WAVE WATCH' | 'SQUALL ADVISORY';
  seaSurfaceTemp: number;
  significantWaveHeight: number;
  swellPeriodSec: number;
  windKnots: number;
  windDir: string;
  highTide: string;
  lowTide: string;
  fishermanAdvisory: string;
}

export interface AgrometDistrictAdvisory {
  id: string;
  district: string;
  agroZone: string;
  crop: string;
  stage: string;
  soilMoisturePct: number;
  etoMmDay: number;
  sprayWindow: string;
  recommendation: string;
  riskTag: string;
}

export interface DopplerRadarSite {
  id: string;
  name: string;
  band: string;
  rangeKm: number;
  maxReflectivityDbz: number;
  echoTopKm: number;
  cellDrift: string;
  metarIcao: string;
  metarRaw: string;
  flightCategory: 'VFR' | 'MVFR' | 'IFR';
  activeStrikes15m: number;
}

export interface PersonaOption {
  id: PersonaId;
  label: string;
  shortLabel: string;
  roleDescription: string;
  defaultLens: LensFilter;
  priorityAlerts: string[];
}
