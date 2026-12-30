export const UI_THEMES = [
  {
    id: 'cyber_cyan',
    name: '青藍駭客',
    badge: 'DEFAULT',
    unlockHint: '預設解鎖',
    border: 'border-cyan-900/50',
    headerBorder: 'border-cyan-800/80',
    glow: 'radial-gradient(circle at 50% 28%, rgba(6, 182, 212, 0.2) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 75%)',
    ambient: 'default',
    previewGrad: 'from-cyan-500 via-teal-400 to-blue-600',
    shareKey: 'default'
  },
  {
    id: 'sakura_kagura',
    name: '粉櫻神樂',
    badge: 'SAKURA',
    unlockHint: '擁有任意「櫻華」裝備，或累計答題 15 題',
    border: 'border-pink-500/60',
    headerBorder: 'border-pink-500/50',
    glow: 'radial-gradient(circle at 50% 26%, rgba(244, 114, 182, 0.28) 0%, rgba(251, 207, 232, 0.08) 45%, transparent 75%)',
    ambient: 'sakura',
    previewGrad: 'from-pink-400 via-rose-400 to-fuchsia-500',
    shareKey: 'sakura'
  },
  {
    id: 'gold_overclock',
    name: '超頻帝王',
    badge: 'OVERCLOCK',
    unlockHint: '獲得任意 1 個隱藏成就，或最高連擊達 5',
    border: 'border-amber-400/70',
    headerBorder: 'border-amber-500/60',
    glow: 'radial-gradient(circle at 50% 26%, rgba(251, 191, 36, 0.28) 0%, rgba(245, 158, 11, 0.08) 45%, transparent 75%)',
    ambient: 'shachiku',
    previewGrad: 'from-amber-300 via-yellow-500 to-orange-600',
    shareKey: 'gold'
  },
  {
    id: 'blood_moon',
    name: '血月覺醒',
    badge: 'CRIMSON',
    unlockHint: '討伐過任意 1 體宿敵，或累計 50 題',
    border: 'border-rose-500/70',
    headerBorder: 'border-rose-600/60',
    glow: 'radial-gradient(circle at 50% 26%, rgba(244, 63, 94, 0.3) 0%, rgba(153, 27, 27, 0.12) 45%, transparent 75%)',
    ambient: 'boss',
    previewGrad: 'from-rose-500 via-red-600 to-purple-800',
    shareKey: 'blood'
  },
  {
    id: 'void_prism',
    name: '虛空稜鏡',
    badge: 'MYTHIC',
    unlockHint: '解鎖 3 個隱藏成就，或鍛造任意裝備達 ★3',
    border: 'border-purple-400/70',
    headerBorder: 'border-fuchsia-500/60',
    glow: 'radial-gradient(circle at 50% 26%, rgba(192, 132, 252, 0.3) 0%, rgba(34, 211, 238, 0.1) 45%, transparent 75%)',
    ambient: 'mythic',
    previewGrad: 'from-purple-500 via-fuchsia-500 to-cyan-400',
    shareKey: 'void'
  }
];

export const isThemeUnlocked = (theme, playerData = {}) => {
  if (!theme || theme.id === 'cyber_cyan') return true;
  const inv = playerData.inventory || [];
  const achCount = (playerData.achievements || []).length;
  const kills = playerData.vocabKills || 0;
  const maxCombo = playerData.bestMaxCombo || 0;
  const nemesisSlain = playerData.nemesisSlainCount || 0;
  const maxForge = Math.max(0, ...Object.values(playerData.itemLevels || {}));

  if (theme.id === 'sakura_kagura') {
    return inv.some((i) => i?.set === 'sakura') || kills >= 15;
  }
  if (theme.id === 'gold_overclock') {
    return achCount >= 1 || maxCombo >= 5;
  }
  if (theme.id === 'blood_moon') {
    return nemesisSlain >= 1 || kills >= 50;
  }
  if (theme.id === 'void_prism') {
    return achCount >= 3 || maxForge >= 3;
  }
  return false;
};
