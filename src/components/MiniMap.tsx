import React from 'react';
import { MinimapEntity } from '../game/types';

interface MiniMapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  entities: MinimapEntity[];
  districtName: string;
  onOpenMap?: () => void;
}

const WORLD_SPAN = 155; // maps -155..155 to 0..160
const MAP_SIZE = 148;

function toMap(val: number): number {
  return ((val + WORLD_SPAN) / (WORLD_SPAN * 2)) * MAP_SIZE;
}

const ROADS = [-90, -30, 30, 90];

export const MiniMap: React.FC<MiniMapProps> = ({
  playerX,
  playerZ,
  playerYaw,
  entities,
  districtName,
  onOpenMap,
}) => {
  const px = toMap(playerX);
  const pz = toMap(playerZ);
  // yaw = 0 faces +Z (down on SVG), positive yaw turns CCW (+X)
  const deg = (playerYaw * 180) / Math.PI;

  return (
    <button
      type="button"
      onClick={onOpenMap}
      title="Open Full Map (M)"
      className="pointer-events-auto rounded-xl border border-white/15 bg-[#0b1220]/88 p-2 text-left shadow-xl transition-colors hover:border-cyan-400/50"
    >
      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#244659]">
        <svg width={MAP_SIZE} height={MAP_SIZE} viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`} aria-label="Jammu and Kashmir Radar">
          {/* Landmass */}
          <rect x={toMap(-138)} y={toMap(-128)} width={toMap(114) - toMap(-138)} height={toMap(128) - toMap(-128)} fill="#2a3645" />
          {/* Snowy Dal Lake Bank */}
          <rect x={toMap(114)} y={toMap(-128)} width={toMap(152) - toMap(114)} height={toMap(128) - toMap(-128)} fill="#9eb0bf" />
          {/* Deodar Cedar Pier */}
          <rect x={toMap(144)} y={toMap(-8)} width={toMap(196) - toMap(144)} height={toMap(8) - toMap(-8)} fill="#6f533c" />
          {/* Chinar Chowk Plaza */}
          <circle cx={toMap(0)} cy={toMap(0)} r={9} fill="#8c4e2a" />
          {/* Roads */}
          {ROADS.map((r) => (
            <g key={r}>
              <line x1={toMap(r)} y1={toMap(-124)} x2={toMap(r)} y2={toMap(124)} stroke="#425069" strokeWidth={5.5} />
              <line x1={toMap(-124)} y1={toMap(r)} x2={toMap(112)} y2={toMap(r)} stroke="#425069" strokeWidth={5.5} />
            </g>
          ))}

          {/* Entities */}
          {entities.map((e, i) => {
            const ex = toMap(e.x);
            const ez = toMap(e.z);
            if (e.type === 'garage') {
              return <rect key={i} x={ex - 4} y={ez - 4} width={8} height={8} rx={1.5} fill="#06d6e8" stroke="#082f49" strokeWidth={1} />;
            }
            if (e.type === 'ramp') {
              return <rect key={i} x={ex - 2} y={ez - 2} width={4} height={4} fill="#f59e0b" opacity={0.85} />;
            }
            if (e.type === 'crystal') {
              return <polygon key={i} points={`${ex},${ez - 3.2} ${ex + 2.8},${ez} ${ex},${ez + 3.2} ${ex - 2.8},${ez}`} fill="#38f3ff" />;
            }
            if (e.type === 'vehicle') {
              return <circle key={i} cx={ex} cy={ez} r={2.0} fill="#cbd5e1" />;
            }
            if (e.type === 'shop') {
              return <rect key={i} x={ex - 3} y={ez - 3} width={6} height={6} rx={1} fill="#ff6b4a" />;
            }
            if (e.type === 'atm') {
              return <rect key={i} x={ex - 2.2} y={ez - 2.2} width={4.4} height={4.4} rx={0.8} fill="#34d399" />;
            }
            if (e.type === 'police') {
              return <circle key={i} cx={ex} cy={ez} r={2.8} fill="#3b82f6" stroke="#ef4444" strokeWidth={1.1} />;
            }
            if (e.type === 'chopper') {
              return <polygon key={i} points={`${ex},${ez - 3.6} ${ex + 3.6},${ez} ${ex},${ez + 3.6} ${ex - 3.6},${ez}`} fill="#f8fafc" stroke="#3b82f6" strokeWidth={0.9} />;
            }
            if (e.type === 'boss') {
              return <circle key={i} cx={ex} cy={ez} r={4.2} fill="#dc2626" stroke="#fde047" strokeWidth={1.2} />;
            }
            if (e.type === 'hospital') {
              return <rect key={i} x={ex - 3.2} y={ez - 3.2} width={6.4} height={6.4} rx={1} fill="#10b981" stroke="#fff" strokeWidth={0.8} />;
            }
            if (e.type === 'pd') {
              return <rect key={i} x={ex - 3} y={ez - 3} width={6} height={6} rx={1} fill="#2563eb" />;
            }
            if (e.type === 'arena') {
              return <circle key={i} cx={ex} cy={ez} r={4.2} fill="none" stroke="#ff4d6d" strokeWidth={1.4} />;
            }
            if (e.type === 'race') {
              return <rect key={i} x={ex - 3} y={ez - 3} width={6} height={6} fill="#facc15" />;
            }
            if (e.type === 'tank') {
              return <rect key={i} x={ex - 3.2} y={ez - 2.4} width={6.4} height={4.8} rx={0.8} fill="#84cc16" stroke="#0f172a" strokeWidth={0.8} />;
            }
            if (e.type === 'heli') {
              return <polygon key={i} points={`${ex},${ez - 3.8} ${ex + 3.8},${ez} ${ex},${ez + 3.8} ${ex - 3.8},${ez}`} fill="#ef4444" stroke="#fde047" strokeWidth={0.9} />;
            }
            if (e.type === 'loot') {
              return <rect key={i} x={ex - 2} y={ez - 2} width={4} height={4} fill="#fde047" />;
            }
            if (e.type === 'enemy') {
              return <circle key={i} cx={ex} cy={ez} r={2.6} fill="#ff4d6d" />;
            }
            if (e.type === 'mission') {
              return <circle key={i} cx={ex} cy={ez} r={5.5} fill="none" stroke="#ff6b4a" strokeWidth={1.8} />;
            }
            return null;
          })}

          {/* Player heading triangle (tip points toward +Z when yaw=0) */}
          <g transform={`translate(${px}, ${pz}) rotate(${-deg})`}>
            <polygon points="0,5.5 -4,-4.5 0,-2.2 4,-4.5" fill="#ffffff" stroke="#06d6e8" strokeWidth={1.1} />
          </g>
        </svg>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5 text-[11px] font-medium text-slate-200">
        <span className="truncate">{districtName}</span>
        <span className="font-display tabular-nums text-cyan-300">M</span>
      </div>
    </button>
  );
};
