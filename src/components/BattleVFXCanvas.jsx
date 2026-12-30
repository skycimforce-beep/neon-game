import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const STYLE_PALETTES = {
  vfx_sakura: { primary: '#f472b6', secondary: '#fbcfe8', accent: '#ffffff', shape: 'petal' },
  vfx_cyber: { primary: '#22d3ee', secondary: '#38bdf8', accent: '#e0f2fe', shape: 'lightning' },
  vfx_ur1: { primary: '#c084fc', secondary: '#22d3ee', accent: '#f43f5e', shape: 'blackhole' },
  vfx_chuuni: { primary: '#d946ef', secondary: '#a855f7', accent: '#fb7185', shape: 'flame' },
  vfx_r1: { primary: '#c084fc', secondary: '#e879f9', accent: '#ffffff', shape: 'lightning' },
  vfx_coffee: { primary: '#f59e0b', secondary: '#fde68a', accent: '#ffffff', shape: 'ember' },
  vfx_highball: { primary: '#fde047', secondary: '#fef08a', accent: '#ffffff', shape: 'bubble' },
  vfx_r_pencil: { primary: '#34d399', secondary: '#6ee7b7', accent: '#ffffff', shape: 'spark' },
  vfx_n_stamp: { primary: '#fb7185', secondary: '#fda4af', accent: '#ffffff', shape: 'petal' },
  vfx_n_mos: { primary: '#a3e635', secondary: '#d9f99d', accent: '#ffffff', shape: 'spark' },
  vfx_n1: { primary: '#60a5fa', secondary: '#93c5fd', accent: '#ffffff', shape: 'bubble' },
  default: { primary: '#22d3ee', secondary: '#34d399', accent: '#ffffff', shape: 'spark' }
};

const AMBIENT_CONFIG = {
  sakura: { colors: ['#f472b6', '#fbcfe8', '#fda4af'], type: 'petal', count: 22 },
  cyber: { colors: ['#22d3ee', '#06b6d4', '#34d399'], type: 'matrix', count: 24 },
  shachiku: { colors: ['#f59e0b', '#fbbf24', '#fcd34d'], type: 'rise', count: 18 },
  izakaya: { colors: ['#fde047', '#fb923c', '#f43f5e'], type: 'bubble', count: 20 },
  chuuni: { colors: ['#d946ef', '#a855f7', '#f43f5e'], type: 'rise', count: 24 },
  mythic: { colors: ['#c084fc', '#22d3ee', '#f43f5e', '#fde047'], type: 'star', count: 30 },
  fever: { colors: ['#fbbf24', '#f43f5e', '#22d3ee'], type: 'speed', count: 34 },
  boss: { colors: ['#f43f5e', '#ef4444', '#fb923c'], type: 'rise', count: 24 },
  default: { colors: ['#22d3ee', '#0ea5e9'], type: 'star', count: 10 }
};

