import { Swords, Trophy, X, AlertTriangle } from 'lucide-react';
import { RubyText } from './RubyText';

export const WantedBoardModal = ({ isOpen, onClose, wantedList = [], nemesisSlainCount = 0, onStartDuel }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-[72] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-rose-500/80 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_55px_rgba(244,63,94,0.35)]">
        <div className="bg-gradient-to-r from-rose-950 via-gray-900 to-red-950 p-4 border-b border-rose-700/60 flex items-center justify-between shrink-0">
          <div>
            <div className="text-[10px] font-black font-cyber text-rose-300 tracking-widest flex items-center gap-1">
              <AlertTriangle size={12} /> WANTED // CYBER BOUNTY
            </div>
            <h3 className="text-lg font-black text-white">🔴 宿敵通緝令牆</h3>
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

        <div className="p-4 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-3">
          <div className="flex items-center justify-between bg-rose-950/40 border border-rose-700/50 rounded-xl px-3 py-2 text-xs font-bold">
            <span className="text-rose-200">累計已處決宿敵：{nemesisSlainCount} 體</span>
            <span className="text-amber-300">單挑懸賞 +60G</span>
          </div>

          {wantedList.length === 0 ? (
            <div className="py-10 text-center space-y-2 bg-gray-950/70 border border-gray-800 rounded-2xl px-4">
              <Trophy size={40} className="text-amber-300 mx-auto" />
              <div className="text-base font-black text-white">🎉 全區域清零！</div>
              <div className="text-xs text-gray-400">目前沒有通緝中的宿敵。繼續挑戰新波次來磨練日語實力吧！</div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {wantedList.map((target) => {
                const isSClass = target.failCount >= 3;
                return (
                  <div
                    key={target.id}
                    className={`rounded-2xl border-2 p-3.5 space-y-2 ${
                      isSClass
                        ? 'bg-gradient-to-br from-rose-950/90 via-gray-900 to-amber-950/50 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                        : 'bg-gray-950 border-rose-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[10px] font-black font-cyber px-2 py-0.5 rounded border ${
                        isSClass
                          ? 'bg-rose-600 text-white border-amber-300'
                          : 'bg-rose-950 text-rose-300 border-rose-700'
                      }`}>
                        {isSClass ? 'S-CLASS // 危險極高' : 'A-CLASS // 通緝中'}
                      </span>
                      <span className="text-[10px] font-black text-amber-300">
                        敗北 {target.failCount} 次・賞金 +60G
                      </span>
                    </div>
                    <div className="text-sm font-black text-white leading-relaxed break-words">
                      <RubyText text={target.label} showRuby={true} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartDuel(target)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform shadow-md"
                    >
                      <Swords size={14} /> ⚔️ 1v1 處決出擊
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
