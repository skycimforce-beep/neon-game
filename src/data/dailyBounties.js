export const DAILY_BOUNTY_DEFS = [
  {
    id: 'bounty_clear1',
    title: '完成 1 場特訓戰鬥',
    icon: '⚔️',
    target: 1,
    metric: 'runs',
    rewardGold: 150,
    rewardCores: 0
  },
  {
    id: 'bounty_combo5',
    title: '單場達成 5 連擊',
    icon: '🔥',
    target: 5,
    metric: 'bestCombo',
    rewardGold: 160,
    rewardCores: 0
  },
  {
    id: 'bounty_flash3',
    title: '累積觸發 3 次神速直覺',
    icon: '⚡',
    target: 3,
    metric: 'flashTotal',
    rewardGold: 180,
    rewardCores: 1
  }
];

export const normalizeDailyBounties = (saved, todayStr) => {
  if (saved && saved.date === todayStr) {
    return {
      date: todayStr,
      runs: saved.runs || 0,
      bestCombo: saved.bestCombo || 0,
      flashTotal: saved.flashTotal || 0,
      claimed: Array.isArray(saved.claimed) ? saved.claimed : []
    };
  }
  return {
    date: todayStr,
    runs: 0,
    bestCombo: 0,
    flashTotal: 0,
    claimed: []
  };
};

export const rollVictoryLootBox = (accuracy = 100, isBlitz = false) => {
  const r = Math.random();
  const jackpotThreshold = accuracy >= 95 ? 0.34 : 0.2;
  const epicThreshold = jackpotThreshold + 0.3;

  if (r < jackpotThreshold) {
    return {
      tier: 'jackpot',
      title: '🎫 奇蹟空投！免費單抽券降臨',
      gold: isBlitz ? 120 : 160,
      cores: 0,
      tickets: 1
    };
  }
  if (r < epicThreshold) {
    return {
      tier: 'epic',
      title: '💠 稀有資料核心空投包',
      gold: 110,
      cores: 2,
      tickets: 0
    };
  }
  const bonusG = 140 + Math.floor(Math.random() * 12) * 10;
  return {
    tier: 'rare',
    title: '💰 高能金幣暴擊補給箱',
    gold: bonusG,
    cores: 0,
    tickets: 0
  };
};
