import { useEffect, useRef, useState } from 'react';
import { Sparkles, X, Coins, Ticket, Hexagon, Zap } from 'lucide-react';
import { DAILY_WHEEL_SEGMENTS, rollWheelSegment } from '../data/dailyWheel';
import { sfx } from '../utils/soundFX';

const SEG_COUNT = DAILY_WHEEL_SEGMENTS.length;
const SEG_ANGLE = 360 / SEG_COUNT;

const polarToCartesian = (cx, cy, r, angleDeg) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const describeSlice = (cx, cy, r, startAngle, endAngle) => {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
};

export const LuckyWheelModal = ({ isOpen, streak = 0, onClose, onSpinComplete }) => {
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'spinning' | 'won'
  const [wonSegment, setWonSegment] = useState(null);
  const rafRef = useRef(0);
  const lastTickIdxRef = useRef(-1);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  if (!isOpen) return null;

  const handleSpin = () => {
    if (phase !== 'idle') return;
    sfx.init();
    const { index, segment } = rollWheelSegment();
    setPhase('spinning');
    setWonSegment(null);

    const startRot = rotation;
    // Align target slice center directly under the top pointer (0 deg)
    const sliceCenter = index * SEG_ANGLE + SEG_ANGLE / 2;
    const targetMod = (360 - sliceCenter) % 360;
    const currentMod = ((startRot % 360) + 360) % 360;
    const deltaMod = (targetMod - currentMod + 360) % 360;
    const extraSpins = 5 + Math.floor(Math.random() * 2);
    const totalDelta = extraSpins * 360 + deltaMod;
    const duration = 3800;
    const startTime = performance.now();
    lastTickIdxRef.current = Math.floor(startRot / SEG_ANGLE);

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const curRot = startRot + totalDelta * eased;
      setRotation(curRot);

      const tickIdx = Math.floor(curRot / SEG_ANGLE);
      if (tickIdx !== lastTickIdxRef.current) {
        lastTickIdxRef.current = tickIdx;
        sfx.playWheelTick(0.9 + t * 0.45);
        if (t > 0.72) sfx.haptic(8);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setWonSegment(segment);
        setPhase('won');
        const isHigh = segment.tier === 'ur' || segment.tier === 'ssr' || segment.tier === 'epic';
        sfx.playRareChime(segment.tier === 'ur');
        sfx.haptic(isHigh ? [30, 20, 50] : 25);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handleClaim = () => {
    if (!wonSegment) return;
    const seg = wonSegment;
    setPhase('idle');
    setWonSegment(null);
    onSpinComplete(seg);
  };

  const nextStreakBonus = Math.min(streak, 5) * 20;

  return (
    <div className="absolute inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-amber-400/80 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_55px_rgba(251,191,36,0.35)]">
        <div className="bg-gradient-to-r from-amber-950 via-gray-900 to-rose-950 p-4 border-b border-amber-700/50 flex items-center justify-between shrink-0">
          <div>
            <div className="text-[10px] font-black font-cyber text-amber-300 tracking-widest flex items-center gap-1">
              <Sparkles size={12} /> DAILY CYBER WHEEL
            </div>
            <h3 className="text-lg font-black text-white">🎡 每日霓虹幸運輪盤</h3>
          </div>
          {phase !== 'spinning' && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-gray-800 text-gray-300 hover:text-white"
              aria-label="關閉"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="p-4 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-3 text-center">
          <div className="text-[11px] font-bold text-amber-200/90 bg-amber-950/50 border border-amber-700/40 rounded-xl px-3 py-1.5">
            🔥 每日免費旋轉 1 次！連簽加成額外 +{nextStreakBonus} G（每連簽 3 天加送 1 核心）
          </div>

          {/* Pointer + SVG Wheel */}
          <div className="relative flex flex-col items-center justify-center pt-3">
            {/* Pointer Arrow */}
            <div className="absolute top-0 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.95)]" />

            <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full p-2 bg-gradient-to-br from-amber-400 via-rose-500 to-cyan-400 shadow-[0_0_32px_rgba(251,191,36,0.4)]">
              {/* Outer LED Rim Dots */}
              {Array.from({ length: 16 }).map((_, i) => {
                const rad = (i * 22.5 * Math.PI) / 180;
                const left = 50 + Math.cos(rad) * 48.2;
                const top = 50 + Math.sin(rad) * 48.2;
                return (
                  <span
                    key={i}
                    className={`absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${i % 2 === 0 ? 'bg-yellow-200' : 'bg-cyan-200'} ${phase === 'spinning' ? 'animate-ping' : 'animate-pulse'}`}
                    style={{ left: `${left}%`, top: `${top}%` }}
                  />
                );
              })}

              <svg
                viewBox="0 0 260 260"
                className="w-full h-full rounded-full bg-gray-950"
                style={{ transform: `rotate(${rotation}deg)` }}
              >
                {DAILY_WHEEL_SEGMENTS.map((seg, i) => {
                  const startA = i * SEG_ANGLE;
                  const endA = startA + SEG_ANGLE;
                  const midA = startA + SEG_ANGLE / 2;
                  const labelPos = polarToCartesian(130, 130, 82, midA);
                  return (
                    <g key={seg.id}>
                      <path
                        d={describeSlice(130, 130, 126, startA, endA)}
                        fill={seg.color}
                        stroke="#030712"
                        strokeWidth="2.5"
                      />
                      <g transform={`translate(${labelPos.x}, ${labelPos.y}) rotate(${midA})`}>
                        <text
                          x="0"
                          y="-6"
                          textAnchor="middle"
                          fontSize="16"
                          dominantBaseline="middle"
                        >
                          {seg.icon}
                        </text>
                        <text
                          x="0"
                          y="11"
                          textAnchor="middle"
                          fill={seg.text}
                          fontSize="10.5"
                          fontWeight="900"
                          dominantBaseline="middle"
                        >
                          {seg.short}
                        </text>
                      </g>
                    </g>
                  );
                })}
                <circle cx="130" cy="130" r="30" fill="#030712" stroke="#fbbf24" strokeWidth="3" />
              </svg>

              {/* Center SPIN button */}
              <button
                type="button"
                disabled={phase !== 'idle'}
                onClick={handleSpin}
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full font-black font-cyber text-xs border-2 border-white flex flex-col items-center justify-center transition-transform ${
                  phase === 'idle'
                    ? 'bg-gradient-to-br from-amber-400 via-yellow-300 to-rose-500 text-black shadow-[0_0_24px_rgba(251,191,36,0.9)] active:scale-90 animate-pulse'
                    : 'bg-gray-900 text-amber-300 opacity-90 cursor-default'
                }`}
              >
                {phase === 'spinning' ? '轉動中' : (phase === 'won' ? '中獎!' : 'SPIN!')}
              </button>
            </div>
          </div>

          {phase === 'won' && wonSegment ? (
            <div className="bg-gradient-to-r from-amber-950/90 via-rose-950/80 to-purple-950/90 border-2 border-amber-400 rounded-2xl p-3.5 space-y-2.5 holo-foil shrink-0">
              <div className="text-xs font-black font-cyber text-amber-300 tracking-widest">
                🎉 JACKPOT SIGNAL LOCKED
              </div>
              <div className="text-xl font-black text-white flex items-center justify-center gap-2">
                <span className="text-3xl">{wonSegment.icon}</span>
                <span>{wonSegment.label}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-black">
                {wonSegment.gold > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-yellow-950 border border-yellow-400/70 text-yellow-300 flex items-center gap-1">
                    <Coins size={12} /> +{wonSegment.gold}G
                  </span>
                )}
                {wonSegment.cores > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-950 border border-rose-400/70 text-rose-300 flex items-center gap-1">
                    <Hexagon size={12} /> +{wonSegment.cores} 核心
                  </span>
                )}
                {wonSegment.tickets > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-pink-950 border border-pink-400/70 text-pink-200 flex items-center gap-1">
                    <Ticket size={12} /> 單抽券 ×{wonSegment.tickets}
                  </span>
                )}
                {wonSegment.doubleGold > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-950 border border-amber-400/70 text-amber-200 flex items-center gap-1">
                    <Zap size={12} /> 下場雙倍護符 ×{wonSegment.doubleGold}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleClaim}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-110 text-black font-black text-base active:scale-95 transition-transform shadow-lg"
              >
                領取今日簽到獎勵！
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={phase !== 'idle'}
              onClick={handleSpin}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500 disabled:opacity-60 text-black font-black text-base active:scale-95 transition-transform shadow-[0_0_20px_rgba(251,191,36,0.45)]"
            >
              {phase === 'spinning' ? '🎡 命運解析中...' : '🎡 立即轉動霓虹輪盤！'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
