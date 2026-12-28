import { Sparkles, Zap } from 'lucide-react';

const LIMIT_BREAK_THEMES = {
  sakura: {
    title: '🌸 奧義・櫻華千本亂舞',
    chant: '「千本桜、舞い散れ！」',
    sub: 'SAKURA OVERDRIVE // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '🌸',
    band: 'from-pink-950/95 via-rose-900/95 to-fuchsia-950/95 border-pink-300',
    accent: 'text-pink-200'
  },
  cyber: {
    title: '⚡ 奧義・量子電磁天罰',
    chant: '「システム完全掌握！」',
    sub: 'QUANTUM OVERRIDE // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '⚡',
    band: 'from-cyan-950/95 via-blue-900/95 to-emerald-950/95 border-cyan-300',
    accent: 'text-cyan-200'
  },
  shachiku: {
    title: '🚃 奧義・終電奇蹟百米衝刺',
    chant: '「まだ間に合う！全力ダッシュ！」',
    sub: 'DEADLINE MIRACLE // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '🚅',
    band: 'from-amber-950/95 via-orange-900/95 to-yellow-950/95 border-amber-300',
    accent: 'text-amber-200'
  },
  izakaya: {
    title: '🍻 奧義・生啤乾杯醉拳無雙',
    chant: '「とりあえず生で！乾杯！」',
    sub: 'IZAKAYA FEVER // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '🍻',
    band: 'from-orange-950/95 via-amber-900/95 to-rose-950/95 border-yellow-300',
    accent: 'text-yellow-200'
  },
  chuuni: {
    title: '👁️‍🗨️ 奧義・邪王真眼漆黑爆炎',
    chant: '「爆ぜろリアル！弾けろシナプス！」',
    sub: 'DARK FLAME MASTER // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '🔥',
    band: 'from-fuchsia-950/95 via-purple-900/95 to-rose-950/95 border-fuchsia-300',
    accent: 'text-fuchsia-200'
  },
  mythic: {
    title: '🌌 終焉奧義・虛數黑洞湮滅',
    chant: '「合格の奇跡、ここに降臨す！」',
    sub: 'MYTHIC SINGULARITY // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '🌌',
    band: 'from-rose-950/95 via-purple-950/95 to-cyan-950/95 border-amber-300',
    accent: 'text-amber-200'
  },
  default: {
    title: '⚡ 奧義・零式語譯超新星',
    chant: '「リミットブレイク！全解読開始！」',
    sub: 'LIMIT BREAK // 全干擾排除 ＋ 2 回合無敵 3X 暴擊',
    icon: '⚡',
    band: 'from-cyan-950/95 via-indigo-950/95 to-rose-950/95 border-cyan-300',
    accent: 'text-cyan-200'
  }
};

export const LimitBreakOverlay = ({ cutIn, onDismiss }) => {
  if (!cutIn) return null;
  const meta = LIMIT_BREAK_THEMES[cutIn.themeKey] || LIMIT_BREAK_THEMES.default;

  return (
    <div
      key={cutIn.id}
      onClick={onDismiss}
      className="absolute inset-0 z-[92] flex items-center justify-center bg-black/55 backdrop-blur-[2px] cursor-pointer overflow-hidden"
    >
      {/* Dramatic diagonal speed beam */}
      <div
        className={`w-[120%] -rotate-6 bg-gradient-to-r ${meta.band} border-y-4 py-6 px-6 shadow-[0_0_80px_rgba(34,211,238,0.85)] flex flex-col items-center text-center gap-1.5 holo-foil`}
        style={{ animation: 'warning-slam 1.45s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
      >
        <div className="flex items-center gap-2 text-[11px] font-black font-cyber tracking-[0.35em] text-amber-300 uppercase">
          <Zap size={14} fill="currentColor" /> LIMIT BREAK // ULTIMATE ACTIVATED <Zap size={14} fill="currentColor" />
        </div>

        <div className="flex items-center justify-center gap-3 my-1">
          <span className="text-4xl sm:text-5xl drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] animate-bounce">
            {meta.icon}
          </span>
          <div className="text-left">
            <div className="text-xs font-black text-white/90 tracking-widest">
              {meta.chant}
            </div>
            <div
              className="text-xl sm:text-2xl font-black text-white tracking-wider"
              style={{ animation: 'text-glow 0.7s ease-in-out infinite' }}
            >
              {meta.title}
            </div>
          </div>
        </div>

        <div className={`text-[11px] font-black font-cyber bg-black/50 px-3.5 py-1 rounded-full border border-white/25 flex items-center gap-1.5 ${meta.accent}`}>
          <Sparkles size={12} /> {meta.sub}
        </div>
      </div>
    </div>
  );
};
