import { useEffect, useRef } from 'react';
import { bgm } from '../utils/bgmEngine';

export const AudioVisualizer = ({
  variant = 'bars',
  barCount = 16,
  active = false,
  color = '#22d3ee',
  accentColor = '#f472b6',
  className = ''
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let lastDraw = 0;
    let phase = 0;

    const draw = (now) => {
      rafId = requestAnimationFrame(draw);
      if (now - lastDraw < 32) return; // ~30fps
      lastDraw = now;
      phase += active ? 0.14 : 0.045;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const liveBars = bgm.isPlaying ? bgm.getFrequencyBars(barCount) : null;
      const hasLiveSignal = liveBars && liveBars.some((v) => v > 0.03);

      const getAmp = (i) => {
        if (hasLiveSignal) {
          return Math.max(0.12, liveBars[i]);
        }
        if (active) {
          const wave = Math.sin(phase * 1.9 + i * 0.55) * 0.5 + 0.5;
          const wave2 = Math.cos(phase * 1.15 - i * 0.35) * 0.5 + 0.5;
          return 0.18 + (wave * 0.52 + wave2 * 0.25);
        }
        return 0.1 + (Math.sin(phase + i * 0.45) * 0.5 + 0.5) * 0.14;
      };

      if (variant === 'ring') {
        const cx = w / 2;
        const cy = h / 2;
        const baseR = Math.min(w, h) * 0.42;
        const maxLen = Math.min(w, h) * 0.095;

        ctx.save();
        for (let i = 0; i < barCount; i++) {
          const amp = getAmp(i);
          const angle = (Math.PI * 2 * i) / barCount - Math.PI / 2;
          const innerR = baseR;
          const outerR = baseR + 2 + amp * maxLen;
          const grad = ctx.createLinearGradient(
            cx + Math.cos(angle) * innerR,
            cy + Math.sin(angle) * innerR,
            cx + Math.cos(angle) * outerR,
            cy + Math.sin(angle) * outerR
          );
          grad.addColorStop(0, color);
          grad.addColorStop(1, accentColor);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(2, (Math.PI * 2 * baseR) / barCount * 0.44);
          ctx.lineCap = 'round';
          ctx.globalAlpha = active ? 0.55 + amp * 0.45 : 0.35;
          ctx.shadowBlur = active ? 8 : 0;
          ctx.shadowColor = i % 2 === 0 ? color : accentColor;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
          ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // Horizontal equalizer bars
      const gap = Math.max(2, w * 0.018);
      const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);
      ctx.save();
      for (let i = 0; i < barCount; i++) {
        const amp = getAmp(i);
        const bh = Math.max(4, amp * (h - 4));
        const x = i * (barW + gap);
        const y = (h - bh) / 2;
        const grad = ctx.createLinearGradient(0, y + bh, 0, y);
        grad.addColorStop(0, color);
        grad.addColorStop(1, accentColor);
        ctx.fillStyle = grad;
        ctx.globalAlpha = active ? 0.65 + amp * 0.35 : 0.3;
        ctx.shadowBlur = active ? 8 : 0;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, bh, Math.min(3, barW / 2));
        ctx.fill();
      }
      ctx.restore();
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [variant, barCount, active, color, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      className={className || (variant === 'ring' ? 'w-full h-full pointer-events-none' : 'w-full h-10 pointer-events-none')}
      aria-hidden="true"
    />
  );
};
