import { useState } from 'react';
import { Hammer, Hexagon, Sparkles, X } from 'lucide-react';
import { sfx } from '../utils/soundFX';

const FORGE_COSTS = [2, 3, 5, 7, 10];
const FORGE_PERKS = [
  { lv: 1, title: '★1 初階共鳴', desc: '光束增粗・答對賞金 +5%' },
  { lv: 2, title: '★2 雙色輝光', desc: '粒子密度提升・答對賞金 +10%' },
  { lv: 3, title: '★3 稜鏡拖尾', desc: '解鎖粉金稜鏡雷射拖尾・賞金 +15%' },
  { lv: 4, title: '★4 新星共鳴', desc: '斬擊範圍爆增・答對賞金 +20%' },
  { lv: 5, title: '★5 極致覺醒', desc: '🌈 彩虹流光外框＋金色閃光・賞金 +25%' }
];

export const ForgeModal = ({ item, currentLevel = 0, dataCores = 0, onForge, onClose }) => {
  const [isForging, setIsForging] = useState(false);
  if (!item) return null;

  const isMax = currentLevel >= 5;
  const nextLevel = Math.min(5, currentLevel + 1);
  const cost = isMax ? 0 : FORGE_COSTS[currentLevel];
  const canAfford = !isMax && dataCores >= cost;
  const nextPerk = isMax ? FORGE_PERKS[4] : FORGE_PERKS[currentLevel];
  const symbol = item.emoji || item.extra || item.icon || '✨';

  const handleConfirmForge = () => {
    if (!canAfford || isForging) return;
    setIsForging(true);
    sfx.playCharge(0.55);
    sfx.haptic([20, 20, 40]);
    setTimeout(() => {
      sfx.playForgeImpact(nextLevel);
      sfx.haptic([40, 25, 65]);
      setIsForging(false);
      onForge(item, nextLevel, cost);
    }, 580);
  };

  return (
    <div className="absolute inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-fuchsia-400/80 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_55px_rgba(217,70,239,0.35)]">
        <div className="bg-gradient-to-r from-fuchsia-950 via-gray-900 to-amber-950 p-4 border-b border-fuchsia-700/50 flex items-center justify-between shrink-0">
          <div>
            <div className="text-[10px] font-black font-cyber text-fuchsia-300 tracking-widest flex items-center gap-1">
              <Hammer size={12} /> AWAKENING FORGE
            </div>
            <h3 className="text-lg font-black text-white">⚒️ 超頻覺醒鍛造台</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-gray-800 text-gray-300 hover:text-white"
            aria-label="關閉"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-3 text-center">
          {/* Furnace Stage */}
          <div className={`relative rounded-2xl border-2 p-5 transition-all holo-foil ${
            isForging
              ? 'border-amber-300 bg-gradient-to-br from-amber-900/90 via-rose-900/80 to-fuchsia-950 scale-[1.02] animate-[camera-shake_0.18s_infinite]'
              : currentLevel >= 5
                ? 'border-amber-300 bg-gradient-to-br from-rose-950 via-purple-950 to-cyan-950 shadow-[0_0_28px_rgba(251,191,36,0.5)]'
                : 'border-fuchsia-500/50 bg-gray-950/90'
          }`}>
            <div className="text-5xl mb-2 drop-shadow-[0_0_16px_rgba(255,255,255,0.45)]">{symbol}</div>
            <div className="text-sm font-black text-white break-words">{item.item}</div>
            <div className="flex items-center justify-center gap-1 mt-2 text-lg">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= currentLevel ? 'text-amber-300 drop-shadow-[0_0_8px_gold]' : 'text-gray-700'}
                >
                  ★
                </span>
              ))}
            </div>
            <div className="text-[11px] font-black font-cyber text-cyan-300 mt-1">
              {isMax ? '🌈 MAX AWAKENED // 終極覺醒' : `LEVEL ★${currentLevel} → ★${nextLevel}`}
            </div>
          </div>

          {/* Upgrade Preview */}
          <div className="bg-gray-950/90 border border-gray-800 rounded-2xl p-3 text-left space-y-1.5">
            <div className="text-xs font-black text-amber-300 flex items-center gap-1">
              <Sparkles size={13} /> {isMax ? '已解鎖全部覺醒特效！' : `下一階解鎖：${nextPerk.title}`}
            </div>
            <div className="text-xs text-gray-300">{nextPerk.desc}</div>
            <div className="grid grid-cols-1 gap-1 pt-1.5 border-t border-gray-800">
              {FORGE_PERKS.map((perk) => (
                <div
                  key={perk.lv}
                  className={`flex items-center justify-between text-[10px] px-2 py-1 rounded-lg ${
                    currentLevel >= perk.lv
                      ? 'bg-amber-950/50 text-amber-200 border border-amber-600/40'
                      : perk.lv === nextLevel
                        ? 'bg-fuchsia-950/50 text-fuchsia-200 border border-fuchsia-500/40'
                        : 'text-gray-500'
                  }`}
                >
                  <span className="font-black">{perk.title}</span>
                  <span>{perk.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between bg-rose-950/50 border border-rose-700/50 rounded-xl px-3 py-2 text-xs font-bold">
            <span className="text-rose-200 flex items-center gap-1">
              <Hexagon size={14} /> 持有資料核心
            </span>
            <span className="text-white font-cyber font-black">{dataCores}</span>
          </div>

          {!isMax ? (
            <button
              type="button"
              disabled={!canAfford || isForging}
              onClick={handleConfirmForge}
              className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-transform active:scale-95 ${
                canAfford
                  ? 'bg-gradient-to-r from-fuchsia-600 via-amber-500 to-rose-500 text-black shadow-[0_0_24px_rgba(217,70,239,0.5)]'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
            >
              <Hammer size={16} />
              {isForging
                ? '爐心超頻熔鑄中...'
                : canAfford
                  ? `注入 ${cost} 核心・覺醒鍛造至 ★${nextLevel}`
                  : `資料核心不足（需要 ${cost} 核心）`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-cyan-800 text-white font-black text-sm"
            >
              返回裝備欄
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
