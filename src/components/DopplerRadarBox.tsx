import { useEffect, useState } from 'react';
import { RADAR_BACKDROP_IMAGE, RADAR_LOOP_FRAMES } from '../data/weatherData';
import type { StationTelemetry } from '../types/weather';

interface DopplerRadarBoxProps {
  station: StationTelemetry;
  tall?: boolean;
}

const LIGHTNING_PINS = [
  { id: 'l1', x: '26%', y: '62%' },
  { id: 'l2', x: '34%', y: '56%' },
  { id: 'l3', x: '48%', y: '53%' },
  { id: 'l4', x: '39%', y: '69%' },
];

const AWS_PINS = [
  { id: 'a1', label: 'DEL-401', x: '63%', y: '34%' },
  { id: 'a2', label: 'VIDP', x: '52%', y: '41%' },
  { id: 'a3', label: 'HR-208', x: '43%', y: '51%' },
];

export function DopplerRadarBox({ station, tall = false }: DopplerRadarBoxProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [frameIndex, setFrameIndex] = useState(RADAR_LOOP_FRAMES.length - 1);
  const [showLightning, setShowLightning] = useState(true);
  const [showAws, setShowAws] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % RADAR_LOOP_FRAMES.length);
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const currentFrame = RADAR_LOOP_FRAMES[frameIndex];

  return (
    <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
      <div className="flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs min-w-0">
          <span className="material-symbols-outlined text-[20px] text-primary shrink-0">
            radar
          </span>
          <span className="font-headline-sm text-primary truncate">
            {station.radarStationName}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-sm font-semibold whitespace-nowrap shrink-0">
          MAX-Z (250km)
        </span>
      </div>

      <div
        className={`relative w-full ${
          tall ? 'h-96' : 'h-64'
        } rounded-lg bg-surface-container-highest overflow-hidden flex flex-col justify-between p-space-sm`}
      >
        {!imageError ? (
          <img
            src={RADAR_BACKDROP_IMAGE}
            alt="High resolution Doppler weather radar display showing convective storm cells in dBZ intensity levels with range rings"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out"
            style={{
              transform: `scale(1.12) translate(${currentFrame.offsetX * 0.4}px, ${
                currentFrame.offsetY * 0.35
              }px)`,
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-surface-dim via-surface-container to-primary-fixed" />
        )}

        <div className="relative z-10 flex items-center justify-between bg-surface/90 backdrop-blur-md px-space-sm py-1 rounded-lg">
          <div className="flex items-center gap-space-xs text-on-surface font-label-sm">
            <span className="w-2 h-2 rounded-full bg-error animate-ping shrink-0" />
            <span className="tabular-nums truncate">
              {currentFrame.time} •{' '}
              {station.radarDrift.replace(/^17:15 IST • /, '')}
            </span>
          </div>
          <span className="font-label-sm text-secondary whitespace-nowrap shrink-0">
            {station.radarBeamElev}
          </span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-35">
          <svg className="w-full h-full text-primary" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              fill="none"
              r="30"
              stroke="currentColor"
              strokeDasharray="2,2"
              strokeWidth="0.6"
            />
            <circle
              cx="100"
              cy="100"
              fill="none"
              r="60"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <circle
              cx="100"
              cy="100"
              fill="none"
              r="90"
              stroke="currentColor"
              strokeDasharray="3,3"
              strokeWidth="0.6"
            />
            <line stroke="currentColor" strokeWidth="0.6" x1="100" x2="100" y1="10" y2="190" />
            <line stroke="currentColor" strokeWidth="0.6" x1="10" x2="190" y1="100" y2="100" />
          </svg>
        </div>

        {showLightning &&
          LIGHTNING_PINS.slice(0, Math.max(2, Math.ceil(frameIndex / 1.5))).map((pin) => (
            <div
              key={pin.id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `calc(${pin.x} + ${currentFrame.offsetX * 0.3}px)`,
                top: `calc(${pin.y} + ${currentFrame.offsetY * 0.25}px)`,
              }}
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-error/90 text-on-error shadow-sm">
                <span className="material-symbols-outlined text-[13px]">bolt</span>
              </span>
            </div>
          ))}

        {showAws &&
          AWS_PINS.map((aws) => (
            <div
              key={aws.id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-1"
              style={{ left: aws.x, top: aws.y }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-white shadow-xs" />
              <span className="px-1 py-0.2 bg-surface/90 text-primary rounded text-[9px] font-bold tracking-tight">
                {aws.label}
              </span>
            </div>
          ))}

        <div className="relative z-10 flex flex-col gap-1 bg-surface/90 backdrop-blur-md p-space-xs rounded-lg">
          <div className="flex items-center justify-between font-label-sm text-on-surface-variant px-1 tabular-nums">
            <span>5 dBZ</span>
            <span>25</span>
            <span>40</span>
            <span>55</span>
            <span>65+ dBZ</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gradient-to-r from-blue-300 via-green-400 via-yellow-400 via-orange-500 to-red-600" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-space-xs gap-space-sm flex-wrap">
        <div className="flex items-center gap-space-xs">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
            aria-label={isPlaying ? 'Pause 90 minute radar loop' : 'Play 90 minute radar loop'}
          >
            <span className="material-symbols-outlined text-[18px]">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <span className="font-label-sm text-secondary font-medium tabular-nums whitespace-nowrap">
            90m Loop • Frame {frameIndex + 1}/{RADAR_LOOP_FRAMES.length}
          </span>
          <div className="flex items-center gap-1 ml-1">
            {RADAR_LOOP_FRAMES.map((frame, idx) => (
              <button
                key={frame.time}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setFrameIndex(idx);
                }}
                aria-label={`Jump to ${frame.time}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === frameIndex ? 'w-4 bg-primary' : 'w-1.5 bg-surface-dim hover:bg-secondary'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-space-sm font-label-sm text-on-surface">
          <button
            type="button"
            onClick={() => setShowLightning((v) => !v)}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
              showLightning ? 'bg-error-container/50 text-on-error-container font-semibold' : 'text-outline'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-error" />
            <span>Lightning</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAws((v) => !v)}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
              showAws ? 'bg-surface-container text-primary font-semibold' : 'text-outline'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>AWS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