export const BattleVFXCanvas = forwardRef(function BattleVFXCanvas({ ambientTheme = 'default' }, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const slashesRef = useRef([]);
  const ringsRef = useRef([]);
  const boltsRef = useRef([]);
  const beamsRef = useRef([]);
  const ambientRef = useRef([]);
  const themeRef = useRef(ambientTheme);

  useEffect(() => {
    themeRef.current = ambientTheme || 'default';
    // Reset ambient pool smoothly to match new theme
    ambientRef.current = [];
  }, [ambientTheme]);

  const getSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return { w: 400, h: 700 };
    const rect = canvas.getBoundingClientRect();
    return { w: rect.width || 400, h: rect.height || 700 };
  };

  useImperativeHandle(ref, () => ({
    triggerAttack({ style = 'default', isCrit = false, isFever = false, isGolden = false, x = 0.5, y = 0.28, forgeLevel = 0 } = {}) {
      const { w, h } = getSize();
      const cx = w * x;
      const cy = h * y;
      const pal = isGolden
        ? { primary: '#fbbf24', secondary: '#fef08a', accent: '#ffffff', shape: 'spark' }
        : (STYLE_PALETTES[style] || STYLE_PALETTES.default);
      const safeForge = Math.max(0, Math.min(5, forgeLevel || 0));

      // 1. Slash ribbon(s)
      const baseAngle = -Math.PI / 5 + (Math.random() - 0.5) * 0.35;
      slashesRef.current.push({
        cx, cy,
        angle: baseAngle,
        length: (isCrit || isFever ? 1.15 : 0.85) * Math.min(w, 340) * (1 + safeForge * 0.05),
        width: (isCrit || isFever ? 12 : 7) + safeForge * 1.1,
        color: safeForge >= 5 ? '#fde047' : pal.primary,
        glow: safeForge >= 3 ? '#f472b6' : pal.secondary,
        life: 1,
        decay: 0.045
      });

      if (isCrit || isFever) {
        slashesRef.current.push({
          cx, cy,
          angle: baseAngle + Math.PI / 2.2,
          length: 1.05 * Math.min(w, 320),
          width: 9,
          color: pal.accent,
          glow: pal.primary,
          life: 1,
          decay: 0.042
        });
      }

      // 2. Shockwave ring(s)
      ringsRef.current.push({
        cx, cy,
        r: 12,
        maxR: isCrit || isFever ? 145 : 95,
        color: pal.primary,
        lineWidth: isCrit || isFever ? 5 : 3,
        life: 1,
        decay: 0.04,
        implode: pal.shape === 'blackhole'
      });

      if (pal.shape === 'blackhole') {
        ringsRef.current.push({
          cx, cy,
          r: 130,
          maxR: 10,
          color: '#22d3ee',
          lineWidth: 4,
          life: 1,
          decay: 0.036,
          implode: true
        });
      }

      // 3. Branching lightning bolts for electric/crit/fever
      if (pal.shape === 'lightning' || isCrit || isFever) {
        const boltCount = pal.shape === 'lightning' ? 4 : 2;
        for (let b = 0; b < boltCount; b++) {
          const pts = [];
          const angle = (Math.PI * 2 * b) / boltCount + Math.random() * 0.8;
          const dist = 75 + Math.random() * 65;
          const steps = 6;
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const jitter = s === 0 || s === steps ? 0 : (Math.random() - 0.5) * 28;
            pts.push({
              x: cx + Math.cos(angle) * dist * t + Math.cos(angle + Math.PI / 2) * jitter,
              y: cy + Math.sin(angle) * dist * t + Math.sin(angle + Math.PI / 2) * jitter
            });
          }
          boltsRef.current.push({
            pts,
            color: b % 2 === 0 ? pal.primary : '#ffffff',
            life: 1,
            decay: 0.075
          });
        }
      }

      // 4. Directional sparks + enemy shatter polygons
      const count = (isCrit || isFever ? 42 : 24) + safeForge * 4;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isCrit || isFever ? 3.5 : 2.2) + Math.random() * 7.5;
        const isShard = i % 4 === 0;
        const isPetal = pal.shape === 'petal' && i % 2 === 0;
        const isBubble = pal.shape === 'bubble' && i % 2 === 0;
        const color = safeForge >= 5 && i % 4 === 0
          ? '#fde047'
          : safeForge >= 3 && i % 5 === 0
            ? '#f472b6'
            : (i % 3 === 0 ? pal.accent : (i % 2 === 0 ? pal.primary : pal.secondary));
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 26,
          y: cy + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isPetal ? 1.5 : 0.6),
          size: isPetal ? (5 + Math.random() * 5) : (isShard ? (4 + Math.random() * 5) : (2 + Math.random() * 3.5)),
          color,
          shape: isPetal ? 'petal' : (isBubble ? 'ring' : (isShard ? 'shard' : 'spark')),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          gravity: isPetal ? 0.06 : (isBubble ? -0.05 : 0.16),
          drag: isPetal ? 0.96 : 0.94,
          life: 1,
          decay: isPetal ? 0.016 : (0.022 + Math.random() * 0.018),
          swirl: pal.shape === 'blackhole' ? (i % 2 === 0 ? 0.09 : -0.09) : 0,
          cx, cy
        });
      }
    },

    triggerCoinRain(count = 26) {
      const { w, h } = getSize();
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: w * 0.12 + Math.random() * (w * 0.76),
          y: h * 0.22 + (Math.random() - 0.5) * 50,
          vx: (Math.random() - 0.5) * 5.5,
          vy: -3.5 - Math.random() * 5.5,
          size: 5 + Math.random() * 3.5,
          color: i % 3 === 0 ? '#fef08a' : '#fbbf24',
          shape: 'coin',
          rot: Math.random() * Math.PI * 2,
          vrot: 0.18 + Math.random() * 0.16,
          gravity: 0.24,
          drag: 0.985,
          life: 1,
          decay: 0.013 + Math.random() * 0.008
        });
      }
    },

    triggerHeal(x = 0.5, y = 0.28) {
      const { w, h } = getSize();
      const cx = w * x;
      const cy = h * y;
      ringsRef.current.push({
        cx, cy, r: 16, maxR: 115, color: '#34d399', lineWidth: 3.5, life: 1, decay: 0.032
      });
      for (let i = 0; i < 22; i++) {
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + 30 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.8 - Math.random() * 3.2,
          size: 3 + Math.random() * 4,
          color: i % 2 === 0 ? '#34d399' : '#a7f3d0',
          shape: 'plus',
          rot: 0,
          vrot: 0,
          gravity: -0.02,
          drag: 0.98,
          life: 1,
          decay: 0.018 + Math.random() * 0.01
        });
      }
    },

    triggerDamage() {
      const { w, h } = getSize();
      for (let i = 0; i < 24; i++) {
        const fromLeft = i % 2 === 0;
        particlesRef.current.push({
          x: fromLeft ? 4 : w - 4,
          y: Math.random() * h * 0.8,
          vx: (fromLeft ? 1 : -1) * (3 + Math.random() * 6),
          vy: (Math.random() - 0.5) * 4,
          size: 3 + Math.random() * 4,
          color: i % 3 === 0 ? '#fca5a5' : '#ef4444',
          shape: 'shard',
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.3,
          gravity: 0.1,
          drag: 0.94,
          life: 1,
          decay: 0.035
        });
      }
    },

    triggerGachaChargePulse(color = '#22d3ee', intensity = 1) {
      const { w, h } = getSize();
      const cx = w * 0.5;
      const cy = h * 0.5;
      const count = Math.min(20, 6 + Math.floor(intensity * 3));
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 110 + Math.random() * 140;
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        const speed = 5 + Math.random() * 4;
        particlesRef.current.push({
          x: px,
          y: py,
          vx: -Math.cos(angle) * speed,
          vy: -Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 3,
          color: i % 3 === 0 ? '#ffffff' : color,
          shape: 'spark',
          rot: 0,
          vrot: 0,
          gravity: 0,
          drag: 0.99,
          life: 1,
          decay: 0.045
        });
      }
    },

    triggerCelebration(rarity = 'SSR') {
      const { w, h } = getSize();
      const cx = w * 0.5;
      const cy = h * 0.42;
      const colors = rarity === 'UR'
        ? ['#f43f5e', '#c084fc', '#22d3ee', '#fde047', '#ffffff']
        : (rarity === 'SSR'
          ? ['#fbbf24', '#fde047', '#f59e0b', '#ffffff', '#38bdf8']
          : ['#a855f7', '#22d3ee', '#34d399', '#ffffff']);

      ringsRef.current.push({
        cx, cy, r: 10, maxR: Math.max(w, h) * 0.6, color: colors[0], lineWidth: 6, life: 1, decay: 0.028
      });
      if (rarity === 'UR' || rarity === 'SSR') {
        ringsRef.current.push({
          cx, cy, r: 20, maxR: Math.max(w, h) * 0.45, color: colors[2], lineWidth: 3.5, life: 1, decay: 0.022
        });
      }

      const total = rarity === 'UR' ? 75 : (rarity === 'SSR' ? 52 : 28);
      for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 11;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5,
          size: 3.5 + Math.random() * 5,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? 'shard' : 'spark',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.28,
          gravity: 0.14,
          drag: 0.96,
          life: 1,
          decay: 0.012 + Math.random() * 0.01
        });
      }
    },

    triggerLimitBreak(themeKey = 'default') {
      const { w, h } = getSize();
      const cx = w * 0.5;
      const cy = h * 0.36;
      const palettes = {
        sakura: ['#f472b6', '#fbcfe8', '#ffffff', '#fb7185'],
        cyber: ['#22d3ee', '#34d399', '#ffffff', '#38bdf8'],
        shachiku: ['#f59e0b', '#fde047', '#ffffff', '#fb923c'],
        izakaya: ['#fde047', '#fb923c', '#ffffff', '#f43f5e'],
        chuuni: ['#d946ef', '#a855f7', '#f43f5e', '#ffffff'],
        mythic: ['#f43f5e', '#c084fc', '#22d3ee', '#fde047'],
        default: ['#22d3ee', '#fbbf24', '#f43f5e', '#ffffff']
      };
      const cols = palettes[themeKey] || palettes.default;

      // Triple intersecting mega slashes
      [-0.55, 0.55, 0].forEach((ang, idx) => {
        slashesRef.current.push({
          cx, cy,
          angle: ang,
          length: Math.max(w, 400) * 1.35,
          width: 16 - idx * 2,
          color: cols[idx % cols.length],
          glow: '#ffffff',
          life: 1,
          decay: 0.026
        });
      });

      // Concentric shockwaves
      [0, 1, 2].forEach((idx) => {
        ringsRef.current.push({
          cx, cy,
          r: 14 + idx * 14,
          maxR: Math.max(w, h) * (0.65 - idx * 0.12),
          color: cols[idx % cols.length],
          lineWidth: 7 - idx * 1.5,
          life: 1,
          decay: 0.022 + idx * 0.005
        });
      });

      // 6 radial lightning bolts
      for (let b = 0; b < 6; b++) {
        const pts = [];
        const angle = (Math.PI * 2 * b) / 6 + Math.random() * 0.3;
        const dist = 160 + Math.random() * 90;
        for (let s = 0; s <= 7; s++) {
          const t = s / 7;
          const jitter = s === 0 || s === 7 ? 0 : (Math.random() - 0.5) * 34;
          pts.push({
            x: cx + Math.cos(angle) * dist * t + Math.cos(angle + Math.PI / 2) * jitter,
            y: cy + Math.sin(angle) * dist * t + Math.sin(angle + Math.PI / 2) * jitter
          });
        }
        boltsRef.current.push({ pts, color: cols[b % cols.length], life: 1, decay: 0.045 });
      }

      // 90 nova particles
      const isSakura = themeKey === 'sakura';
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3.5 + Math.random() * 13;
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: isSakura ? (5 + Math.random() * 6) : (3 + Math.random() * 5.5),
          color: cols[i % cols.length],
          shape: isSakura ? 'petal' : (i % 3 === 0 ? 'shard' : 'spark'),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.3,
          gravity: isSakura ? 0.05 : 0.1,
          drag: 0.955,
          life: 1,
          decay: 0.011 + Math.random() * 0.01,
          swirl: themeKey === 'mythic' ? 0.08 : 0,
          cx, cy
        });
      }
    },

    triggerBeam({ fromX = 0.5, fromY = 0.74, toX = 0.5, toY = 0.25, style = 'default', isCrit = false, isGolden = false, isBreak = false, forgeLevel = 0 } = {}) {
      const { w, h } = getSize();
      const x1 = w * Math.max(0.08, Math.min(0.92, fromX));
      const y1 = h * Math.max(0.15, Math.min(0.92, fromY));
      const x2 = w * toX;
      const y2 = h * toY;
      const pal = isGolden || isBreak
        ? { primary: '#fbbf24', secondary: '#f43f5e', accent: '#ffffff' }
        : (STYLE_PALETTES[style] || STYLE_PALETTES.default);
      const safeForge = Math.max(0, Math.min(5, forgeLevel || 0));

      beamsRef.current.push({
        x1, y1, x2, y2,
        color: pal.primary,
        glow: safeForge >= 3 ? '#f472b6' : pal.secondary,
        width: (isCrit || isBreak ? 10 : 6) + safeForge * 1.1,
        life: 1,
        decay: isCrit || isBreak ? 0.048 : 0.062
      });

      // Muzzle sparks at tapped button origin
      for (let i = 0; i < (isCrit ? 12 : 7); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 4.2;
        particlesRef.current.push({
          x: x1, y: y1,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#ffffff' : pal.primary,
          shape: 'spark',
          rot: 0, vrot: 0, gravity: 0.04, drag: 0.92,
          life: 1, decay: 0.055
        });
      }

      // Impact sparks at monster core
      for (let i = 0; i < (isCrit ? 14 : 8); i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.4 + Math.random() * 5.2;
        particlesRef.current.push({
          x: x2, y: y2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5 + Math.random() * 3,
          color: i % 3 === 0 ? '#ffffff' : (safeForge >= 3 && i % 2 === 0 ? '#fde047' : pal.primary),
          shape: i % 3 === 0 ? 'shard' : 'spark',
          rot: Math.random() * Math.PI, vrot: 0.22, gravity: 0.1, drag: 0.94,
          life: 1, decay: 0.04
        });
      }
    },

    triggerArmorBreak({ x = 0.5, y = 0.25, isFullBreak = false } = {}) {
      const { w, h } = getSize();
      const cx = w * x;
      const cy = h * y;
      ringsRef.current.push({
        cx, cy, r: 12, maxR: isFullBreak ? 175 : 105,
        color: isFullBreak ? '#f43f5e' : '#fbbf24',
        lineWidth: isFullBreak ? 6.5 : 4,
        life: 1, decay: 0.03
      });
      if (isFullBreak) {
        ringsRef.current.push({
          cx, cy, r: 24, maxR: 135,
          color: '#fde047', lineWidth: 4.5, life: 1, decay: 0.024
        });
      }
      const shardCount = isFullBreak ? 42 : 20;
      for (let i = 0; i < shardCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isFullBreak ? 3.5 : 2.2) + Math.random() * (isFullBreak ? 9.5 : 5.5);
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 28,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 4 + Math.random() * 5.5,
          color: i % 3 === 0 ? '#fde047' : (i % 2 === 0 ? '#fb7185' : '#22d3ee'),
          shape: 'shard',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.35,
          gravity: 0.2,
          drag: 0.96,
          life: 1,
          decay: isFullBreak ? 0.015 : 0.024
        });
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const spawnAmbient = (w, h, cfg) => {
      const color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
      if (cfg.type === 'petal') {
        return {
          x: Math.random() * w,
          y: -10 - Math.random() * 40,
          vx: -0.4 - Math.random() * 0.7,
          vy: 0.7 + Math.random() * 1.1,
          size: 3.5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.05,
          color,
          alpha: 0.35 + Math.random() * 0.35,
          type: 'petal'
        };
      }
      if (cfg.type === 'matrix') {
        return {
          x: Math.random() * w,
          y: -20 - Math.random() * h * 0.4,
          vx: 0,
          vy: 2.2 + Math.random() * 3.0,
          size: 10 + Math.random() * 18,
          color,
          alpha: 0.16 + Math.random() * 0.25,
          type: 'matrix'
        };
      }
      if (cfg.type === 'speed') {
        return {
          x: Math.random() * w,
          y: h + 15,
          vx: 0,
          vy: -4.5 - Math.random() * 5.5,
          size: 16 + Math.random() * 26,
          color,
          alpha: 0.22 + Math.random() * 0.32,
          type: 'speed'
        };
      }
      if (cfg.type === 'rise' || cfg.type === 'bubble') {
        return {
          x: Math.random() * w,
          y: h + 10 + Math.random() * 40,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.6 - Math.random() * 1.4,
          size: cfg.type === 'bubble' ? (3 + Math.random() * 4.5) : (1.8 + Math.random() * 2.8),
          color,
          alpha: 0.22 + Math.random() * 0.35,
          type: cfg.type
        };
      }
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.35,
        size: 1.3 + Math.random() * 2.2,
        color,
        alpha: 0.2 + Math.random() * 0.35,
        type: 'star'
      };
    };

    const tick = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 400;
      const h = parent ? parent.clientHeight : 700;

      ctx.clearRect(0, 0, w, h);

      // 1. Ambient background particles
      const cfg = AMBIENT_CONFIG[themeRef.current] || AMBIENT_CONFIG.default;
      const amb = ambientRef.current;
      while (amb.length < cfg.count) {
        const p = spawnAmbient(w, h, cfg);
        if (amb.length < cfg.count / 2) p.y = Math.random() * h;
        amb.push(p);
      }

      for (let i = amb.length - 1; i >= 0; i--) {
        const p = amb[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.rot !== undefined) p.rot += p.vrot || 0;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.type === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'matrix' || p.type === 'speed') {
          ctx.lineWidth = p.type === 'speed' ? 1.8 : 1.3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x, p.y + p.size);
          ctx.stroke();
        } else if (p.type === 'bubble') {
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (p.y < -40 || p.y > h + 40 || p.x < -30 || p.x > w + 30) {
          amb[i] = spawnAmbient(w, h, cfg);
        }
      }

      // 2. Shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life -= r.decay;
        if (r.life <= 0) {
          rings.splice(i, 1);
          continue;
        }
        const progress = 1 - r.life;
        const radius = r.implode
          ? r.r + (r.maxR - r.r) * progress
          : r.r + (r.maxR - r.r) * (1 - Math.pow(1 - progress, 3));
        ctx.save();
        ctx.globalAlpha = Math.max(0, r.life);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * r.life);
        ctx.shadowBlur = 16;
        ctx.shadowColor = r.color;
        ctx.beginPath();
        ctx.arc(r.cx, r.cy, Math.max(2, radius), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Slash ribbons
      const slashes = slashesRef.current;
      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        s.life -= s.decay;
        if (s.life <= 0) {
          slashes.splice(i, 1);
          continue;
        }
        const p = 1 - s.life;
        const halfLen = (s.length * 0.5) * Math.min(1, p * 3.2);
        ctx.save();
        ctx.translate(s.cx, s.cy);
        ctx.rotate(s.angle);
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.shadowBlur = 22;
        ctx.shadowColor = s.glow;

        // Tapered cyber blade shape
        const wNow = s.width * s.life;
        const grad = ctx.createLinearGradient(-halfLen, 0, halfLen, 0);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(0.25, s.color);
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(0.75, s.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-halfLen, 0);
        ctx.quadraticCurveTo(0, -wNow, halfLen, 0);
        ctx.quadraticCurveTo(0, wNow, -halfLen, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 3.5 Laser beams from tapped answer option to monster core
      const beams = beamsRef.current;
      for (let i = beams.length - 1; i >= 0; i--) {
        const bm = beams[i];
        bm.life -= bm.decay;
        if (bm.life <= 0) {
          beams.splice(i, 1);
          continue;
        }
        const progress = 1 - bm.life;
        const reach = Math.min(1, progress * 3.8);
        const ex = bm.x1 + (bm.x2 - bm.x1) * reach;
        const ey = bm.y1 + (bm.y2 - bm.y1) * reach;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.globalAlpha = Math.max(0, bm.life);
        ctx.shadowBlur = 24;
        ctx.shadowColor = bm.glow;

        // Outer neon beam
        ctx.strokeStyle = bm.color;
        ctx.lineWidth = Math.max(1.5, bm.width * 1.45 * bm.life);
        ctx.beginPath();
        ctx.moveTo(bm.x1, bm.y1);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // White hot core beam
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(0.8, bm.width * 0.5 * bm.life);
        ctx.beginPath();
        ctx.moveTo(bm.x1, bm.y1);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        // Electric crackle wrap along beam
        const steps = 6;
        ctx.strokeStyle = bm.glow;
        ctx.lineWidth = 1.6 * bm.life;
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const bx = bm.x1 + (ex - bm.x1) * t;
          const by = bm.y1 + (ey - bm.y1) * t;
          const jit = s === 0 || s === steps ? 0 : (Math.random() - 0.5) * 18 * bm.life;
          if (s === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx + jit, by + jit * 0.4);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 4. Electric lightning bolts
      const bolts = boltsRef.current;
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.life -= b.decay;
        if (b.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2.6 * b.life;
        ctx.shadowBlur = 14;
        ctx.shadowColor = b.color;
        ctx.beginPath();
        b.pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      // 5. Burst particles
      const parts = particlesRef.current;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }

        if (p.swirl && p.cx !== undefined) {
          const dx = p.cx - p.x;
          const dy = p.cy - p.y;
          p.vx += dx * 0.008 - dy * p.swirl * 0.12;
          p.vy += dy * 0.008 + dx * p.swirl * 0.12;
        }

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;

        if (p.shape === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'shard') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.75, p.size * 0.65);
          ctx.lineTo(-p.size * 0.75, p.size * 0.45);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'coin') {
          const scaleX = Math.max(0.2, Math.abs(Math.cos(p.rot * 2)));
          ctx.scale(scaleX, 1);
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else if (p.shape === 'ring') {
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.shape === 'plus') {
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.lineTo(p.size, 0);
          ctx.moveTo(0, -p.size);
          ctx.lineTo(0, p.size);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * p.life + 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
      aria-hidden="true"
    />
  );
});
