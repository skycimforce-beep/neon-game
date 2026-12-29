export const DAILY_WHEEL_SEGMENTS = [
  { id: 'gold_250', label: '250 G', short: '250G', icon: '💰', color: '#0e7490', text: '#e0f2fe', weight: 22, gold: 250, cores: 0, tickets: 0, doubleGold: 0, tier: 'common' },
  { id: 'gold_400', label: '400 G', short: '400G', icon: '💎', color: '#1d4ed8', text: '#dbeafe', weight: 16, gold: 400, cores: 0, tickets: 0, doubleGold: 0, tier: 'rare' },
  { id: 'ticket_1', label: '免費單抽券', short: '單抽券', icon: '🎫', color: '#be185d', text: '#fce7f3', weight: 12, gold: 100, cores: 0, tickets: 1, doubleGold: 0, tier: 'epic' },
  { id: 'cores_2', label: '資料核心 ×2', short: '2 核心', icon: '💠', color: '#6d28d9', text: '#ede9fe', weight: 12, gold: 100, cores: 2, tickets: 0, doubleGold: 0, tier: 'epic' },
  { id: 'double_gold', label: '雙倍金幣護符', short: '2X 護符', icon: '⚡', color: '#b45309', text: '#fef3c7', weight: 12, gold: 150, cores: 0, tickets: 0, doubleGold: 1, tier: 'epic' },
  { id: 'gold_300', label: '300 G', short: '300G', icon: '🪙', color: '#0f766e', text: '#ccfbf1', weight: 16, gold: 300, cores: 0, tickets: 0, doubleGold: 0, tier: 'common' },
  { id: 'gold_600', label: '大吉 600 G', short: '600G', icon: '🔥', color: '#c2410c', text: '#ffedd5', weight: 7, gold: 600, cores: 0, tickets: 0, doubleGold: 0, tier: 'ssr' },
  { id: 'jackpot', label: '800G + 1 券', short: '頭獎!', icon: '👑', color: '#9f1239', text: '#fef08a', weight: 3, gold: 800, cores: 0, tickets: 1, doubleGold: 0, tier: 'ur' }
];

export const rollWheelSegment = () => {
  const total = DAILY_WHEEL_SEGMENTS.reduce((sum, s) => sum + s.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < DAILY_WHEEL_SEGMENTS.length; i++) {
    r -= DAILY_WHEEL_SEGMENTS[i].weight;
    if (r <= 0) return { index: i, segment: DAILY_WHEEL_SEGMENTS[i] };
  }
  return { index: 0, segment: DAILY_WHEEL_SEGMENTS[0] };
};
