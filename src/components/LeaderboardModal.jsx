import { useMemo, useState } from 'react';
import { Trophy, Zap, Flame, Target, X, Edit3, Check } from 'lucide-react';

const TABS = [
  { id: 'bestBlitzScore', label: '⚡ 60秒連斬', unit: '題', icon: Zap },
  { id: 'bestMaxCombo', label: '🔥 最高連擊', unit: 'COMBO', icon: Flame },
  { id: 'purificationRate', label: '🌐 世界淨化', unit: '%', icon: Target }
];

export const LeaderboardModal = ({
  isOpen,
  onClose,
  entries = [],
  currentAccountKey = '',
  currentNickname = '',
  onSaveNickname,
  isSyncing = false
}) => {
  const [tab, setTab] = useState('bestBlitzScore');
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(currentNickname || '');

  const rankedList = useMemo(() => {
    const sorted = [...entries].sort((a, b) => (b[tab] || 0) - (a[tab] || 0) || (b.xp || 0) - (a.xp || 0));
    return sorted;
  }, [entries, tab]);

  if (!isOpen) return null;

  const activeTabMeta = TABS.find((t) => t.id === tab) || TABS[0];
  const myIndex = rankedList.findIndex((e) => e.key === currentAccountKey);
  const myEntry = myIndex >= 0 ? rankedList[myIndex] : null;

  const handleSaveName = (e) => {
    e.preventDefault();
    const clean = draftName.trim().slice(0, 14);
    if (clean && onSaveNickname) onSaveNickname(clean);
    setEditing(false);
  };

  return (
    <div className="absolute inset-0 z-[72] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-amber-400/80 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_55px_rgba(251,191,36,0.3)]">
        <div className="bg-gradient-to-r from-amber-950 via-gray-900 to-cyan-950 p-4 border-b border-amber-700/50 flex items-center justify-between shrink-0">
          <div>
            <div className="text-[10px] font-black font-cyber text-amber-300 tracking-widest flex items-center gap-1">
              <Trophy size={12} /> HALL OF FAME
            </div>
            <h3 className="text-lg font-black text-white">🏆 駭客殿堂排行榜</h3>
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

        {/* Category Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-2.5 bg-gray-950/90 border-b border-gray-800 shrink-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-2 px-1 rounded-xl text-[11px] font-black border transition-all ${
                tab === t.id
                  ? 'bg-amber-950/80 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                  : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-3.5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-2.5">
          {/* Nickname Editor */}
          <div className="bg-gray-950 border border-cyan-800/60 rounded-xl p-2.5 flex items-center justify-between gap-2">
            {editing ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2 w-full">
                <input
                  type="text"
                  size={1}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={14}
                  placeholder="輸入公開駭客代號..."
                  className="flex-1 min-w-0 bg-gray-900 border border-cyan-500 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-black flex items-center gap-1 shrink-0"
                >
                  <Check size={13} /> 儲存
                </button>
              </form>
            ) : (
              <>
                <div className="min-w-0">
                  <div className="text-[10px] text-gray-400 font-bold">我的公開代號（隱藏手機／信箱）</div>
                  <div className="text-xs font-black text-cyan-200 truncate">
                    {currentNickname || '未命名駭客'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setDraftName(currentNickname || ''); setEditing(true); }}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-200 text-[10px] font-black flex items-center gap-1 shrink-0"
                >
                  <Edit3 size={12} /> 編輯
                </button>
              </>
            )}
          </div>

          {myEntry && (
            <div className="bg-gradient-to-r from-cyan-950/90 to-blue-950/80 border-2 border-cyan-400 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-cyber font-black text-sm text-cyan-300 shrink-0">#{myIndex + 1}</span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-white truncate">我的目前成績（{myEntry.nickname}）</div>
                  <div className="text-[10px] text-cyan-300 truncate">{myEntry.rankBadge} {myEntry.rankTitle}</div>
                </div>
              </div>
              <span className="font-cyber font-black text-sm text-amber-300 shrink-0">
                {myEntry[tab] || 0} {activeTabMeta.unit}
              </span>
            </div>
          )}

          {isSyncing && (
            <div className="text-[10px] text-center text-cyan-400 font-bold animate-pulse">
              同步雲端榜單中...
            </div>
          )}

          <div className="space-y-2">
            {rankedList.slice(0, 20).map((entry, idx) => {
              const isMe = entry.key === currentAccountKey;
              const medal = idx === 0 ? '👑' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `#${idx + 1}`));
              const rowClass = isMe
                ? 'bg-cyan-950/60 border-cyan-400'
                : idx === 0
                  ? 'bg-gradient-to-r from-amber-950/80 via-gray-900 to-yellow-950/60 border-amber-400/80 holo-foil'
                  : idx === 1
                    ? 'bg-gray-800/80 border-gray-400/60'
                    : idx === 2
                      ? 'bg-orange-950/50 border-orange-500/50'
                      : 'bg-gray-950/80 border-gray-800';
              return (
                <div
                  key={entry.key}
                  className={`border rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${rowClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-7 text-center font-cyber font-black text-sm shrink-0 ${idx < 3 ? 'text-lg' : 'text-gray-400'}`}>
                      {medal}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white flex items-center gap-1.5 min-w-0">
                        <span className="truncate">{entry.nickname}</span>
                        {entry.isGhost && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-purple-950/80 border border-purple-700/60 text-purple-300 shrink-0">NPC</span>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">
                        {entry.rankBadge} {entry.rankTitle}
                      </div>
                    </div>
                  </div>
                  <div className="font-cyber font-black text-sm text-amber-300 shrink-0">
                    {entry[tab] || 0} <span className="text-[10px] text-gray-400">{activeTabMeta.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
