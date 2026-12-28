import { Cpu, Sparkles } from 'lucide-react';

export const WaveProtocolModal = ({ nextWave, choices = [], onSelect }) => {
  if (!choices || choices.length === 0) return null;

  return (
    <div className="absolute inset-0 z-50 bg-black/88 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm flex flex-col gap-3">
        <div className="text-center flex flex-col items-center gap-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/70 text-cyan-300 text-[11px] font-black font-cyber tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.4)]">
            <Cpu size={13} /> WAVE {nextWave} DEPLOY // 駭客協議三選一
          </div>
          <h3 className="text-xl font-black text-white tracking-wide mt-1">
            選擇本局戰術超頻增幅
          </h3>
          <p className="text-xs text-gray-400">
            隨機空投 3 張賽博協議，立刻強化接下來的波次戰鬥！
          </p>
        </div>

        <div className="flex flex-col gap-2.5 mt-1">
          {choices.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p)}
              className={`group relative overflow-hidden w-full text-left p-4 rounded-2xl border-2 bg-gradient-to-br ${p.accent} hover:brightness-110 active:scale-[0.97] transition-all shadow-lg ${
                p.rarity === 'UR' || p.rarity === 'SSR' ? 'holo-foil' : ''
              }`}
              style={{ animation: `card-pop ${0.24 + idx * 0.08}s ease-out forwards` }}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-black/50 border border-white/15 flex items-center justify-center text-2xl shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                  {p.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-base text-white truncate">{p.name}</span>
                    <span className="text-[10px] font-black font-cyber px-2 py-0.5 rounded bg-black/50 border border-white/20 shrink-0">
                      {p.tag}
                    </span>
                  </div>
                  <p className="text-xs text-gray-200/90 leading-relaxed mt-1">
                    {p.desc}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-end text-[10px] font-black tracking-wider opacity-80 group-hover:opacity-100">
                <Sparkles size={11} className="mr-1" /> 點擊注入此協議 →
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
