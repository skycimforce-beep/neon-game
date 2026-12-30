import { useEffect, useState } from 'react';
import { Brain, Zap, Trophy, Coins, CheckCircle2, Swords, Flame, Sparkles, Crown, Award, Share2 } from 'lucide-react';
import { RubyText } from './RubyText';
import { SkillRadarChart } from './SkillRadarChart';
import { sfx } from '../utils/soundFX';

export const BattleReportModal = ({ report, onClose, onShareCard }) => {
  const [displayGold, setDisplayGold] = useState(0);

  const accuracy = report && report.totalAnswered > 0
    ? Math.round((report.correctCount / report.totalAnswered) * 100)
    : 100;

  const grade = !report
    ? 'A'
    : accuracy === 100 && ((report.flashCount || 0) >= 3 || (report.maxCombo || 0) >= 7 || (report.goldenSlain || 0) >= 1)
      ? 'SSS'
      : accuracy === 100 && ((report.flashCount || 0) >= 2 || (report.maxCombo || 0) >= 5)
        ? 'SS'
        : accuracy >= 95
          ? 'S'
          : accuracy >= 80
            ? 'A'
            : 'B';

  useEffect(() => {
    if (!report) return;
    sfx.playRankStamp(grade);

    const target = Math.max(0, report.earnedGold || 0);
    const start = performance.now();
    const duration = 720;
    let rafId = 0;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayGold(Math.round(target * eased));
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [report, grade]);

  if (!report) return null;

  const {
    avgSpeed,
    prevAvgSpeed,
    isNewBestSpeed,
    flashCount,
    maxCombo = 0,
    goldenSlain = 0,
    activeProtocols = [],
    newAchievements = [],
    levelUps,
    nemesisSlain,
    bonusGold,
    isOverload,
    isRankUp = false,
    prevRankTitle = '',
    rankInfo
  } = report;

  const gradeStyle = grade === 'SSS'
    ? { frame: 'from-rose-500 via-amber-300 to-cyan-400', text: 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-300', glow: 'shadow-[0_0_28px_rgba(251,191,36,0.75)]' }
    : grade === 'SS'
      ? { frame: 'from-amber-400 via-yellow-300 to-rose-500', text: 'text-amber-300', glow: 'shadow-[0_0_22px_rgba(251,191,36,0.65)]' }
      : grade === 'S'
        ? { frame: 'from-amber-400 to-orange-500', text: 'text-amber-300', glow: 'shadow-[0_0_18px_rgba(245,158,11,0.5)]' }
        : grade === 'A'
          ? { frame: 'from-cyan-400 to-blue-500', text: 'text-cyan-300', glow: 'shadow-[0_0_15px_rgba(34,211,238,0.4)]' }
          : { frame: 'from-emerald-400 to-teal-500', text: 'text-emerald-300', glow: '' };

  const speedDiff = prevAvgSpeed > 0 && avgSpeed > 0 ? (prevAvgSpeed - avgSpeed) : 0;

  return (
    <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-cyan-500/70 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_60px_rgba(6,182,212,0.4)]">
        <div className="bg-gradient-to-r from-cyan-950 via-gray-900 to-blue-950 p-4 sm:p-5 border-b border-cyan-800/60 flex items-center justify-between shrink-0">
          <div>
            <div className="text-xs font-bold text-cyan-400 flex items-center gap-1">
              <Brain size={14} /> 本場學習吸收報告
            </div>
            <h3 className="text-xl font-black text-white mt-0.5">🧠 大腦語譯戰報</h3>
          </div>
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradeStyle.frame} p-[2px] flex items-center justify-center ${gradeStyle.glow} ${grade.startsWith('S') ? 'holo-foil' : ''}`}
            style={{ animation: 'stamp-slam 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
          >
            <div className="w-full h-full bg-gray-950 rounded-2xl flex flex-col items-center justify-center">
              <span className="text-[8px] text-gray-400 font-cyber font-bold leading-none">GRADE</span>
              <span className={`${grade.length >= 3 ? 'text-xl' : 'text-2xl'} font-black font-cyber leading-tight ${gradeStyle.text}`}>
                {grade}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 pb-5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-3">
          {/* RANK UP Celebration Banner */}
          {isRankUp && rankInfo && (
            <div className="bg-gradient-to-r from-amber-950/90 via-rose-950/80 to-purple-950/90 border-2 border-amber-400 p-3 rounded-2xl flex items-center gap-3 shadow-[0_0_25px_rgba(251,191,36,0.45)] holo-foil">
              <div className="text-3xl shrink-0">{rankInfo.currentRank.badge}</div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-black font-cyber text-amber-300 tracking-widest flex items-center gap-1">
                  <Crown size={11} /> RANK UP // 駭客階級晉升！
                </div>
                <div className="text-sm font-black text-white truncate">{rankInfo.currentRank.title}</div>
                {prevRankTitle && (
                  <div className="text-[10px] text-amber-200/80 truncate">
                    從「{prevRankTitle}」突破晉升
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 速度與滾動金幣結算 */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl flex flex-col gap-1">
              <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                <Zap size={12} className="text-amber-400" /> 平均反應速度
              </span>
              <div className="text-xl font-black font-cyber text-white">
                {avgSpeed > 0 ? `${avgSpeed.toFixed(1)}s` : '--'}
              </div>
              {isNewBestSpeed ? (
                <span className="text-[10px] text-amber-300 font-black">🏆 個人最快紀錄！</span>
              ) : speedDiff > 0.05 ? (
                <span className="text-[10px] text-emerald-400 font-bold">▲ 比上回快 {speedDiff.toFixed(1)} 秒</span>
              ) : speedDiff < -0.05 ? (
                <span className="text-[10px] text-gray-400">穩健仔細閱讀中</span>
              ) : (
                <span className="text-[10px] text-cyan-400">神速直覺 {flashCount} 次</span>
              )}
            </div>

            <div className="bg-gray-950 border border-yellow-800/50 p-3 rounded-xl flex flex-col gap-1">
              <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                <Coins size={12} className="text-yellow-400" /> 學習津貼結算
              </span>
              <div className="text-xl font-black font-cyber text-yellow-400">+{displayGold} G</div>
              <span className="text-[10px] text-gray-400">
                準確率 {accuracy}% {isOverload ? '(過載減半)' : (bonusGold > 0 ? `(含賞金 +${bonusGold}G)` : '')}
              </span>
            </div>
          </div>

          {/* 本場高光徽章列 */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-orange-950/70 border border-orange-600/60 text-orange-300 flex items-center gap-1">
              <Flame size={11} /> 最高連擊 {maxCombo} COMBO
            </span>
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-950/70 border border-amber-600/60 text-amber-300 flex items-center gap-1">
              <Zap size={11} /> 神速直覺 {flashCount} 次
            </span>
            {goldenSlain > 0 && (
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-yellow-950/80 border border-yellow-400/70 text-yellow-200 flex items-center gap-1">
                <Sparkles size={11} /> 擊破黃金變異 ×{goldenSlain}
              </span>
            )}
            {activeProtocols.length > 0 && (
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-purple-950/70 border border-purple-500/60 text-purple-200">
                ⚡ 啟用協議 ×{activeProtocols.length}
              </span>
            )}
          </div>

          {/* 隱藏彩蛋成就解鎖清單 */}
          {newAchievements && newAchievements.length > 0 && (
            <div className="bg-amber-950/40 border border-amber-400/70 p-3 rounded-xl flex flex-col gap-2 holo-foil">
              <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                <Award size={14} /> 🏆 解鎖隱藏驚喜成就！
              </div>
              <div className="flex flex-col gap-1.5">
                {newAchievements.map((a) => (
                  <div key={a.id} className="bg-black/40 border border-amber-500/30 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white leading-snug break-words">{a.title}</div>
                      <div className="text-[10px] text-amber-200/80 leading-snug break-words">{a.desc}</div>
                    </div>
                    <span className="text-[10px] font-black text-yellow-300 shrink-0">
                      +{a.rewardGold}G{a.rewardCores ? ` +${a.rewardCores}核` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 當前階級進度 */}
          {rankInfo && (
            <div className="bg-cyan-950/30 border border-cyan-800/50 p-3 rounded-xl flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-cyan-300">{rankInfo.currentRank.badge} {rankInfo.currentRank.title}</span>
                <span className="text-gray-400">總經驗 {rankInfo.xp} XP</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500" style={{ width: `${rankInfo.rankProgressPct}%` }} />
              </div>
              {rankInfo.nextRank && (
                <div className="text-[10px] text-gray-400 text-right">
                  距離「{rankInfo.nextRank.title}」還差 {Math.max(0, rankInfo.nextRank.minXp - rankInfo.xp)} XP
                </div>
              )}
              {rankInfo.coreSkills && (
                <div className="pt-2 mt-1 border-t border-cyan-900/40">
                  <SkillRadarChart coreSkills={rankInfo.coreSkills} size={185} />
                </div>
              )}
            </div>
          )}

          {/* 宿敵討伐清單 */}
          {nemesisSlain && nemesisSlain.length > 0 && (
            <div className="bg-rose-950/40 border border-rose-500/60 p-3 rounded-xl flex flex-col gap-1.5">
              <div className="text-xs font-black text-rose-300 flex items-center gap-1.5">
                <Swords size={14} /> ⚔️ 宿敵討伐成功（克服過往弱點！）
              </div>
              <div className="flex flex-col gap-1">
                {nemesisSlain.map((n, idx) => (
                  <div key={idx} className="text-xs text-white bg-black/30 px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2">
                    <span className="font-bold break-words min-w-0"><RubyText text={n.label} showRuby={false} /></span>
                    <span className="text-[10px] text-rose-300 font-black shrink-0 ml-2">弱點突破 +30G</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 熟練度升級清單 */}
          <div className="bg-gray-950 border border-gray-800 p-3 rounded-xl flex flex-col gap-2">
            <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <Trophy size={14} /> 本場日語熟練度成長 ({levelUps.length} 項)
            </div>
            {levelUps.length === 0 ? (
              <div className="text-xs text-gray-500">持續複習中，每一題都在強化長期記憶！</div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {levelUps.map((u, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 text-xs bg-gray-900 px-2.5 py-1.5 rounded-lg border border-gray-800">
                    <span className="text-gray-200 font-bold truncate"><RubyText text={u.label} showRuby={false} /></span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded shrink-0 ${
                      u.toLv >= 3
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                        : 'bg-emerald-900/50 text-emerald-300'
                    }`}>
                      {u.toLv >= 3 ? '👑 完全掌握 Lv.3' : `Lv.${u.fromLv} → Lv.${u.toLv}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 border-t border-gray-800 bg-gray-950 shrink-0 space-y-2">
          {onShareCard && (
            <button
              type="button"
              onClick={() => onShareCard(report)}
              className="w-full bg-gradient-to-r from-amber-500/90 via-yellow-400/90 to-rose-500/90 hover:brightness-110 text-black font-black text-sm py-2.5 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Share2 size={16} /> 📸 產出賽博戰績海報
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-cyan-700 to-blue-700 hover:from-cyan-600 hover:to-blue-600 text-white font-black text-base py-3 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-[0_0_20px_rgba(6,182,212,0.3)]"
          >
            <CheckCircle2 size={20} /> 確認戰報並返回終端機
          </button>
        </div>
      </div>
    </div>
  );
};
