import { useState } from 'react';
import { Gift, Sparkles, Ticket, Coins, Hexagon, Zap } from 'lucide-react';
import { sfx } from '../utils/soundFX';

export const LootBoxModal = ({ lootBox, onCrackTap, onClaim }) => {
  const [taps, setTaps] = useState(0);
  if (!lootBox) return null;

  const isOpened = taps >= 3;
  const isJackpot = lootBox.tier === 'jackpot';
  const isEpic = lootBox.tier === 'epic';

  const handleTapCrate = () => {
    if (isOpened) return;
    const next = taps + 1;
    setTaps(next);
    if (next < 3) {
      sfx.playBoxHit(next);
      sfx.haptic(20);
      if (onCrackTap) onCrackTap(next, false);
    } else {
      sfx.playBoxOpen(isJackpot || isEpic);
      sfx.haptic(isJackpot ? [40, 30, 60] : [30, 20, 30]);
      if (onCrackTap) onCrackTap(next, true, lootBox.tier);
    }
  };

  const handleConfirm = () => {
    setTaps(0);
    onClaim(lootBox);
  };

  return (
    <div className="absolute inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm flex flex-col items-center text-center gap-4">
        {!isOpened ? (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/90 border border-amber-400/70 text-amber-300 text-[11px] font-black font-cyber tracking-widest shadow-[0_0_20px_rgba(251,191,36,0.4)]">
              <Gift size={13} /> VICTORY AIRDROP // 戰利品空投箱
            </div>
            <h3 className="text-xl font-black text-white">
              {taps === 0 ? '點擊賽博補給箱敲開驚喜！' : (taps === 1 ? '裂縫擴散中！再點 2 下！' : '能量臨界！最後一擊引爆！')}
            </h3>

            {/* Interactive Cracking Crate */}
            <button
              type="button"
              onClick={handleTapCrate}
              className={`relative w-44 h-44 rounded-3xl border-2 flex flex-col items-center justify-center transition-all active:scale-90 ${
                taps === 2
                  ? 'bg-gradient-to-br from-amber-900/90 via-rose-900/80 to-purple-950 border-amber-300 shadow-[0_0_55px_rgba(251,191,36,0.85)] animate-[camera-shake_0.25s_infinite]'
                  : taps === 1
                    ? 'bg-gradient-to-br from-cyan-900/85 to-indigo-950 border-cyan-300 shadow-[0_0_35px_rgba(34,211,238,0.65)] scale-105'
                    : 'bg-gradient-to-br from-gray-900 via-cyan-950 to-gray-950 border-cyan-500/80 shadow-[0_0_25px_rgba(34,211,238,0.4)] animate-[float-idle_2.4s_ease-in-out_infinite]'
              }`}
            >
              <div className="text-6xl drop-shadow-[0_0_18px_rgba(255,255,255,0.45)]">
                {taps === 2 ? '💥' : (taps === 1 ? '⚡' : '🎁')}
              </div>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`w-6 h-1.5 rounded-full transition-all ${
                      taps >= step ? 'bg-amber-400 shadow-[0_0_8px_gold]' : 'bg-gray-700'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-black text-cyan-200 mt-2 flex items-center gap-1">
                <Zap size={12} className="text-amber-300" /> 點擊充能敲開 ({taps}/3)
              </span>
            </button>
          </>
        ) : (
          <div
            className={`w-full rounded-3xl border-2 p-6 flex flex-col items-center gap-4 holo-foil ${
              isJackpot
                ? 'bg-gradient-to-b from-rose-950 via-purple-950 to-gray-950 border-amber-300 shadow-[0_0_65px_rgba(251,191,36,0.75)]'
                : isEpic
                  ? 'bg-gradient-to-b from-purple-950 via-indigo-950 to-gray-950 border-purple-400 shadow-[0_0_45px_rgba(168,85,247,0.6)]'
                  : 'bg-gradient-to-b from-cyan-950 via-gray-900 to-gray-950 border-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.45)]'
            }`}
            style={{ animation: 'stamp-slam 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
          >
            <div className="text-xs font-black font-cyber tracking-[0.25em] text-amber-300 flex items-center gap-1.5">
              <Sparkles size={14} /> {isJackpot ? 'MIRACLE JACKPOT!! 奇蹟大獎' : (isEpic ? 'EPIC SUPPLY // 稀有空投' : 'SUPPLY CRACKED // 補給開啟')} <Sparkles size={14} />
            </div>

            <div className="text-5xl drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">
              {lootBox.tickets > 0 ? '🎫' : (lootBox.cores > 0 ? '💠' : '💰')}
            </div>

            <div className="text-lg font-black text-white">{lootBox.title}</div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {lootBox.gold > 0 && (
                <span className="px-3 py-1.5 rounded-xl bg-yellow-950/80 border border-yellow-400/70 text-yellow-300 font-black text-sm flex items-center gap-1">
                  <Coins size={15} /> +{lootBox.gold} G
                </span>
              )}
              {lootBox.cores > 0 && (
                <span className="px-3 py-1.5 rounded-xl bg-rose-950/80 border border-rose-400/70 text-rose-300 font-black text-sm flex items-center gap-1">
                  <Hexagon size={15} /> +{lootBox.cores} 資料核心
                </span>
              )}
              {lootBox.tickets > 0 && (
                <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black text-sm flex items-center gap-1 shadow-[0_0_16px_rgba(251,191,36,0.7)]">
                  <Ticket size={15} /> 免費單抽券 ×{lootBox.tickets}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full mt-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-base active:scale-95 transition-transform shadow-lg"
            >
              收入囊中並查看戰報 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
