export const WAVE_PROTOCOLS = [
  {
    id: 'gold_overclock',
    name: '⚡ 黃金超頻協議',
    tag: 'BOUNTY x2',
    rarity: 'SSR',
    icon: '💰',
    accent: 'from-amber-500/25 via-yellow-500/15 to-gray-900 border-amber-400 text-amber-200',
    desc: '本場接下來每一題答對賞金額外 ×2 倍，連擊刷金爽度爆表！'
  },
  {
    id: 'quantum_scan',
    name: '👁️ 量子透視掃描',
    tag: 'ACTIVE SKILL',
    rarity: 'SSR',
    icon: '🔍',
    accent: 'from-cyan-500/25 via-blue-500/15 to-gray-900 border-cyan-400 text-cyan-200',
    desc: '獲得 2 次主動「駭客掃描」技能：可刪去錯誤選項或揭示關鍵提示！'
  },
  {
    id: 'instant_fever',
    name: '🔥 瞬爆狂熱引擎',
    tag: 'COMBO +3',
    rarity: 'R',
    icon: '🔥',
    accent: 'from-rose-500/25 via-orange-500/15 to-gray-900 border-rose-400 text-rose-200',
    desc: '立刻獲得 +3 Combo，直衝或延續 OVERDRIVE 狂熱雙倍金幣狀態！'
  },
  {
    id: 'nano_overcharge',
    name: '🛡️ 奈米護盾過充',
    tag: 'SHIELD +35',
    rarity: 'R',
    icon: '🛡️',
    accent: 'from-emerald-500/25 via-teal-500/15 to-gray-900 border-emerald-400 text-emerald-200',
    desc: '立刻回復 35 點護盾（本場可暫時突破上限至 130），容錯率大增！'
  },
  {
    id: 'devils_pact',
    name: '🎲 惡魔高風險契約',
    tag: 'RISK & REWARD',
    rarity: 'UR',
    icon: '😈',
    accent: 'from-fuchsia-600/30 via-rose-600/15 to-gray-900 border-fuchsia-400 text-fuchsia-200',
    desc: '立刻扣除 20 點護盾（至少保留 1 點），換取本場通關總金幣 +50%！'
  },
  {
    id: 'chrono_lock',
    name: '⏱️ 時間凝結力場',
    tag: 'TIME +25s',
    rarity: 'R',
    icon: '⏱️',
    accent: 'from-indigo-500/25 via-cyan-500/15 to-gray-900 border-indigo-400 text-indigo-200',
    desc: '閱讀倒數 +25 秒，且神速直覺（FLASH READ）判定寬限 +1.0 秒！'
  },
  {
    id: 'glitch_radar',
    name: '💎 黃金變異雷達',
    tag: 'JACKPOT UP',
    rarity: 'SSR',
    icon: '💎',
    accent: 'from-yellow-500/25 via-amber-500/15 to-gray-900 border-yellow-300 text-yellow-200',
    desc: '立即鎖定並大幅提升接下來遭遇「💎 黃金資料變異體 (+80G)」的機率！'
  },
  {
    id: 'aegis_surge',
    name: '💚 吸血護盾矩陣',
    tag: 'LIFESTEAL',
    rarity: 'R',
    icon: '💚',
    accent: 'from-green-500/25 via-emerald-500/15 to-gray-900 border-green-400 text-green-200',
    desc: '本場接下來每次答對自動回復 8 點護盾，越戰越勇！'
  }
];

export const pickWaveProtocols = (activeIds = [], count = 3) => {
  const activeSet = new Set(activeIds);
  const candidates = WAVE_PROTOCOLS.filter((p) => !activeSet.has(p.id) || p.id === 'quantum_scan' || p.id === 'nano_overcharge' || p.id === 'instant_fever');
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

export const SET_THEMES = {
  sakura: {
    ambient: 'sakura',
    glow: 'radial-gradient(circle at 50% 26%, rgba(244, 114, 182, 0.25) 0%, rgba(251, 207, 232, 0.08) 45%, transparent 75%)',
    border: 'border-pink-500/60',
    ring1: 'border-pink-400/50',
    ring2: 'border-rose-300/40',
    badge: '🌸 櫻華神樂領域展開'
  },
  cyber: {
    ambient: 'cyber',
    glow: 'radial-gradient(circle at 50% 26%, rgba(6, 182, 212, 0.28) 0%, rgba(52, 211, 153, 0.08) 45%, transparent 75%)',
    border: 'border-cyan-400/60',
    ring1: 'border-cyan-400/55',
    ring2: 'border-emerald-400/45',
    badge: '⚡ 量子矩陣領域展開'
  },
  shachiku: {
    ambient: 'shachiku',
    glow: 'radial-gradient(circle at 50% 26%, rgba(245, 158, 11, 0.25) 0%, rgba(251, 191, 36, 0.08) 45%, transparent 75%)',
    border: 'border-amber-500/60',
    ring1: 'border-amber-400/50',
    ring2: 'border-orange-400/40',
    badge: '🚃 終電狂奔模式啟動'
  },
  izakaya: {
    ambient: 'izakaya',
    glow: 'radial-gradient(circle at 50% 26%, rgba(251, 146, 60, 0.26) 0%, rgba(253, 224, 71, 0.08) 45%, transparent 75%)',
    border: 'border-orange-400/60',
    ring1: 'border-yellow-400/50',
    ring2: 'border-orange-400/40',
    badge: '🍻 居酒屋微醺結界'
  },
  chuuni: {
    ambient: 'chuuni',
    glow: 'radial-gradient(circle at 50% 26%, rgba(217, 70, 239, 0.28) 0%, rgba(168, 85, 247, 0.1) 45%, transparent 75%)',
    border: 'border-fuchsia-500/60',
    ring1: 'border-fuchsia-400/55',
    ring2: 'border-purple-400/45',
    badge: '👁️‍🗨️ 邪王真眼結界展開'
  },
  mythic: {
    ambient: 'mythic',
    glow: 'radial-gradient(circle at 50% 26%, rgba(192, 132, 252, 0.28) 0%, rgba(244, 63, 94, 0.14) 38%, rgba(34, 211, 238, 0.1) 62%, transparent 80%)',
    border: 'border-rose-400/70',
    ring1: 'border-rose-400/60',
    ring2: 'border-cyan-400/50',
    badge: '🌌 虛數神話領域展開'
  }
};
