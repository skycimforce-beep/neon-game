import { useMemo, useState } from 'react';
import { Download, Share2, Sparkles, X, Check } from 'lucide-react';
import { generateCyberShareCard } from '../utils/shareCardGenerator';

export const ShareCardModal = ({ isOpen, cardPayload, onClose, onNotify }) => {
  const [copied, setCopied] = useState(false);

  const generated = useMemo(() => {
    if (!isOpen || !cardPayload) return null;
    try {
      return generateCyberShareCard(cardPayload);
    } catch {
      return null;
    }
  }, [isOpen, cardPayload]);

  if (!isOpen || !cardPayload) return null;

  const handleDownload = () => {
    if (!generated?.dataUrl) return;
    const link = document.createElement('a');
    link.href = generated.dataUrl;
    link.download = `neon-n4-record-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (onNotify) onNotify('📸 已下載賽博戰績海報 PNG！', 'success');
  };

  const handleShare = async () => {
    if (!generated) return;
    try {
      if (navigator.share) {
        const res = await fetch(generated.dataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'neon-n4-card.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'N4 語譯駭客 賽博戰績', text: generated.summaryText, files: [file] });
          return;
        }
        await navigator.share({ title: 'N4 語譯駭客 賽博戰績', text: generated.summaryText });
        return;
      }
    } catch { /* user canceled or unsupported, fall back */ }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(generated.summaryText);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch { /* ignore clipboard errors */ }
    if (onNotify) onNotify('已複製戰績文字，也可以點擊下載海報分享！', 'info');
  };

  return (
    <div className="absolute inset-0 z-[75] bg-black/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border-2 border-cyan-400/80 rounded-3xl w-full max-w-sm max-h-full flex flex-col overflow-hidden shadow-[0_0_55px_rgba(34,211,238,0.35)]">
        <div className="bg-gradient-to-r from-cyan-950 via-gray-900 to-purple-950 p-4 border-b border-cyan-700/50 flex items-center justify-between shrink-0">
          <div>
            <div className="text-[10px] font-black font-cyber text-cyan-300 tracking-widest flex items-center gap-1">
              <Sparkles size={12} /> CYBER HOLO-CARD
            </div>
            <h3 className="text-lg font-black text-white">📸 賽博戰績海報</h3>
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
          {generated?.dataUrl ? (
            <div className="rounded-2xl overflow-hidden border-2 border-cyan-500/60 shadow-[0_0_25px_rgba(34,211,238,0.3)] holo-foil bg-gray-950">
              <img
                src={generated.dataUrl}
                alt="賽博戰績海報預覽"
                className="w-full h-auto block"
              />
            </div>
          ) : (
            <div className="p-8 text-center text-gray-400 text-sm">無法產生海報，請稍後再試</div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:brightness-110 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <Download size={16} /> 下載海報 PNG
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="py-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              {copied ? '已複製戰績' : '分享戰績'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
