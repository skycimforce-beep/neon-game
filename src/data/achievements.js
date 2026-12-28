export const HIDDEN_ACHIEVEMENTS = [
  {
    id: 'flash_triple',
    title: '⚡ 神速三連斬',
    desc: '單場連續觸發 3 次以上神速直覺（FLASH READ）',
    rewardGold: 120,
    rewardCores: 0,
    badge: '⚡'
  },
  {
    id: 'combo_10',
    title: '🔥 十連超頻者',
    desc: '單場達成 10 連擊以上，進入極致心流',
    rewardGold: 150,
    rewardCores: 0,
    badge: '🔥'
  },
  {
    id: 'clutch_survivor',
    title: '💀 絕境一滴血',
    desc: '未進入過載續戰且以 15 點以下護盾奇蹟通關',
    rewardGold: 200,
    rewardCores: 1,
    badge: '💀'
  },
  {
    id: 'flawless_hacker',
    title: '👑 無傷完美駭客',
    desc: '完成至少 5 題且 100% 準確率、全程零失誤通關',
    rewardGold: 200,
    rewardCores: 1,
    badge: '👑'
  },
  {
    id: 'golden_hunter',
    title: '💎 黃金變異獵手',
    desc: '成功擊破突發亂入的「黃金資料變異體」',
    rewardGold: 100,
    rewardCores: 0,
    badge: '💎'
  },
  {
    id: 'midnight_hacker',
    title: '🦉 深夜爆肝駭客',
    desc: '於凌晨 00:00 ～ 05:00 期間完成一場戰鬥特訓',
    rewardGold: 120,
    rewardCores: 0,
    badge: '🦉'
  },
  {
    id: 'devils_gambler',
    title: '🎲 惡魔契約贏家',
    desc: '簽下「惡魔高風險契約」協議並成功通關',
    rewardGold: 180,
    rewardCores: 1,
    badge: '🎲'
  },
  {
    id: 'nemesis_breaker',
    title: '⚔️ 宿敵斬斷者',
    desc: '單場戰鬥中成功討伐過往的宿敵弱點題',
    rewardGold: 100,
    rewardCores: 0,
    badge: '⚔️'
  }
];

export const evaluateRunAchievements = ({
  existingIds = [],
  maxFlashStreak = 0,
  maxCombo = 0,
  finalHp = 100,
  isOverload = false,
  correctCount = 0,
  totalAnswered = 0,
  damageTakenTotal = 0,
  goldenSlain = 0,
  nemesisSlainCount = 0,
  usedDevilsPact = false,
  nowDate = new Date()
}) => {
  const owned = new Set(existingIds || []);
  const newlyUnlocked = [];

  const check = (id, cond) => {
    if (cond && !owned.has(id)) {
      const def = HIDDEN_ACHIEVEMENTS.find((a) => a.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  const hour = nowDate.getHours();
  check('flash_triple', maxFlashStreak >= 3);
  check('combo_10', maxCombo >= 10);
  check('clutch_survivor', !isOverload && finalHp > 0 && finalHp <= 15);
  check('flawless_hacker', totalAnswered >= 5 && correctCount === totalAnswered && damageTakenTotal === 0);
  check('golden_hunter', goldenSlain >= 1);
  check('midnight_hacker', hour >= 0 && hour < 5);
  check('devils_gambler', usedDevilsPact);
  check('nemesis_breaker', nemesisSlainCount >= 1);

  return newlyUnlocked;
};
