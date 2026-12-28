import { Sparkles, Star } from 'lucide-react';
import { VIRTUAL_GACHA_POOL } from '../data/gachaPool';

const BANNER_STYLES = {
  sakura_up: {
    bg: 'from-pink-950 via-rose-900/80 to-fuchsia-950',
    border: 'border-pink-400/70',
    glow: 'rgba(244, 114, 182, 0.5)',
    tag: 'LIMITED // SAKURA RATE UP',
    tagClass: 'bg-pink-500 text-black'
  },
  cyber_up: {
    bg: 'from-cyan-950 via-blue-900/80 to-emerald-950',
    border: 'border-cyan-400/70',
    glow: 'rgba(34, 211, 238, 0.5)',
    tag: 'TECH MATRIX // CYBER UP',
    tagClass: 'bg-cyan-400 text-black'
  },
  shachiku_up: {
    bg: 'from-amber-950 via-orange-900/80 to-slate-900',
    border: 'border-amber-400/70',
    glow: 'rgba(245, 158, 11, 0.5)',
    tag: 'MIDNIGHT EXPRESS // UP',
    tagClass: 'bg-amber-400 text-black'
  },
  izakaya_up: {
    bg: 'from-orange-950 via-red-900/80 to-amber-950',
    border: 'border-yellow-400/70',
    glow: 'rgba(251, 146, 60, 0.5)',
    tag: 'NIGHT FEAST // IZAKAYA UP',
    tagClass: 'bg-yellow-400 text-black'
  },
  chuuni_up: {
    bg: 'from-fuchsia-950 via-purple-900/85 to-rose-950',
    border: 'border-fuchsia-400/70',
    glow: 'rgba(217, 70, 239, 0.55)',
    tag: 'DARK FLAME // UR + SSR UP',
    tagClass: 'bg-fuchsia-400 text-black'
  },
  mythic_up: {
    bg: 'from-rose-950 via-purple-950 to-cyan-950',
    border: 'border-rose-400/80',
    glow: 'rgba(244, 63, 94, 0.6)',
    tag: 'MYTHIC MIRACLE // UR RATE UP',
    tagClass: 'bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300 text-black'
  },
  classic: {
    bg: 'from-slate-900 via-blue-950/80 to-indigo-950',
    border: 'border-blue-400/60',
    glow: 'rgba(59, 130, 246, 0.45)',
    tag: 'ALL 33 ITEMS // STANDARD',
    tagClass: 'bg-blue-400 text-black'
  }
};

export const ShopBannerHero = ({ theme, ownedIds = new Set() }) => {
  if (!theme) return null;
  const style = BANNER_STYLES[theme.id] || BANNER_STYLES.classic;

  const featuredItems = theme.featuredSet
    ? VIRTUAL_GACHA_POOL.filter((i) => i.set === theme.featuredSet)
    : VIRTUAL_GACHA_POOL.filter((i) => i.rarity === 'UR').slice(0, 3);

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-2xl border-2 ${style.border} bg-gradient-to-br ${style.bg} p-4 shadow-xl holo-foil`}>
      {/* Ambient spotlight */}
      <div
        className="absolute -right-6 -top-6 w-40 h-40 rounded-full blur-2xl pointer-events-none opacity-80"
        style={{ background: `radial-gradient(circle, ${style.glow} 0%, transparent 70%)` }}
      />
      <div className="absolute inset-0 cyber-scanlines opacity-50 pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[9px] font-black font-cyber px-2 py-0.5 rounded-full tracking-wider ${style.tagClass}`}>
            {style.tag}
          </span>
          <span className="text-[10px] font-black text-amber-300 flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-full border border-amber-400/40">
            <Star size={10} fill="currentColor" /> UP 機率 60%
          </span>
        </div>

        <div>
          <h3 className="text-white font-black text-lg leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            {theme.name}
          </h3>
          <p className="text-[11px] text-gray-200/85 mt-0.5">{theme.desc}</p>
        </div>

        {/* Floating Featured Equipment Trio Showcase */}
        <div className="grid grid-cols-3 gap-2 mt-1">
          {featuredItems.slice(0, 3).map((item, idx) => {
            const sym = item.emoji || item.extra || item.icon || '✨';
            const isOwned = ownedIds.has(item.id);
            return (
              <div
                key={item.id}
                className="bg-black/45 backdrop-blur-sm border border-white/15 rounded-xl p-2 flex flex-col items-center text-center gap-1 relative"
                style={{ animation: `float-idle ${2.6 + idx * 0.4}s ease-in-out infinite` }}
              >
                <span className={`text-[8px] font-black px-1.5 py-0.2 rounded absolute top-1 right-1 ${
                  item.rarity === 'UR' ? 'bg-rose-500 text-white' : 'bg-amber-400 text-black'
                }`}>
                  {item.rarity}
                </span>
                <span className="text-2xl mt-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.45)]">{sym}</span>
                <span className="text-[10px] font-black text-white leading-tight line-clamp-1 w-full">
                  {item.item.replace(/【.*?】/, '')}
                </span>
                {isOwned ? (
                  <span className="text-[9px] text-emerald-300 font-bold">✓ 已持有</span>
                ) : (
                  <span className="text-[9px] text-amber-300/90 font-bold flex items-center gap-0.5">
                    <Sparkles size={9} /> UP!
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
