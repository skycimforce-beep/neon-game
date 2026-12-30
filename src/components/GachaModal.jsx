import { useEffect, useMemo, useRef, useState } from 'react';
import { Hexagon, Flame, Sparkles, Zap, Crown, Lock } from 'lucide-react';
import { SET_BONUSES } from '../data/gachaPool';
import { TiltCard } from './TiltCard';
import { sfx } from '../utils/soundFX';

export const GachaModal = ({ gachaState, currentRarityConfig, getRarityConfig, closeGacha, skipGacha, onChargeTap, onCardFlipReveal }) => {
  const [tapBoost, setTapBoost] = useState(0);
  const [flippedMap, setFlippedMap] = useState({});
  const [glitchingIdx, setGlitchingIdx] = useState(null);
  const flipTimerRef = useRef(null);

  useEffect(() => () => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
  }, []);

  const isMulti = gachaState.results.length > 1;
  // Deterministic fake-purple glitch reversal indices (up to 2 SSR/UR cards)
  const fakeoutSet = useMemo(() => {
    const out = new Set();
    if (!isMulti) return out;
    gachaState.results.forEach((r, idx) => {
      if ((r.rarity === 'SSR' || r.rarity === 'UR') && out.size < 2 && ((idx + (r.rarity === 'UR' ? 1 : 0)) % 2 === 0)) {
        out.add(idx);
      }
    });
    return out;
  }, [gachaState.results, isMulti]);

  if (gachaState.status === 'idle') return null;

  const allFlipped = !isMulti || gachaState.results.every((_, i) => flippedMap[i]);
  const sealedCount = isMulti ? gachaState.results.filter((_, i) => !flippedMap[i]).length : 0;

  const newCount = gachaState.results.filter(r => r.item?.type && !r.isDuplicate).length;
  const totalDupCores = gachaState.results.reduce((sum, r) => {
    if (!r.isDuplicate) return sum;
    return sum + (r.rarity === 'UR' ? 5 : (r.rarity === 'SSR' ? 3 : 1));
  }, 0);

  // Pick spotlight top pull for SSR/UR dramatic showcase header
  const topSpotlight = gachaState.results.find(r => r.rarity === 'UR') || gachaState.results.find(r => r.rarity === 'SSR') || null;
  const isUpgrading = gachaState.status === 'upgrading';
  const isHighRarity = gachaState.displayRarity === 'UR' || gachaState.displayRarity === 'SSR';
  const overclockPct = Math.min(100, tapBoost * 15);

  const beamColor = gachaState.displayRarity === 'UR'
    ? 'from-transparent via-rose-500/70 to-transparent'
    : gachaState.displayRarity === 'SSR'
      ? 'from-transparent via-amber-400/70 to-transparent'
      : gachaState.displayRarity === 'R'
        ? 'from-transparent via-purple-500/55 to-transparent'
        : 'from-transparent via-cyan-500/45 to-transparent';

  const handleClose = () => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    setTapBoost(0);
    setFlippedMap({});
    setGlitchingIdx(null);
    closeGacha();
  };

  const handleFlipCard = (idx, res) => {
    if (flippedMap[idx] || glitchingIdx !== null) return;
    const isHigh = res.rarity === 'UR' || res.rarity === 'SSR';
    if (fakeoutSet.has(idx)) {
      setGlitchingIdx(idx);
      sfx.playUpgradeGlitch();
      sfx.haptic([25, 20, 45]);
      flipTimerRef.current = setTimeout(() => {
        flipTimerRef.current = null;
        setGlitchingIdx(null);
        setFlippedMap((prev) => ({ ...prev, [idx]: true }));
        sfx.playCardFlip(true);
        if (onCardFlipReveal) onCardFlipReveal(res.rarity, true);
      }, 420);
      return;
    }
    setFlippedMap((prev) => ({ ...prev, [idx]: true }));
    sfx.playCardFlip(isHigh);
    if (isHigh) {
      sfx.haptic(25);
      if (onCardFlipReveal) onCardFlipReveal(res.rarity, false);
    }
  };

  const handleRevealAll = () => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    setGlitchingIdx(null);
    const next = {};
    gachaState.results.forEach((_, i) => { next[i] = true; });
    setFlippedMap(next);
    const top = gachaState.highestRarity;
    sfx.playCardFlip(top === 'UR' || top === 'SSR');
    if (onCardFlipReveal && (top === 'UR' || top === 'SSR')) {
      onCardFlipReveal(top, false);
    }
  };

  const handleCoreTap = () => {
    const next = tapBoost + 1;
    setTapBoost(next);
    if (onChargeTap) onChargeTap(next, gachaState.displayRarity);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md transition-opacity duration-500" />

      {(gachaState.status === 'charging' || isUpgrading) && (
        <div
          className="relative w-full h-full flex items-center justify-center overflow-hidden"
          style={isUpgrading ? { animation: 'glitch-tear 0.35s ease-in-out infinite' } : undefined}
        >
          {/* Vertical Cyber Light Pillar */}
          <div
            className={`absolute inset-y-0 w-36 bg-gradient-to-r ${beamColor} blur-2xl pointer-events-none transition-all duration-300 ${
              isUpgrading ? 'w-72 opacity-100 scale-x-125' : (isHighRarity ? 'opacity-85' : 'opacity-50')
            }`}
          />

          {/* Radial Energy Flare */}
          <div
            className="absolute w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-300"
            style={{
              background: gachaState.displayRarity === 'UR'
                ? 'radial-gradient(circle, rgba(244,63,94,0.55) 0%, rgba(168,85,247,0.28) 45%, transparent 72%)'
                : gachaState.displayRarity === 'SSR'
                  ? 'radial-gradient(circle, rgba(251,191,36,0.5) 0%, rgba(245,158,11,0.2) 45%, transparent 72%)'
                  : gachaState.displayRarity === 'R'
                    ? 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(34,211,238,0.35) 0%, transparent 70%)',
              transform: `scale(${1 + Math.min(tapBoost * 0.06, 0.5)})`
            }}
          />

          <button
            type="button"
            onClick={handleCoreTap}
            className={`relative flex items-center justify-center w-full h-full focus:outline-none ${isHighRarity || isUpgrading ? 'animate-[camera-shake_0.28s_infinite]' : ''}`}
          >
            {/* Outer Orbit Ring */}
            <div
              className={`absolute w-80 h-80 rounded-full border-2 border-dashed transition-transform duration-150 ${currentRarityConfig.ring1}`}
              style={{ animation: 'ring-spin-right 1.0s linear infinite', transform: `scale(${1 + Math.min(tapBoost * 0.035, 0.28)})` }}
            />
            {/* Middle Counter-Orbit Ring */}
            <div
              className={`absolute w-64 h-64 rounded-full border-[4px] border-dotted transition-transform duration-150 ${currentRarityConfig.ring2}`}
              style={{ animation: 'ring-spin-left 0.7s linear infinite' }}
            />
            {/* Inner High-Speed Pulse Ring */}
            <div
              className={`absolute w-48 h-48 rounded-full border border-white/40 animate-ping pointer-events-none`}
            />

            <div
              className={`relative flex flex-col items-center justify-center z-10 transition-transform duration-100 ${isUpgrading ? 'animate-[upgrade-burst_0.6s_ease-out]' : ''}`}
              style={{ animation: 'core-shake 0.09s infinite', transform: `scale(${1 + Math.min(tapBoost * 0.045, 0.35)})` }}
            >
              <div className="relative flex items-center justify-center">
                <Hexagon size={120} className={`${currentRarityConfig.color} drop-shadow-[0_0_30px_currentColor]`} fill="currentColor" />
                <div className="absolute font-black font-cyber text-black text-xl tracking-wider">
                  {isUpgrading ? '昇格!!' : '解析'}
                </div>
              </div>

              {isUpgrading ? (
                <div className="flex flex-col items-center gap-1.5 mt-7">
                  <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-600 via-amber-400 to-purple-600 text-black font-black text-base tracking-widest animate-bounce flex items-center gap-1.5 shadow-[0_0_30px_rgba(244,63,94,0.9)]">
                    <Flame size={18} /> 協議臨界！信號異變昇格！ <Flame size={18} />
                  </div>
                  <div className="text-xs font-cyber font-black text-amber-200 tracking-[0.25em]">
                    OVERRIDE // {gachaState.displayRarity} SIGNAL LOCKED
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 mt-7 w-64">
                  <div className={`${currentRarityConfig.color} font-black text-sm tracking-[0.25em] font-cyber`}>
                    解構資料包 ({gachaState.results.length} 連抽)...
                  </div>
                  {/* Interactive Overclock Charge Meter */}
                  <div className="w-full h-2 bg-gray-900/90 rounded-full overflow-hidden border border-cyan-500/40">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-150"
                      style={{ width: `${Math.max(12, overclockPct)}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-black text-cyan-200 bg-cyan-950/80 border border-cyan-500/60 px-3 py-1 rounded-full flex items-center gap-1 shadow-[0_0_12px_rgba(34,211,238,0.4)]">
                    <Zap size={12} className="text-amber-300" />
                    {tapBoost > 0 ? `手動超頻充能 ${overclockPct}% (x${tapBoost})！` : '連點核心注入超頻電弧！'}
                  </div>
                </div>
              )}
            </div>
          </button>

          {skipGacha && (
            <button
              type="button"
              onClick={() => { setTapBoost(0); skipGacha(); }}
              className="absolute bottom-8 right-5 z-30 px-3.5 py-2 rounded-full bg-gray-900/90 hover:bg-gray-800 border border-cyan-700/70 text-cyan-300 text-xs font-black tracking-wide active:scale-95 transition-transform"
            >
              略過動畫 ⏩
            </button>
          )}
        </div>
      )}

      {gachaState.status === 'revealed' && (
        <div className="relative flex flex-col items-center justify-between w-full h-full z-20 p-4 pt-6">
          {/* Background celebratory aura for SSR/UR */}
          {(gachaState.highestRarity === 'UR' || gachaState.highestRarity === 'SSR') && (
            <div
              className="absolute inset-0 pointer-events-none opacity-45"
              style={{
                background: gachaState.highestRarity === 'UR'
                  ? 'radial-gradient(circle at 50% 25%, rgba(244,63,94,0.45), rgba(168,85,247,0.2) 45%, transparent 75%)'
                  : 'radial-gradient(circle at 50% 25%, rgba(251,191,36,0.42), rgba(245,158,11,0.15) 45%, transparent 75%)'
              }}
            />
          )}

          <div className="text-center shrink-0 relative z-10 w-full max-w-sm">
            <span
              className={`font-black text-xl tracking-widest font-cyber ${getRarityConfig(gachaState.highestRarity).color}`}
              style={{ animation: gachaState.highestRarity === 'UR' || gachaState.highestRarity === 'SSR' ? 'text-glow 1.2s ease-in-out infinite' : undefined }}
            >
              {isMulti ? '✨ 十連重構解析結果 ✨' : getRarityConfig(gachaState.highestRarity).label}
            </span>
            {gachaState.isUpgrade && (
              <div className="text-xs text-rose-300 font-black mt-1 bg-rose-950/70 border border-rose-500/60 px-3 py-0.5 rounded-full inline-block animate-pulse">
                ⚡ 偽裝昇格奇蹟：突破底層機率限制！
              </div>
            )}

            {/* SSR/UR Spotlight Quote Cut-In Banner for multi-pulls (revealed after flip to avoid spoiling) */}
            {isMulti && topSpotlight && allFlipped && (
              <div className={`mt-2 p-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 holo-foil ${
                topSpotlight.rarity === 'UR'
                  ? 'bg-gradient-to-r from-rose-950/90 via-purple-950/90 to-gray-900 border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.5)]'
                  : 'bg-gradient-to-r from-amber-950/90 via-yellow-950/80 to-gray-900 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.4)]'
              }`}>
                <div className="text-3xl shrink-0 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">
                  {topSpotlight.item?.emoji || topSpotlight.item?.extra || topSpotlight.item?.icon || '✨'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-black font-cyber text-amber-300 flex items-center gap-1">
                    <Crown size={11} /> TOP SIGNAL // {topSpotlight.rarity} 焦點降臨
                  </div>
                  <div className="text-xs font-black text-white truncate">{topSpotlight.item?.item || topSpotlight.item}</div>
                  {(topSpotlight.item?.battleQuip || topSpotlight.item?.desc) && (
                    <div className="text-[10px] text-gray-300 truncate mt-0.5">
                      {topSpotlight.item?.battleQuip || `「${topSpotlight.item?.desc}」`}
                    </div>
                  )}
                </div>
              </div>
            )}

            {isMulti && !allFlipped && (
              <div className="text-[11px] font-black text-cyan-200 bg-cyan-950/80 border border-cyan-500/60 px-3 py-1 rounded-full inline-flex items-center gap-1.5 mt-2 animate-pulse">
                <Sparkles size={12} className="text-amber-300" />
                尚有 {sealedCount} 枚全息封條待解封・點擊單張翻牌或一鍵全開！
              </div>
            )}

            {gachaState.results.some(r => r.item?.type) && allFlipped && (
              <div className="flex items-center justify-center gap-2 mt-2 text-[11px] font-bold">
                {newCount > 0 && (
                  <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-600/60 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles size={11} /> 新收錄 {newCount} 件
                  </span>
                )}
                {totalDupCores > 0 && (
                  <span className="bg-cyan-950/80 text-cyan-300 border border-cyan-700/60 px-2.5 py-0.5 rounded-full">
                    重複轉化 +{totalDupCores} 資料核心
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 抽卡結果卡牌清單 */}
          <div className={`relative z-10 w-full overflow-y-auto touch-pan-y max-h-[64vh] pt-3 px-2 pb-2 my-auto ${isMulti ? 'grid grid-cols-2 gap-2.5 items-stretch' : 'flex flex-col items-center justify-center'}`}>
            {gachaState.results.map((res, i) => {
              const isFlipped = !isMulti || Boolean(flippedMap[i]);
              const isGlitching = glitchingIdx === i;
              const isFakeout = fakeoutSet.has(i);
              const cfg = getRarityConfig(res.rarity);
              const itemName = res.item.item || res.item;
              const dupCores = res.rarity === 'UR' ? 5 : (res.rarity === 'SSR' ? 3 : 1);
              const isVirtualNew = Boolean(res.item?.type) && !res.isDuplicate;
              const setInfo = res.item?.set && SET_BONUSES[res.item.set];
              const displaySymbol = res.item?.emoji || res.item?.extra || res.item?.icon;
              const isFoil = res.rarity === 'UR' || res.rarity === 'SSR';

              if (!isFlipped) {
                const sealBorder = isGlitching
                  ? 'border-amber-300 bg-gradient-to-br from-rose-950 via-purple-950 to-amber-900 shadow-[0_0_28px_rgba(251,191,36,0.9)] animate-glitch-reveal'
                  : (isFakeout || res.rarity === 'R'
                    ? 'border-purple-400/80 bg-gradient-to-br from-purple-950/90 via-gray-900 to-indigo-950/90 shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                    : (isFoil
                      ? 'border-amber-400/80 bg-gradient-to-br from-amber-950/85 via-gray-900 to-rose-950/85 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                      : 'border-cyan-500/70 bg-gradient-to-br from-cyan-950/85 via-gray-900 to-gray-950'));
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleFlipCard(i, res)}
                    className={`min-h-[126px] border-2 rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 text-center transition-transform active:scale-95 holo-foil ${sealBorder}`}
                  >
                    <Lock size={22} className={isGlitching ? 'text-amber-300' : (isFakeout || res.rarity === 'R' ? 'text-purple-300' : (isFoil ? 'text-amber-300' : 'text-cyan-300'))} />
                    <div className="text-[10px] font-black font-cyber tracking-widest text-white/90">
                      {isGlitching ? '⚡ 偽裝突破！昇格！' : '[SIGNAL SEALED]'}
                    </div>
                    <div className="text-[10px] text-cyan-200/80 font-bold">
                      {isGlitching ? 'OVERRIDE!' : '點擊解封'}
                    </div>
                  </button>
                );
              }

              return (
                <TiltCard
                  key={i}
                  enabled={res.rarity !== 'N'}
                  className={`bg-gray-900 border-2 ${cfg.border} ${isFoil ? 'holo-foil' : ''} ${isMulti ? 'p-3 pt-7 shadow-lg animate-card-flip' : `p-5 w-full max-w-sm ${cfg.shadow}`} rounded-xl flex flex-col justify-between items-center text-center relative`}
                  style={!isMulti ? { animation: `card-pop 0.35s ease-out forwards` } : undefined}
                >
                  {isVirtualNew && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-black absolute top-2 left-2 bg-gradient-to-r from-emerald-500 to-cyan-400 text-black shadow-[0_0_8px_rgba(16,185,129,0.7)] animate-pulse z-10">
                      NEW!
                    </span>
                  )}
                  <span className={`text-[10px] px-2 py-0.5 rounded font-black absolute top-2 right-2 z-10 ${cfg.badge}`}>
                    {res.rarity}
                  </span>

                  {displaySymbol && (
                    <div className={`${isMulti ? 'text-3xl mt-0.5 mb-1' : 'text-6xl mt-3 mb-2'} drop-shadow-[0_0_16px_rgba(255,255,255,0.4)]`}>
                      {displaySymbol}
                    </div>
                  )}

                  <div className={`${isMulti ? 'text-xs sm:text-sm' : 'mt-1 text-lg'} mb-1.5 font-black text-white leading-snug`}>
                    {itemName}
                  </div>

                  {setInfo && (
                    <div className="text-[10px] text-cyan-300/90 bg-cyan-950/60 border border-cyan-800/50 px-2 py-0.5 rounded-full mb-1.5 font-bold">
                      套裝：{setInfo.name.replace(' (3/3)', '')}
                    </div>
                  )}

                  {res.item.buff && (
                    <div className="text-[10px] text-yellow-300 bg-yellow-950/40 px-2 py-0.5 rounded border border-yellow-800/40 mb-1.5">
                      🔥 {res.item.buff}
                    </div>
                  )}

                  {res.item.desc && (
                    <div className={`${isMulti ? 'text-[10px]' : 'text-xs'} text-gray-400 leading-relaxed bg-gray-950/60 px-2 py-1.5 rounded-lg border border-gray-800/80 w-full mb-1.5`}>
                      「{res.item.desc}」
                    </div>
                  )}

                  {res.isDuplicate && (
                    <div className="text-[10px] text-cyan-400 font-bold mt-auto">
                      +{dupCores} 資料核心 / +100G
                    </div>
                  )}
                </TiltCard>
              );
            })}
          </div>

          {!allFlipped ? (
            <button
              type="button"
              onClick={handleRevealAll}
              className="relative z-10 bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500 text-black font-black text-lg py-3 px-8 rounded-full active:scale-95 transition-transform w-full max-w-sm mb-2 shrink-0 shadow-[0_0_24px_rgba(251,191,36,0.5)]"
            >
              ✨ 全部解封 ({sealedCount})
            </button>
          ) : (
            <button onClick={handleClose} className="relative z-10 bg-gradient-to-r from-cyan-700 to-blue-700 border-2 border-cyan-400 hover:from-cyan-600 hover:to-blue-600 text-white font-black text-lg py-3 px-8 rounded-full active:scale-95 transition-transform w-full max-w-sm mb-2 shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
              確認入庫
            </button>
          )}
        </div>
      )}
    </div>
  );
};
