import { useRef, useState } from 'react';

export const TiltCard = ({ children, className = '', style = {}, enabled = true, onClick }) => {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e) => {
    if (!enabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const ry = (x - 0.5) * 18;
    const rx = (0.5 - y) * 18;
    setTilt({ rx, ry, gx: Math.round(x * 100), gy: Math.round(y * 100), active: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative transition-transform duration-150 ease-out will-change-transform ${className}`}
      style={{
        ...style,
        transform: enabled && tilt.active
          ? `perspective(650px) rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg) scale(1.02)`
          : undefined
      }}
    >
      {children}
      {enabled && tilt.active && (
        <div
          className="absolute inset-0 rounded-[inherit] pointer-events-none z-20 transition-opacity duration-150"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(34,211,238,0.12) 28%, transparent 65%)`
          }}
        />
      )}
    </div>
  );
};
