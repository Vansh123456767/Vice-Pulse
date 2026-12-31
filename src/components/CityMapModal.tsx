import React from 'react';
import { MapPin, Navigation, X } from 'lucide-react';
import { FAST_TRAVEL_POINTS, MinimapEntity } from '../game/types';

interface CityMapModalProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  districtName: string;
  entities: MinimapEntity[];
  onClose: () => void;
  onFastTravel: (x: number, z: number, yaw: number) => void;
}

const WORLD_SPAN = 185;
const MAP_SIZE = 440;
const ROADS = [-90, -30, 30, 90];

function toMap(val: number): number {
  return ((val + WORLD_SPAN) / (WORLD_SPAN * 2)) * MAP_SIZE;
}

export const CityMapModal: React.FC<CityMapModalProps> = ({
  playerX,
  playerZ,
  playerYaw,
  districtName,
  entities,
  onClose,
  onFastTravel,
}) => {
  const px = toMap(playerX);
  const pz = toMap(playerZ);
  const deg = (playerYaw * 180) / Math.PI;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080d18]/80 p-4">
      <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b1220] shadow-2xl md:flex-row">
        {/* Left: Interactive SVG Map */}
        <div className="flex flex-1 flex-col items-center justify-center border-b border-white/10 p-4 md:border-b-0 md:border-r">
          <div className="mb-2 flex w-full max-w-[440px] items-center justify-between text-xs text-slate-300">
            <span className="font-display text-sm font-bold text-white">Jammu &amp; Kashmir Map</span>
            <span>Current: <span className="text-cyan-300">{districtName}</span></span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/15 bg-[#244659]">
            <svg
              viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
              className="h-[320px] w-[320px] sm:h-[400px] sm:w-[400px] md:h-[440px] md:w-[440px]"
              aria-label="Full Jammu and Kashmir Map"
            >
              {/* Landmass */}
              <rect
                x={toMap(-138)}
                y={toMap(-128)}
                width={toMap(114) - toMap(-138)}
                height={toMap(128) - toMap(-128)}
                fill="#293544"
              />
              {/* Beach */}
              <rect
                x={toMap(114)}
                y={toMap(-128)}
                width={toMap(152) - toMap(114)}
                height={toMap(128) - toMap(-128)}
                fill="#806c47"
              />
              {/* Pier & Ferris Wheel Deck */}
              <rect
                x={toMap(142)}
                y={toMap(-9)}
                width={toMap(182) - toMap(142)}
                height={toMap(9) - toMap(-9)}
                fill="#8b6a4e"
              />
              <rect
                x={toMap(181)}
                y={toMap(-13)}
                width={toMap(203) - toMap(181)}
                height={toMap(13) - toMap(-13)}
                fill="#9b7653"
              />
              {/* Central Plaza */}
              <circle cx={toMap(0)} cy={toMap(0)} r={22} fill="#2d5a42" />

              {/* Roads */}
              {ROADS.map((r) => (
                <g key={r}>
                  <line
                    x1={toMap(r)}
                    y1={toMap(-124)}
                    x2={toMap(r)}
                    y2={toMap(124)}
                    stroke="#475569"
                    strokeWidth={14}
                  />
                  <line
                    x1={toMap(-124)}
                    y1={toMap(r)}
                    x2={toMap(112)}
                    y2={toMap(r)}
                    stroke="#475569"
                    strokeWidth={14}
                  />
                </g>
              ))}

              {/* District Labels */}
              <text x={toMap(-60)} y={toMap(-62)} fill="#cbd5e1" fontSize="9" opacity="0.55" textAnchor="middle">FINANCIAL</text>
              <text x={toMap(0)} y={toMap(-62)} fill="#cbd5e1" fontSize="9" opacity="0.55" textAnchor="middle">MIDTOWN</text>
              <text x={toMap(60)} y={toMap(-62)} fill="#cbd5e1" fontSize="9" opacity="0.55" textAnchor="middle">OCEANFRONT</text>
              <text x={toMap(-60)} y={toMap(62)} fill="#cbd5e1" fontSize="9" opacity="0.55" textAnchor="middle">ART DECO</text>
              <text x={toMap(60)} y={toMap(62)} fill="#cbd5e1" fontSize="9" opacity="0.55" textAnchor="middle">COASTAL</text>
              <text x={toMap(135)} y={toMap(-92)} fill="#fef3c7" fontSize="9" opacity="0.7" textAnchor="middle">BEACH</text>

              {/* Entities */}
              {entities.map((e, i) => {
                const ex = toMap(e.x);
                const ez = toMap(e.z);
                if (e.type === 'garage') {
                  return <rect key={i} x={ex - 7} y={ez - 7} width={14} height={14} rx={2} fill="#06d6e8" stroke="#082f49" strokeWidth={1.5} />;
                }
                if (e.type === 'shop') {
                  return <rect key={i} x={ex - 5.5} y={ez - 5.5} width={11} height={11} rx={2} fill="#ff6b4a" stroke="#0f172a" strokeWidth={1.2} />;
                }
                if (e.type === 'atm') {
                  return <rect key={i} x={ex - 4} y={ez - 4} width={8} height={8} rx={1.5} fill="#34d399" />;
                }
                if (e.type === 'police') {
                  return <circle key={i} cx={ex} cy={ez} r={4.5} fill="#3b82f6" stroke="#ef4444" strokeWidth={1.8} />;
                }
                if (e.type === 'chopper') {
                  return <polygon key={i} points={`${ex},${ez - 6} ${ex + 6},${ez} ${ex},${ez + 6} ${ex - 6},${ez}`} fill="#f8fafc" stroke="#3b82f6" strokeWidth={1.5} />;
                }
                if (e.type === 'boss') {
                  return <circle key={i} cx={ex} cy={ez} r={7} fill="#dc2626" stroke="#fde047" strokeWidth={2} />;
                }
                if (e.type === 'hospital') {
                  return <rect key={i} x={ex - 6.5} y={ez - 6.5} width={13} height={13} rx={2} fill="#10b981" stroke="#fff" strokeWidth={1.4} />;
                }
                if (e.type === 'pd') {
                  return <rect key={i} x={ex - 6} y={ez - 6} width={12} height={12} rx={2} fill="#2563eb" stroke="#93c5fd" strokeWidth={1.2} />;
                }
                if (e.type === 'arena') {
                  return <circle key={i} cx={ex} cy={ez} r={9} fill="none" stroke="#ff4d6d" strokeWidth={2} />;
                }
                if (e.type === 'race') {
                  return <rect key={i} x={ex - 5.5} y={ez - 5.5} width={11} height={11} rx={1.5} fill="#facc15" stroke="#0f172a" strokeWidth={1.2} />;
                }
                if (e.type === 'tank') {
                  return <rect key={i} x={ex - 6} y={ez - 4.5} width={12} height={9} rx={1.5} fill="#84cc16" stroke="#0f172a" strokeWidth={1.2} />;
                }
                if (e.type === 'heli') {
                  return <polygon key={i} points={`${ex},${ez - 6.5} ${ex + 6.5},${ez} ${ex},${ez + 6.5} ${ex - 6.5},${ez}`} fill="#ef4444" stroke="#fde047" strokeWidth={1.5} />;
                }
                if (e.type === 'loot') {
                  return <rect key={i} x={ex - 3.5} y={ez - 3.5} width={7} height={7} fill="#fde047" />;
                }
                if (e.type === 'enemy') {
                  return <circle key={i} cx={ex} cy={ez} r={3.8} fill="#ff4d6d" />;
                }
                if (e.type === 'crystal') {
                  return <polygon key={i} points={`${ex},${ez - 4.5} ${ex + 4},${ez} ${ex},${ez + 4.5} ${ex - 4},${ez}`} fill="#38f3ff" />;
                }
                if (e.type === 'vehicle') {
                  return <circle key={i} cx={ex} cy={ez} r={2.8} fill="#cbd5e1" />;
                }
                if (e.type === 'mission') {
                  return <circle key={i} cx={ex} cy={ez} r={10} fill="none" stroke="#ff6b4a" strokeWidth={2.4} />;
                }
                return null;
              })}

              {/* Ferris Wheel marker */}
              <circle cx={toMap(194)} cy={toMap(0)} r={8} fill="none" stroke="#fbbf24" strokeWidth={2} />

              {/* Player arrow */}
              <g transform={`translate(${px}, ${pz}) rotate(${-deg})`}>
                <polygon points="0,9 -6.5,-7 0,-3.5 6.5,-7" fill="#ffffff" stroke="#06d6e8" strokeWidth={1.5} />
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Fast Travel & Legend */}
        <div className="flex w-full flex-col justify-between p-5 md:w-72">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">Fast Travel</h3>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Close map"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {FAST_TRAVEL_POINTS.map((pt) => (
                <button
                  key={pt.id}
                  onClick={() => onFastTravel(pt.x, pt.z, pt.yaw)}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left text-xs font-semibold text-white transition-colors hover:border-cyan-400/50 hover:bg-cyan-400/15"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                    {pt.name}
                  </span>
                  <Navigation className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Legend</div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" />Garage</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-[#ff6b4a]" />Shop Kiosk</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500 ring-1 ring-white" />Hospital</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />Vice PD</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-lime-500" />Battle Tank</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rotate-45 bg-red-500 ring-1 ring-amber-300" />Attack Heli</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-rose-500" />Arena</div>
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-yellow-400" />Race / Loot</div>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-cyan-400 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-300"
          >
            Back to City [M]
          </button>
        </div>
      </div>
    </div>
  );
};
