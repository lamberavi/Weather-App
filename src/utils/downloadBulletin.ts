import type { StationTelemetry } from '../types/weather';

export function downloadSynopticBulletin(station: StationTelemetry, kind: 'form14b' | 'imd7day') {
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
  });

  const content =
    kind === 'form14b'
      ? [
          'MINISTRY OF EARTH SCIENCES • INDIA METEOROLOGICAL DEPARTMENT',
          'FORM 14-B: SYNOPTIC NOWCAST & CONVECTIVE BULLETIN',
          '==============================================================',
          `Issued At      : ${timestamp} IST`,
          `Station        : ${station.name} (${station.awsCode})`,
          `Coordinates    : ${station.coordinates}`,
          `Corridor       : ${station.corridorTitle}`,
          `Watch Level    : ${station.watchLevelLabel}`,
          `Validity       : ${station.validUntil}`,
          '',
          'SYNOPTIC SUMMARY',
          `Phenomenon     : ${station.bulletin.phenomenon}`,
          `Peak Gust      : ${station.bulletin.peakGust}`,
          `Cloud Top/Echo : ${station.bulletin.cloudTop}`,
          `Damini Strikes : ${station.daminiStrikesText}`,
          `Nowcast Text   : ${station.nowcastBanner}`,
          '',
          'SURFACE OBSERVATION',
          `Temp / Feels   : ${station.temp}°C / ${station.feelsLike}°C (${station.tempAnomaly})`,
          `QNH Pressure   : ${station.pressureQnh} hPa (${station.pressureTrend})`,
          `Humidity / Td  : ${station.humidity}% / ${station.dewPoint}°C`,
          `Wind Vector    : ${station.windSpeed} km/h ${station.windDir} (Gusts ${station.windGust} km/h)`,
          `Visibility MOR : ${station.visibilityMeters} m (${station.visibilityNote})`,
        ].join('\n')
      : [
          'MINISTRY OF EARTH SCIENCES • INDIA METEOROLOGICAL DEPARTMENT',
          'NATIONAL WEATHER BULLETIN — 7-DAY SYNOPTIC OUTLOOK',
          '==============================================================',
          `Issued At      : ${timestamp} IST`,
          `Station        : ${station.name} (${station.awsCode})`,
          '',
          ...station.outlook.map(
            (day) =>
              `${day.dayLabel.padEnd(18)} | ${day.severityLabel.padEnd(14)} | ${String(day.rainProb).padStart(2)}% Rain | ${day.maxTemp}° / ${day.minTemp}°C | ${day.condition}`
          ),
          '',
          `AQI (CPCB)     : ${station.aqi.value} (${station.aqi.category}) - ${station.aqi.stationName}`,
          `MoHFW Advisory : ${station.aqi.advisory}`,
        ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    kind === 'form14b'
      ? `IMD_Form_14B_${station.id}.txt`
      : `IMD_Outlook_${station.id}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
