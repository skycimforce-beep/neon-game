import { AlertTriangle, Flame, Sparkles, Swords, Trophy } from 'lucide-react';

export const ArcadeBanner = ({ banner, onDismiss }) => {
  if (!banner) return null;

  const isGold = banner.kind === 'golden';
  const isFever = banner.kind === 'fever';
  const isAchievement = banner.kind === 'achievement';
  const isNemesis = banner.kind === 'nemesis';
  const isBreak = banner.kind === 'break';
  const isEliminated = banner.kind === 'eliminated';

  if (isAchievement) {
    return (
      <div
        key={banner.id}
        onClick={onDismiss}
        className="absolute top-16 inset-x-3 z-[95] pointer-events-auto cursor-pointer flex justify-center"
      >
        <div
          className="w-full max-w-sm rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-950/95 via-gray-900/95 to-yellow-950/95 p-3 shadow-[0_0_35px_rgba(251,191,36,0.65)] flex items-center gap-3 holo-foil"
          style={{ animation: 'card-pop 0.35s ease-out forwards' }}
        >
          <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300 flex items-center justify-center text-2xl shrink-0">
            {banner.badge || '🏆'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-black font-cyber text-amber-300 tracking-widest flex items-center gap-1">
              <Trophy size={11} /> HIDDEN ACHIEVEMENT UNLOCKED!
            </div>
            <div className="text-sm font-black text-white truncate">{banner.title}</div>
            <div className="text-[11px] text-amber-200/90 font-bold">{banner.subtitle}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      key={banner.id}
      onClick={onDismiss}
      className="absolute inset-0 z-[85] flex items-center justify-center pointer-events-auto cursor-pointer bg-black/35 backdrop-blur-[1px]"
    >
      <div
        className="w-full flex flex-col items-center justify-center overflow-hidden shadow-2xl"
        style={{ animation: 'warning-slam 1.35s ease-out forwards' }}
      >
        {/* Top hazard stripe */}
        <div className={`w-full h-3 ${
          isGold || isBreak
            ? 'warning-stripes-gold'
            : isFever
              ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400'
              : 'warning-stripes'
        }`} />

        {/* Main neon band */}
        <div
          className={`w-full py-5 px-4 text-center flex flex-col items-center justify-center gap-1 border-y-2 ${
            isEliminated
              ? 'bg-red-950/95 border-red-400 shadow-[0_0_60px_rgba(239,68,68,0.9)]'
              : isBreak
                ? 'bg-gradient-to-r from-amber-950/95 via-orange-950/95 to-rose-950/95 border-amber-300 shadow-[0_0_55px_rgba(251,191,36,0.85)]'
                : isGold
                  ? 'bg-amber-950/95 border-yellow-300 shadow-[0_0_50px_rgba(251,191,36,0.75)]'
                  : isFever
                    ? 'bg-gradient-to-r from-rose-950/95 via-amber-950/95 to-cyan-950/95 border-amber-300 shadow-[0_0_55px_rgba(244,63,94,0.8)]'
                    : 'bg-rose-950/95 border-rose-400 shadow-[0_0_55px_rgba(244,63,94,0.8)]'
          }`}
        >
          <div className={`text-[11px] font-black font-cyber tracking-[0.3em] uppercase flex items-center gap-1.5 ${
            isGold || isBreak ? 'text-yellow-300' : (isFever ? 'text-amber-300' : 'text-rose-300')
          }`}>
            {isGold ? <Sparkles size={14} /> : isFever || isBreak ? <Flame size={14} /> : isNemesis || isEliminated ? <Swords size={14} /> : <AlertTriangle size={14} />}
            {banner.code}
            {isGold ? <Sparkles size={14} /> : isFever || isBreak ? <Flame size={14} /> : isNemesis || isEliminated ? <Swords size={14} /> : <AlertTriangle size={14} />}
          </div>

          <div
            className={`text-2xl sm:text-3xl font-black font-cyber tracking-wider ${
              isEliminated
                ? 'text-red-300 border-4 border-red-400 px-4 py-1 rounded-xl bg-black/50 animate-stamp-eliminated'
                : isBreak
                  ? 'text-amber-200'
                  : isGold
                    ? 'text-yellow-200'
                    : 'text-white'
            }`}
            style={
              isEliminated
                ? undefined
                : { animation: isNemesis || (!isGold && !isFever && !isBreak) ? 'glitch-tear 0.45s ease-in-out 2' : 'text-glow 0.8s ease-in-out infinite' }
            }
          >
            {banner.title}
          </div>

          {banner.subtitle && (
            <div className="text-xs font-bold text-white/90 bg-black/40 px-3 py-1 rounded-full mt-1 border border-white/15">
              {banner.subtitle}
            </div>
          )}
        </div>

        {/* Bottom hazard stripe */}
        <div className={`w-full h-3 ${
          isGold || isBreak
            ? 'warning-stripes-gold'
            : isFever
              ? 'bg-gradient-to-r from-cyan-400 via-rose-500 to-amber-400'
              : 'warning-stripes'
        }`} />
      </div>
    </div>
  );
};
