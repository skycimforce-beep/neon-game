import React, { useState, useEffect, useRef } from 'react';
import { sfx } from './utils/soundFX';
import { bgm } from './utils/bgmEngine';
import { tts } from './utils/tts';
import { toHiragana, stripRuby } from './utils/ruby';
import { buildVocabReadingOptions } from './utils/vocabDistractors';
import { VOCAB_DATA, GRAMMAR_SORT_DATA, GRAMMAR_TYPE_DATA, POTION_DATA, READING_DATA, GRAMMAR_MCQ_DATA } from './data/questions';
import { VIRTUAL_GACHA_POOL, SET_BONUSES, BANNER_THEMES, DEFAULT_GACHA_POOL, COLLECTION_MILESTONES } from './data/gachaPool';
import { RubyText } from './components/RubyText';
import { GachaModal } from './components/GachaModal';
import { LoginScreen } from './components/LoginScreen';
import { BattleReportModal } from './components/BattleReportModal';
import { CodexScreen } from './components/CodexScreen';
import { CyberMonster } from './components/CyberMonster';
import { BottomNav } from './components/BottomNav';
import { BattleVFXCanvas } from './components/BattleVFXCanvas';
import { WaveProtocolModal } from './components/WaveProtocolModal';
import { ArcadeBanner } from './components/ArcadeBanner';
import { LimitBreakOverlay } from './components/LimitBreakOverlay';
import { LootBoxModal } from './components/LootBoxModal';
import { ShopBannerHero } from './components/ShopBannerHero';
import { TiltCard } from './components/TiltCard';
import { AudioVisualizer } from './components/AudioVisualizer';
import { LuckyWheelModal } from './components/LuckyWheelModal';
import { ForgeModal } from './components/ForgeModal';
import { ShareCardModal } from './components/ShareCardModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { WantedBoardModal } from './components/WantedBoardModal';
import { CYBER_RIVAL_GHOSTS } from './data/leaderboardRivals';
import { UI_THEMES, isThemeUnlocked } from './data/uiThemes';
import { pickWaveProtocols, SET_THEMES } from './data/protocols';
import { HIDDEN_ACHIEVEMENTS, evaluateRunAchievements } from './data/achievements';
import { DAILY_BOUNTY_DEFS, normalizeDailyBounties, rollVictoryLootBox } from './data/dailyBounties';
import {
  DIFFICULTY_TIERS,
  getQuestionTier,
  getTierSummary,
  getMasteryStage,
  getFlashThreshold,
  analyzeReadingPassage,
  computeSkillProfile
} from './utils/learningProgress';
import { Terminal, Shield, Zap, BookOpen, AlertTriangle, Play, ShoppingCart, Trophy, Coins, Gift, Clock, Heart, FastForward, Pause, RotateCcw, XOctagon, PlayCircle, FileText, Database, CalendarCheck, Settings, History, Plus, Trash2, Hexagon, Sparkles, Star, Info, Backpack, CheckCircle2, Lock, Search, Target, X, Flame, Award, Volume2, VolumeX, Layers, Brain, Eye, Swords, Mail, Smartphone, LogOut, SlidersHorizontal, Cpu, Music, Ticket, Radio, Hammer, Share2, Palette, Download } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection, getDocs, query, limit } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCpXrQh7AktIh4hXaflxQ-gqmQcJzxqCYs",
  authDomain: "neon-game-26577.firebaseapp.com",
  projectId: "neon-game-26577",
  storageBucket: "neon-game-26577.firebasestorage.app",
  messagingSenderId: "822197953664",
  appId: "1:822197953664:web:0eede32e7265c7d801b265"
};
let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {}
const SAVE_ID = 'neon-game-n4';
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const getLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const VOCAB_IDS = new Set(VOCAB_DATA.map(q => q.id));
const SORT_IDS = new Set(GRAMMAR_SORT_DATA.map(q => q.id));
const TYPE_IDS = new Set(GRAMMAR_TYPE_DATA.map(q => q.id));
const MCQ_IDS = new Set(GRAMMAR_MCQ_DATA.map(q => q.id));
const READING_IDS = new Set(READING_DATA.map(q => q.id));
const VALID_ENEMY_IDS = new Set([...VOCAB_IDS, ...SORT_IDS, ...TYPE_IDS, ...MCQ_IDS, ...READING_IDS]);

const PRACTICE_MODES = [
  { id: 'mixed', label: '綜合闖關', desc: '全題型 3 波挑戰' },
  { id: 'blitz', label: '⚡ 60秒連斬', desc: '答對加秒極限競速' },
  { id: 'listening', label: '📡 聲波攔截', desc: '聽音辨義・N4 聽力突擊' },
  { id: 'vocab', label: '單字特訓', desc: '讀音＋詞義辨析' },
  { id: 'sort', label: '文法重組', desc: '句子結構排序' },
  { id: 'type', label: '動詞變化', desc: '活用形詠唱輸入' },
  { id: 'mcq', label: '文法選擇', desc: 'N4 句型接續測驗' },
  { id: 'reading', label: '閱讀理解', desc: '長文閱讀分析' }
];

const createDefaultPlayerData = () => ({
  hp: 100, maxHp: 100, mistakes: [],
  lastLoginDate: '', loginStreak: 0, gold: 1500, vocabKills: 0, bossKills: 0, achievements: [], mastery: {},
  gachaPool: DEFAULT_GACHA_POOL.map(item => ({ ...item })), isGachaLocked: false, gachaHistory: [],
  inventory: [], equipped: { vfx: 'default', skin: 'default', chip: null },
  pityCount: 0,
  dataCores: 0,
  gachaTickets: 0,
  dailyBounties: null,
  claimedMilestones: [],
  bestAvgSpeed: 0,
  lastAvgSpeed: 0,
  nemesisSlainCount: 0,
  mistakeCounts: {},
  doubleGoldCharges: 0,
  itemLevels: {},
  bestBlitzScore: 0,
  bestMaxCombo: 0,
  nickname: '',
  uiTheme: 'auto'
});

const ACTIVE_ACCOUNT_STORAGE_KEY = 'neon_game_active_account';

const loadSavedAccount = () => {
  try {
    const raw = localStorage.getItem(ACTIVE_ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      (parsed.mode === 'email' || parsed.mode === 'phone') &&
      typeof parsed.value === 'string' &&
      parsed.value.trim() &&
      typeof parsed.key === 'string' &&
      parsed.key.trim()
    ) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to read saved account:', e);
  }
  return null;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthResolved, setIsAuthResolved] = useState(false);
  const [account, setAccount] = useState(loadSavedAccount);
  const [showDetailedProgress, setShowDetailedProgress] = useState(false);
  const [showMissionConfig, setShowMissionConfig] = useState(false);
  const [screen, setScreen] = useState(() => (loadSavedAccount() ? 'menu' : 'login'));
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('neon_game_bgm_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [practiceMode, setPracticeMode] = useState('mixed');
  const [difficultyTier, setDifficultyTier] = useState('all');
  const [relaxedMode, setRelaxedMode] = useState(false);
  const [vocabHintEnabled, setVocabHintEnabled] = useState(() => {
    try {
      return localStorage.getItem('neon_game_vocab_hint') === 'true';
    } catch {
      return false;
    }
  });
  const [flowMode, setFlowMode] = useState(() => {
    try {
      const saved = localStorage.getItem('neon_game_flow_mode');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [showTranslationHint, setShowTranslationHint] = useState(false);
  const [peekVocabWord, setPeekVocabWord] = useState(null);
  const [battleReport, setBattleReport] = useState(null);

  const toggleVocabHint = () => {
    setVocabHintEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('neon_game_vocab_hint', String(next));
      } catch { /* ignore storage errors */ }
      return next;
    });
  };

  const toggleFlowMode = () => {
    setFlowMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('neon_game_flow_mode', String(next));
      } catch { /* ignore storage errors */ }
      return next;
    });
  };
  
  const [playerData, setPlayerData] = useState(createDefaultPlayerData);
  const playerDataRef = useRef(playerData);
  useEffect(() => { playerDataRef.current = playerData; }, [playerData]);

  const vfxCanvasRef = useRef(null);
  const appShellRef = useRef(null);
  const lastTapOriginRef = useRef({ x: 0.5, y: 0.72 });
  const hitStopTimerRef = useRef(null);
  const [hitStop, setHitStop] = useState(false);

  const captureTapOrigin = (e) => {
    try {
      const shellRect = appShellRef.current?.getBoundingClientRect();
      if (!shellRect || shellRect.width <= 0 || shellRect.height <= 0) {
        lastTapOriginRef.current = { x: 0.5, y: 0.72 };
        return;
      }
      const targetRect = e?.currentTarget?.getBoundingClientRect?.();
      const px = targetRect && targetRect.width > 0
        ? targetRect.left + targetRect.width / 2
        : (e?.clientX || shellRect.left + shellRect.width * 0.5);
      const py = targetRect && targetRect.height > 0
        ? targetRect.top + targetRect.height / 2
        : (e?.clientY || shellRect.top + shellRect.height * 0.72);
      lastTapOriginRef.current = {
        x: Math.max(0.08, Math.min(0.92, (px - shellRect.left) / shellRect.width)),
        y: Math.max(0.15, Math.min(0.92, (py - shellRect.top) / shellRect.height))
      };
    } catch {
      lastTapOriginRef.current = { x: 0.5, y: 0.72 };
    }
  };

  const triggerHitStop = () => {
    setHitStop(true);
    if (hitStopTimerRef.current) clearTimeout(hitStopTimerRef.current);
    hitStopTimerRef.current = setTimeout(() => {
      hitStopTimerRef.current = null;
      setHitStop(false);
    }, 95);
  };

  const runStatsRef = useRef({
    responseTimes: [],
    flashCount: 0,
    flashStreak: 0,
    maxFlashStreak: 0,
    maxCombo: 0,
    correctCount: 0,
    totalAnswered: 0,
    damageTakenTotal: 0,
    goldenSlain: 0,
    goldenSpawned: 0,
    levelUps: [],
    nemesisSlain: [],
    battleGold: 0,
    bonusGold: 0,
    prevRankTitle: ''
  });

  const [waveState, setWaveState] = useState({
    isActive: false,
    currentWave: 1,
    queue: [],
    currentIndex: 0,
    shieldUsed: false,
    comboShieldUsed: false,
    overloadMode: false,
    firstBonusUsed: false,
    mode: 'mixed'
  });
  const [combatUI, setCombatUI] = useState({ type: null, data: null, startTime: 0, elapsedMs: 0, comboText: '', slots: [], inputValue: '', readingStep: 0, timeLeft: 120, isGolden: false });
  const [feedback, setFeedback] = useState({ show: false, damageTaken: 0, text: '', correct: '', example: '', exampleZh: '', isWrong: false, isReviewOnly: false });
  const [lastAnswerInfo, setLastAnswerInfo] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [killedMonster, setKilledMonster] = useState(false);
  const isAnsweringRef = useRef(false);
  const answerTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const gachaTimersRef = useRef([]);
  const pendingGachaRevealRef = useRef(null);

  // Roguelike Wave Protocols & Active Hacker Skill
  const [activeProtocols, setActiveProtocols] = useState([]);
  const activeProtocolsRef = useRef([]);
  useEffect(() => { activeProtocolsRef.current = activeProtocols; }, [activeProtocols]);
  const [waveProtocolChoices, setWaveProtocolChoices] = useState(null);
  const pendingWaveTransitionRef = useRef(null);
  const [scanCharges, setScanCharges] = useState(0);
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [scanHintRevealed, setScanHintRevealed] = useState(false);

  // Limit Break Ultimate Skill
  const [limitGauge, setLimitGauge] = useState(0);
  const [limitBuffTurns, setLimitBuffTurns] = useState(0);
  const [limitCutIn, setLimitCutIn] = useState(null);
  const limitTimerRef = useRef(null);

  // Victory Cyber Loot Box + Daily Bounties + 60s Blitz Mode
  const [pendingLootBox, setPendingLootBox] = useState(null);
  const pendingBattleReportRef = useRef(null);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(60);
  const [showBounties, setShowBounties] = useState(false);

  // V3 Phase 2: Daily Lucky Wheel, Awakening Forge & Live Companion Stage
  const [showLuckyWheel, setShowLuckyWheel] = useState(false);
  const [forgeTargetItem, setForgeTargetItem] = useState(null);
  const [companionSpeech, setCompanionSpeech] = useState(null);
  const companionTimerRef = useRef(null);

  // V3 Phase 3: Share Card Poster, Hall of Fame Leaderboard, Nemesis Wanted Board
  const [shareCardPayload, setShareCardPayload] = useState(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState(CYBER_RIVAL_GHOSTS);
  const [isLeaderboardSyncing, setIsLeaderboardSyncing] = useState(false);
  const [showWantedBoard, setShowWantedBoard] = useState(false);

  const clearAnswerTimer = () => {
    if (answerTimerRef.current) {
      clearTimeout(answerTimerRef.current);
      answerTimerRef.current = null;
    }
    isAnsweringRef.current = false;
    setIsAnswering(false);
  };
  const clearGachaTimers = () => {
    gachaTimersRef.current.forEach((t) => clearTimeout(t));
    gachaTimersRef.current = [];
  };
  useEffect(() => () => {
    clearAnswerTimer();
    clearGachaTimers();
    bgm.stop();
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    if (limitTimerRef.current) clearTimeout(limitTimerRef.current);
    if (hitStopTimerRef.current) clearTimeout(hitStopTimerRef.current);
    if (companionTimerRef.current) clearTimeout(companionTimerRef.current);
  }, []);

  const [shopTab, setShopTab] = useState('gacha');
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [editPool, setEditPool] = useState([]);
  const [isEditingShop, setIsEditingShop] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);
  const [btnShake, setBtnShake] = useState(false);
  const clickTimeout = useRef(null);

  const [gachaState, setGachaState] = useState({
    status: 'idle',
    results: [],
    highestRarity: 'N',
    isUpgrade: false,
    displayRarity: 'N'
  });
  const [showGachaDetails, setShowGachaDetails] = useState(false);
  const [showCoreShop, setShowCoreShop] = useState(false);

  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const [combo, setCombo] = useState(0);
  const [damageNumbers, setDamageNumbers] = useState([]);
  const [combatFx, setCombatFx] = useState(null);
  const [screenShake, setScreenShake] = useState(false);
  const [flashCutIn, setFlashCutIn] = useState(null);
  const [impactFlash, setImpactFlash] = useState(null);
  const [arcadeBanner, setArcadeBanner] = useState(null);

  const toggleBgm = () => {
    setBgmEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('neon_game_bgm_enabled', String(next));
      } catch { /* ignore storage errors */ }
      bgm.setEnabled(next);
      if (next && screen !== 'login') {
        const mode = screen === 'battle'
          ? (combo >= 5 || waveState.currentWave === 3 || waveState.mode === 'blitz' ? 'fever' : 'battle')
          : 'menu';
        bgm.start(mode);
      }
      return next;
    });
  };

  // Sync dynamic BGM mode & unlock on first user interaction
  useEffect(() => {
    bgm.enabled = bgmEnabled;
    if (!bgmEnabled || screen === 'login') {
      bgm.stop();
      return;
    }
    const desiredMode = screen === 'battle'
      ? (combo >= 5 || waveState.currentWave === 3 || waveState.mode === 'blitz' ? 'fever' : 'battle')
      : 'menu';
    bgm.setMode(desiredMode);
    if (bgm.isPlaying) return;

    const unlock = () => {
      if (bgm.enabled) bgm.start(desiredMode);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [bgmEnabled, screen, combo, waveState.currentWave, waveState.mode]);

  // Battle scroll-guard refs & question-change scroll reset (anti-misclick on touch scroll)
  const battleScrollRef = useRef(null);
  const battleTouchStartRef = useRef({ x: 0, y: 0 });
  const battleTouchMovedRef = useRef(false);
  const battleLastScrollAtRef = useRef(0);
  const isProgrammaticBattleScrollRef = useRef(false);
  const battleTouchResetTimerRef = useRef(null);

  const isBattleScrollGuarded = () =>
    battleTouchMovedRef.current || (performance.now() - battleLastScrollAtRef.current < 260);

  const handleBattleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    if (battleTouchResetTimerRef.current) {
      clearTimeout(battleTouchResetTimerRef.current);
      battleTouchResetTimerRef.current = null;
    }
    battleTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
    battleTouchMovedRef.current = false;
  };

  const handleBattleTouchMove = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    const dx = Math.abs(touch.clientX - battleTouchStartRef.current.x);
    const dy = Math.abs(touch.clientY - battleTouchStartRef.current.y);
    if (dx > 8 || dy > 8) {
      battleTouchMovedRef.current = true;
      battleLastScrollAtRef.current = performance.now();
    }
  };

  const handleBattleTouchEnd = () => {
    if (battleTouchMovedRef.current) {
      battleLastScrollAtRef.current = performance.now();
      if (battleTouchResetTimerRef.current) clearTimeout(battleTouchResetTimerRef.current);
      battleTouchResetTimerRef.current = setTimeout(() => {
        battleTouchResetTimerRef.current = null;
        battleTouchMovedRef.current = false;
      }, 80);
    }
  };

  const handleBattleScroll = () => {
    if (isProgrammaticBattleScrollRef.current) return;
    battleLastScrollAtRef.current = performance.now();
  };

  useEffect(() => {
    if (screen !== 'battle' || !battleScrollRef.current) return;
    isProgrammaticBattleScrollRef.current = true;
    battleScrollRef.current.scrollTop = 0;
    battleScrollRef.current.scrollLeft = 0;
    const rafId = requestAnimationFrame(() => {
      isProgrammaticBattleScrollRef.current = false;
    });
    return () => cancelAnimationFrame(rafId);
  }, [screen, combatUI.data?.id, combatUI.readingStep]);

  const showToast = (message, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, message, type });
    toastTimerRef.current = setTimeout(() => {
      toastTimerRef.current = null;
      setToast(prev => ({ ...prev, visible: false }));
    }, 3000);
  };
  const triggerDamageNumber = (label, isCrit, isHeal = false) => {
    const id = Date.now() + Math.random();
    const offsetX = (Math.random() - 0.5) * 44;
    setDamageNumbers(prev => [...prev, { id, label: String(label), amount: label, isCrit, isHeal, offsetX }]);
    setTimeout(() => setDamageNumbers(prev => prev.filter(d => d.id !== id)), 1000);
  };
  const triggerFx = (type) => { setCombatFx(type); setTimeout(() => setCombatFx(null), 500); };
  const triggerScreenShake = () => { setScreenShake(true); setTimeout(() => setScreenShake(false), 320); };
  const triggerImpactFlash = (color = 'white') => {
    const id = Date.now() + Math.random();
    setImpactFlash({ id, color });
    setTimeout(() => setImpactFlash(prev => (prev?.id === id ? null : prev)), 240);
  };
  const triggerArcadeBanner = (payload, duration = 1350) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    const id = Date.now() + Math.random();
    setArcadeBanner({ id, ...payload });
    bannerTimerRef.current = setTimeout(() => {
      bannerTimerRef.current = null;
      setArcadeBanner(prev => (prev?.id === id ? null : prev));
    }, duration);
  };
  const triggerFlashCutIn = (sec) => {
    const id = Date.now();
    setFlashCutIn({ id, sec });
    setTimeout(() => setFlashCutIn(prev => (prev?.id === id ? null : prev)), 900);
  };

  const TOTAL_ENEMIES = VALID_ENEMY_IDS.size;
  const masteryObj = playerData.mastery || {};
  const masteredCount = Object.entries(masteryObj).filter(([id, c]) => c >= 3 && VALID_ENEMY_IDS.has(id)).length;
  const purificationRate = Math.min(100, Math.floor((masteredCount / TOTAL_ENEMIES) * 100));

  const equippedVFX = VIRTUAL_GACHA_POOL.find(i => i.id === playerData.equipped?.vfx) || null;
  const equippedSkin = VIRTUAL_GACHA_POOL.find(i => i.id === playerData.equipped?.skin) || null;
  const equippedChip = VIRTUAL_GACHA_POOL.find(i => i.id === playerData.equipped?.chip) || null;

  const getActiveSet = () => {
    if (!equippedVFX || !equippedSkin || !equippedChip) return null;
    if (equippedVFX.set && equippedVFX.set === equippedSkin.set && equippedSkin.set === equippedChip.set && SET_BONUSES[equippedVFX.set]) {
      return { key: equippedVFX.set, ...SET_BONUSES[equippedVFX.set] };
    }
    return null;
  };
  const activeSetBonus = getActiveSet();

  const getReadingTimeLimit = () => {
    let limit = 120;
    if (equippedChip?.id === 'chip_cyber') limit += 20;
    if (equippedChip?.id === 'chip_n_forget') limit += 3;
    if (equippedVFX?.id === 'vfx_sakura') limit += 1;
    if (activeSetBonus?.key === 'cyber') limit += 2;
    if (activeSetBonus?.key === 'mythic') limit += 10;
    if (activeProtocolsRef.current.includes('chrono_lock')) limit += 25;
    return limit;
  };

  const getUnmastered = (pool, count) => {
    const tierFiltered = difficultyTier === 'all'
      ? pool
      : pool.filter(q => getQuestionTier(q.id) === Number(difficultyTier));
    const primaryPool = tierFiltered.length > 0 ? tierFiltered : pool;

    let unmastered = primaryPool.filter(q => (masteryObj[q.id] || 0) < 3);
    unmastered = shuffle(unmastered);
    if (unmastered.length < count) {
      const mastered = shuffle(primaryPool.filter(q => (masteryObj[q.id] || 0) >= 3));
      unmastered = [...unmastered, ...mastered.slice(0, count - unmastered.length)];
    }
    if (unmastered.length < count && primaryPool !== pool) {
      const chosenIds = new Set(unmastered.map(x => x.id));
      const fallback = shuffle(pool.filter(q => !chosenIds.has(q.id)));
      unmastered = [...unmastered, ...fallback.slice(0, count - unmastered.length)];
    }
    return unmastered.slice(0, count);
  };

  const loadEncounter = (encounter, { isFirstEncounter = false, waveChanged = false } = {}) => {
    if (!encounter) return;
    clearAnswerTimer();
    setDamageNumbers([]);
    setCombatFx(null);
    setKilledMonster(false);
    setShowTranslationHint(false);
    setPeekVocabWord(null);
    setEliminatedOptions([]);
    setScanHintRevealed(false);

    const latestPData = playerDataRef.current;
    const qId = encounter.data?.id;
    const isNemesisHere =
      encounter.type !== 'potion' &&
      Boolean(qId) &&
      (latestPData.mistakeCounts?.[qId] || 0) >= 2 &&
      (latestPData.mastery?.[qId] || 0) === 0;

    // Chance to mutate into a Golden Glitch jackpot enemy!
    let isGolden = false;
    if (
      !isFirstEncounter &&
      !isNemesisHere &&
      encounter.type !== 'potion' &&
      encounter.type !== 'reading' &&
      runStatsRef.current.goldenSpawned < 2
    ) {
      const goldenChance = activeProtocolsRef.current.includes('glitch_radar') ? 0.48 : 0.18;
      if (Math.random() < goldenChance) {
        isGolden = true;
        runStatsRef.current.goldenSpawned += 1;
      }
    }

    const baseTime = getReadingTimeLimit();
    let uiState = { type: encounter.type, data: encounter.data, startTime: Date.now(), elapsedMs: 0, comboText: '', timeLeft: baseTime, readingStep: 0, inputValue: '', isGolden };
    if (encounter.type === 'mcq') {
      uiState.data = encounter.data;
    }
    if (encounter.type === 'vocab') {
      const plainWord = stripRuby(encounter.data.ch);
      const hasKanji = /[\u4e00-\u9faf\u3005\u30f6]/.test(plainWord);
      const usedWords = new Set([encounter.data.ch]);
      if (!hasKanji) {
        // Pure-kana words test Chinese meaning so the answer isn't identical to the question
        const usedUsages = new Set([encounter.data.usage]);
        const wrongUsages = [];
        for (const v of shuffle(VOCAB_DATA)) {
          if (v.id !== encounter.data.id && !usedWords.has(v.ch) && v.usage && !usedUsages.has(v.usage)) {
            usedWords.add(v.ch);
            usedUsages.add(v.usage);
            wrongUsages.push(v.usage);
            if (wrongUsages.length >= 3) break;
          }
        }
        uiState.data = {
          ...encounter.data,
          vocabMode: 'meaning',
          options: shuffle([encounter.data.usage, ...wrongUsages])
        };
      } else {
        uiState.data = {
          ...encounter.data,
          vocabMode: 'reading',
          options: buildVocabReadingOptions(encounter.data, VOCAB_DATA, shuffle)
        };
      }
    }
    if (encounter.type === 'listening') {
      const listeningMode = Math.random() < 0.5 ? 'meaning' : 'kanji';
      const usedIds = new Set([encounter.data.id]);
      const usedVals = new Set([listeningMode === 'meaning' ? encounter.data.usage : stripRuby(encounter.data.ch)]);
      const distractors = [];
      for (const v of shuffle(VOCAB_DATA)) {
        const val = listeningMode === 'meaning' ? v.usage : v.ch;
        const plainVal = listeningMode === 'meaning' ? v.usage : stripRuby(v.ch);
        if (!usedIds.has(v.id) && val && !usedVals.has(plainVal)) {
          usedIds.add(v.id);
          usedVals.add(plainVal);
          distractors.push(val);
          if (distractors.length >= 3) break;
        }
      }
      const correctVal = listeningMode === 'meaning' ? encounter.data.usage : encounter.data.ch;
      uiState.data = {
        ...encounter.data,
        listeningMode,
        showListeningKana: false,
        options: shuffle([correctVal, ...distractors])
      };
      sfx.playSonarPing();
      setTimeout(() => {
        if (tts.isSupported()) tts.speak(encounter.data.ch, 0.9);
      }, 260);
    }
    if (encounter.type === 'potion') {
      const indexedOptions = encounter.data.options.map((opt, idx) => ({
        opt,
        isCorrect: idx === encounter.data.correct
      }));
      const shuffledOptions = shuffle(indexedOptions);
      uiState.data = {
        ...encounter.data,
        options: shuffledOptions.map(item => item.opt),
        correct: shuffledOptions.findIndex(item => item.isCorrect)
      };
    }
    if (encounter.type === 'sort') {
      uiState.slots = [null, null, null, null];
      uiState.data = { ...encounter.data, available: shuffle([...encounter.data.parts]) };
    }
    setCombatUI(uiState);

    // Dramatic Arcade Cut-In Alerts
    if (isGolden) {
      sfx.playGoldenAlert();
      triggerArcadeBanner({
        kind: 'golden',
        code: 'RARE ENCOUNTER // JACKPOT',
        title: '💎 GOLDEN GLITCH 亂入！',
        subtitle: '擊破立即噴發 +80G 金幣雨（25% 額外掉落資料核心）'
      }, 1400);
    } else if (isNemesisHere) {
      sfx.playWarning();
      triggerArcadeBanner({
        kind: 'nemesis',
        code: 'ALERT // NEMESIS HUNTER',
        title: '⚔️ 宿敵弱點降臨！',
        subtitle: '克服曾答錯的弱點題目・擊破奪取雙倍突破賞金'
      }, 1350);
    } else if ((encounter.type === 'reading' || (waveChanged && encounter.wave === 3)) && encounter.type !== 'potion') {
      sfx.playWarning();
      triggerArcadeBanner({
        kind: 'boss',
        code: 'WARNING // OVERLORD DETECTED',
        title: '⚠️ BOSS 級霸主逼近！',
        subtitle: encounter.type === 'reading' ? '深層長文霸主現身・集中專注力解碼突破' : '最終波次 WAVE 3 啟動！'
      }, 1350);
    }
  };

  const buildMistakesQueue = () => {
    const mistakes = playerData.mistakes || [];
    const queue = [];
    const seen = new Set();
    mistakes.forEach((m) => {
      let item = null;
      let type = m.type || null;

      if (m.id) {
        if (VOCAB_IDS.has(m.id)) { type = 'vocab'; item = VOCAB_DATA.find(x => x.id === m.id); }
        else if (SORT_IDS.has(m.id)) { type = 'sort'; item = GRAMMAR_SORT_DATA.find(x => x.id === m.id); }
        else if (TYPE_IDS.has(m.id)) { type = 'type'; item = GRAMMAR_TYPE_DATA.find(x => x.id === m.id); }
        else if (MCQ_IDS.has(m.id)) { type = 'mcq'; item = GRAMMAR_MCQ_DATA.find(x => x.id === m.id); }
        else if (READING_IDS.has(m.id)) { type = 'reading'; item = READING_DATA.find(x => x.id === m.id); }
      }

      if (!item && m.q) {
        const vMatch = VOCAB_DATA.find(x => x.ch === m.q);
        const gsMatch = GRAMMAR_SORT_DATA.find(x => x.context === m.q);
        const gtMatch = GRAMMAR_TYPE_DATA.find(x => x.prompt === m.q);
        const gmMatch = GRAMMAR_MCQ_DATA.find(x => x.question === m.q);
        const rMatch = READING_DATA.find(x => x.questions?.some(rq => rq.q === m.q));
        if (vMatch) { type = 'vocab'; item = vMatch; }
        else if (gsMatch) { type = 'sort'; item = gsMatch; }
        else if (gtMatch) { type = 'type'; item = gtMatch; }
        else if (gmMatch) { type = 'mcq'; item = gmMatch; }
        else if (rMatch) { type = 'reading'; item = rMatch; }
      }

      if (item && type && !seen.has(item.id)) {
        seen.add(item.id);
        queue.push({ wave: type === 'reading' ? 3 : (type === 'vocab' ? 1 : 2), type, data: item });
      }
    });
    return shuffle(queue).slice(0, 10).sort((a, b) => a.wave - b.wave);
  };

  const startWaveRun = (modeOverride = null, customQueue = null) => {
    sfx.init();
    const targetMode = typeof modeOverride === 'string' ? modeOverride : practiceMode;
    let fullQueue;

    if (Array.isArray(customQueue) && customQueue.length > 0) {
      fullQueue = customQueue;
    } else if (targetMode === 'mistakes') {
      fullQueue = buildMistakesQueue();
      if (fullQueue.length === 0) {
        if (screen === 'battle') {
          setScreen('menu');
          return showToast("🎉 所有錯題皆已攻克完畢！", "success");
        }
        return showToast("目前沒有可複習的錯題！", "info");
      }
    } else if (targetMode === 'blitz') {
      const blitzVocab = getUnmastered(VOCAB_DATA, 24).map(q => ({ wave: 1, type: 'vocab', data: q }));
      const blitzMcq = getUnmastered(GRAMMAR_MCQ_DATA, 12).map(q => ({ wave: 1, type: 'mcq', data: q }));
      fullQueue = shuffle([...blitzVocab, ...blitzMcq]);
    } else if (targetMode === 'listening') {
      fullQueue = getUnmastered(VOCAB_DATA, 6).map((q, idx) => ({ wave: idx < 2 ? 1 : (idx < 4 ? 2 : 3), type: 'listening', data: q }));
    } else if (targetMode === 'vocab') {
      fullQueue = getUnmastered(VOCAB_DATA, 6).map((q, idx) => ({ wave: idx < 2 ? 1 : (idx < 4 ? 2 : 3), type: 'vocab', data: q }));
    } else if (targetMode === 'sort') {
      fullQueue = getUnmastered(GRAMMAR_SORT_DATA, 5).map((q, idx) => ({ wave: idx < 2 ? 1 : (idx < 4 ? 2 : 3), type: 'sort', data: q }));
    } else if (targetMode === 'type') {
      fullQueue = getUnmastered(GRAMMAR_TYPE_DATA, 5).map((q, idx) => ({ wave: idx < 2 ? 1 : (idx < 4 ? 2 : 3), type: 'type', data: q }));
    } else if (targetMode === 'mcq') {
      fullQueue = getUnmastered(GRAMMAR_MCQ_DATA, 6).map((q, idx) => ({ wave: idx < 2 ? 1 : (idx < 4 ? 2 : 3), type: 'mcq', data: q }));
    } else if (targetMode === 'reading') {
      fullQueue = getUnmastered(READING_DATA, 2).map(q => ({ wave: 3, type: 'reading', data: q }));
    } else {
      const w1Vocab = getUnmastered(VOCAB_DATA, 4).map(q => ({ wave: 1, type: 'vocab', data: q }));
      const potionQ = Math.random() > 0.4 ? getUnmastered(POTION_DATA, 1).map(q => ({ wave: 1, type: 'potion', data: q })) : [];
      const w2Sort = getUnmastered(GRAMMAR_SORT_DATA, 2).map(q => ({ wave: 2, type: 'sort', data: q }));
      const w2Type = getUnmastered(GRAMMAR_TYPE_DATA, 1).map(q => ({ wave: 2, type: 'type', data: q }));
      const w2Mcq = getUnmastered(GRAMMAR_MCQ_DATA, 2).map(q => ({ wave: 2, type: 'mcq', data: q }));
      const w3Reading = getUnmastered(READING_DATA, 1).map(q => ({ wave: 3, type: 'reading', data: q }));
      fullQueue = [...w1Vocab, ...potionQ, ...w2Sort, ...w2Type, ...w2Mcq, ...w3Reading];
    }

    if (fullQueue.length === 0) return showToast("題庫為空或載入失敗！", "error");

    clearAnswerTimer();
    const startRankTitle = computeSkillProfile(playerDataRef.current).currentRank.title;
    runStatsRef.current = {
      responseTimes: [],
      flashCount: 0,
      flashStreak: 0,
      maxFlashStreak: 0,
      maxCombo: 0,
      correctCount: 0,
      totalAnswered: 0,
      damageTakenTotal: 0,
      goldenSlain: 0,
      goldenSpawned: 0,
      levelUps: [],
      nemesisSlain: [],
      battleGold: 0,
      bonusGold: 0,
      prevRankTitle: startRankTitle
    };
    setBattleReport(null);
    setPendingLootBox(null);
    pendingBattleReportRef.current = null;
    setActiveProtocols([]);
    activeProtocolsRef.current = [];
    setWaveProtocolChoices(null);
    pendingWaveTransitionRef.current = null;
    setScanCharges(0);
    setLimitGauge(0);
    setLimitBuffTurns(0);
    setLimitCutIn(null);
    setBlitzTimeLeft(60);
    setLastAnswerInfo(null);
    setArcadeBanner(null);

    const resetHp = playerDataRef.current.maxHp || 100;
    const resetPlayerData = { ...playerDataRef.current, hp: resetHp };
    playerDataRef.current = resetPlayerData;
    setPlayerData(resetPlayerData);
    setCombo(0);
    setWaveState({
      isActive: true,
      currentWave: fullQueue[0].wave,
      queue: fullQueue,
      currentIndex: 0,
      shieldUsed: false,
      comboShieldUsed: false,
      overloadMode: false,
      firstBonusUsed: false,
      mode: targetMode
    });
    setIsPaused(false);
    loadEncounter(fullQueue[0], { isFirstEncounter: true });
    setScreen('battle');
    if (targetMode === 'blitz') {
      sfx.playFeverStart();
      triggerArcadeBanner({
        kind: 'fever',
        code: 'TIME ATTACK // 60s BLITZ',
        title: '⚡ 60 秒極限連斬開始！',
        subtitle: '答對 +2 秒・連擊無上限・衝刺最高賞金！'
      }, 1300);
    }
  };

  useEffect(() => {
    if (!account?.key || !isAuthResolved) return;

    // Load local backup immediately to avoid blocking
    try {
      const localRaw = localStorage.getItem(`neon_game_save_${account.key}`);
      if (localRaw) {
        const localData = JSON.parse(localRaw);
        const mergedLocal = {
          ...playerDataRef.current,
          ...localData,
          loginStreak: localData.loginStreak || 0,
          lastLoginDate: localData.lastLoginDate || '',
          mastery: localData.mastery || {},
          claimedMilestones: localData.claimedMilestones || [],
          gachaTickets: localData.gachaTickets || 0,
          dailyBounties: localData.dailyBounties || null,
          bestAvgSpeed: localData.bestAvgSpeed || 0,
          lastAvgSpeed: localData.lastAvgSpeed || 0,
          nemesisSlainCount: localData.nemesisSlainCount || 0,
          mistakeCounts: localData.mistakeCounts || {},
          doubleGoldCharges: localData.doubleGoldCharges || 0,
          itemLevels: localData.itemLevels || {},
          bestBlitzScore: localData.bestBlitzScore || 0,
          bestMaxCombo: localData.bestMaxCombo || 0,
          nickname: localData.nickname || '',
          uiTheme: localData.uiTheme || 'auto'
        };
        playerDataRef.current = mergedLocal;
        setPlayerData(mergedLocal);
      }
    } catch { /* ignore localStorage parse errors */ }

    if (!db || !user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const safetyTimer = setTimeout(() => setIsLoading(false), 4000);
    const docRef = doc(db, 'saves', `${SAVE_ID}_${account.key}`);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        clearTimeout(safetyTimer);
        if (snapshot.metadata.hasPendingWrites) {
          setIsLoading(false);
          return;
        }
        if (snapshot.exists()) {
          const data = snapshot.data();
          const currentLocal = playerDataRef.current;
          const isLocalNewer = (currentLocal.updatedAt || 0) > (data.updatedAt || 0);
          const mergedMastery = { ...(data.mastery || {}), ...(currentLocal.mastery || {}) };
          Object.keys(mergedMastery).forEach((k) => {
            mergedMastery[k] = Math.max(data.mastery?.[k] || 0, currentLocal.mastery?.[k] || 0);
          });
          const mergedItemLevels = { ...(data.itemLevels || {}), ...(currentLocal.itemLevels || {}) };
          Object.keys(mergedItemLevels).forEach((k) => {
            mergedItemLevels[k] = Math.max(data.itemLevels?.[k] || 0, currentLocal.itemLevels?.[k] || 0);
          });
          const mergedClaimed = Array.from(new Set([
            ...(data.claimedMilestones || []),
            ...(currentLocal.claimedMilestones || [])
          ]));
          const base = isLocalNewer ? { ...data, ...currentLocal } : { ...currentLocal, ...data };
          const merged = {
            ...base,
            loginStreak: base.loginStreak || 0,
            lastLoginDate: base.lastLoginDate || '',
            mastery: mergedMastery,
            claimedMilestones: mergedClaimed,
            gachaTickets: base.gachaTickets || 0,
            dailyBounties: base.dailyBounties || null,
            bestAvgSpeed: base.bestAvgSpeed || 0,
            lastAvgSpeed: base.lastAvgSpeed || 0,
            nemesisSlainCount: Math.max(data.nemesisSlainCount || 0, currentLocal.nemesisSlainCount || 0),
            mistakeCounts: base.mistakeCounts || {},
            doubleGoldCharges: base.doubleGoldCharges || 0,
            itemLevels: mergedItemLevels,
            bestBlitzScore: Math.max(data.bestBlitzScore || 0, currentLocal.bestBlitzScore || 0),
            bestMaxCombo: Math.max(data.bestMaxCombo || 0, currentLocal.bestMaxCombo || 0),
            nickname: base.nickname || '',
            uiTheme: base.uiTheme || 'auto'
          };
          playerDataRef.current = merged;
          setPlayerData(merged);
          try {
            localStorage.setItem(`neon_game_save_${account.key}`, JSON.stringify(merged));
          } catch { /* ignore storage errors */ }
        }
        setIsLoading(false);
      },
      (err) => {
        clearTimeout(safetyTimer);
        console.error("Firestore Snapshot Error:", err);
        setIsLoading(false);
      }
    );
    return () => {
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, [account?.key, isAuthResolved, user]);

  const saveGame = async (newData) => {
    const stampedData = {
      ...newData,
      ...(account ? { accountMode: account.mode, accountValue: account.value } : {}),
      updatedAt: Date.now()
    };
    playerDataRef.current = stampedData;
    setPlayerData(stampedData);
    if (account?.key) {
      try {
        localStorage.setItem(`neon_game_save_${account.key}`, JSON.stringify(stampedData));
      } catch { /* ignore storage errors */ }
    }
    if (account?.key && db && user) {
      try {
        await setDoc(doc(db, 'saves', `${SAVE_ID}_${account.key}`), stampedData, { merge: true });
      } catch (err) {
        console.error("Cloud save failed, kept in localStorage:", err);
      }
    }
  };

  useEffect(() => {
    if (relaxedMode) return;
    if (screen === 'battle' && combatUI.type === 'reading' && combatUI.timeLeft > 0 && !feedback.show && !isPaused && !isAnswering) {
      const timer = setTimeout(() => setCombatUI(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 })), 1000);
      return () => clearTimeout(timer);
    } else if (screen === 'battle' && combatUI.type === 'reading' && combatUI.timeLeft === 0 && !feedback.show && !isPaused && !isAnswering) {
      const latestPData = playerDataRef.current;
      const curHp = latestPData.hp ?? 100;
      let dmg = Math.floor((latestPData.maxHp || 100) * 0.3);

      if (equippedChip?.id === 'chip_ur1' && !waveState.shieldUsed && (curHp - dmg <= 0) && curHp > 0) {
        setWaveState(prev => ({ ...prev, shieldUsed: true }));
        dmg = Math.max(0, curHp - 1);
        showToast("🛡️ 量子死線防禦生效！強制保留 1 點護盾！", "success");
      }

      sfx.playError();
      triggerScreenShake();
      setCombo(0);

      const pData = {
        ...latestPData,
        mastery: { ...(latestPData.mastery || {}) },
        mistakeCounts: { ...(latestPData.mistakeCounts || {}) }
      };
      pData.hp = Math.max(0, curHp - dmg);
      if (combatUI.data) {
        const qId = combatUI.data.id;
        pData.mastery[qId] = 0;
        pData.mistakeCounts[qId] = (pData.mistakeCounts[qId] || 0) + 1;
        const qData = combatUI.data.questions?.[combatUI.readingStep];
        if (qData) {
          const optionsText = qData.optionTranslations && qData.optionTranslations.length > 0
            ? qData.options.map((opt, i) => `${i + 1}. ${opt} (${qData.optionTranslations[i]})`).join('\n')
            : '';
          const fullExplanation = optionsText ? `【選項翻譯】\n${optionsText}\n\n【解析】\n${qData.explanation}` : qData.explanation;
          const mistakeEntry = {
            id: qId,
            type: 'reading',
            q: qData.q,
            a: qData.options[qData.correct],
            exp: fullExplanation,
            example: combatUI.data.text || '【文章翻譯】',
            exampleZh: combatUI.data.translation
          };
          const filteredMistakes = (pData.mistakes || []).filter(
            m => !((mistakeEntry.id && m.id === mistakeEntry.id) || m.q === mistakeEntry.q)
          );
          pData.mistakes = [mistakeEntry, ...filteredMistakes].slice(0, 100);
        }
      }
      saveGame(pData);

      const resetTime = getReadingTimeLimit();
      setFeedback({ show: true, isWrong: true, damageTaken: dmg, text: '閱讀倒數歸零！可切換「休閒學習模式」關閉時間限制。', correct: '時間耗盡', example: '請加快閱讀理解或利用暫停鍵思考文章內容。', exampleZh: '' });
      setCombatUI(prev => ({ ...prev, timeLeft: resetTime }));
    }
  }, [combatUI.timeLeft, screen, combatUI.type, feedback.show, isPaused, isAnswering, relaxedMode]);

  const handleSecretClick = () => {
    if (!import.meta.env.DEV) return;
    setSecretClicks(p => p + 1);
    if (clickTimeout.current) clearTimeout(clickTimeout.current);
    clickTimeout.current = setTimeout(() => setSecretClicks(0), 1000);
  };
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    if (secretClicks >= 5) {
      saveGame({ ...playerData, gold: (playerData.gold || 0) + 5000, dataCores: (playerData.dataCores || 0) + 10 });
      showToast("⚠️【管理員模式】已注入 5000 G 與 10 顆資料核心！", "success");
      setSecretClicks(0);
    }
  }, [secretClicks]);

  useEffect(() => {
    if (!auth) {
      setIsAuthResolved(true);
      setIsLoading(false);
      return;
    }
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Auth Error", err);
      } finally {
        setIsAuthResolved(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthResolved(true);
    });
    return () => unsubscribe();
  }, []);
  const handleLoginSuccess = (enteredAccount) => {
    try {
      localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, JSON.stringify(enteredAccount));
    } catch (e) {
      console.error('Failed to persist active account:', e);
    }
    const freshDefault = createDefaultPlayerData();
    playerDataRef.current = freshDefault;
    setPlayerData(freshDefault);
    setAccount(enteredAccount);
    setScreen('menu');
  };

  const handleLogout = () => {
    clearAnswerTimer();
    clearGachaTimers();
    tts.stop();
    try {
      localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to remove active account:', e);
    }
    const freshDefault = createDefaultPlayerData();
    playerDataRef.current = freshDefault;
    setPlayerData(freshDefault);
    setGachaState({ status: 'idle', results: [], highestRarity: 'N', isUpgrade: false, displayRarity: 'N' });
    setFlashCutIn(null);
    setBattleReport(null);
    setAccount(null);
    setScreen('login');
  };

  const finishRun = (finalHp, enteredOverload = false, isBlitzEnd = false) => {
    clearAnswerTimer();
    const isBlitz = waveState.mode === 'blitz' || isBlitzEnd;
    const stats = runStatsRef.current;
    const baseGold = isBlitz
      ? Math.max(80, stats.correctCount * 22 + stats.maxCombo * 8)
      : (waveState.mode === 'mixed' ? 500 : (waveState.mode === 'reading' ? 300 : 250));
    let earnedGold = baseGold;
    if (equippedSkin?.id === 'skin_sakura') earnedGold = Math.floor(earnedGold * 1.2);
    else if (equippedSkin?.id === 'skin_r1') earnedGold = Math.floor(earnedGold * 1.1);
    if (equippedSkin?.id === 'skin_r_conbini') earnedGold += 60;
    if (equippedSkin?.id === 'skin_ur1') earnedGold += 100;
    if (activeSetBonus?.key === 'sakura') earnedGold = Math.floor(earnedGold * 1.4);
    if (activeSetBonus?.key === 'mythic') earnedGold = Math.floor(earnedGold * 1.5);
    if (activeSetBonus?.key === 'shachiku') earnedGold += 120;
    if (activeSetBonus?.key === 'chuuni') earnedGold += 100;
    if (equippedVFX?.id === 'vfx_ur1') earnedGold += 150;
    if (activeProtocolsRef.current.includes('devils_pact')) earnedGold = Math.floor(earnedGold * 1.5);
    if (enteredOverload) earnedGold = Math.floor(earnedGold * 0.5);

    const latest = playerDataRef.current;
    let usedDoubleGoldBuff = false;
    if ((latest.doubleGoldCharges || 0) > 0 && stats.correctCount > 0) {
      earnedGold *= 2;
      usedDoubleGoldBuff = true;
    }
    const avgSpeed = stats.responseTimes.length > 0
      ? stats.responseTimes.reduce((s, v) => s + v, 0) / stats.responseTimes.length
      : 0;
    const prevBest = latest.bestAvgSpeed || 0;
    const isNewBestSpeed = avgSpeed > 0 && (prevBest === 0 || avgSpeed < prevBest);
    const nextBestSpeed = isNewBestSpeed ? avgSpeed : prevBest;

    // Evaluate hidden surprise achievements!
    const newAchievements = evaluateRunAchievements({
      existingIds: latest.achievements || [],
      maxFlashStreak: stats.maxFlashStreak,
      maxCombo: stats.maxCombo,
      finalHp,
      isOverload: enteredOverload,
      correctCount: stats.correctCount,
      totalAnswered: stats.totalAnswered,
      damageTakenTotal: stats.damageTakenTotal,
      goldenSlain: stats.goldenSlain,
      nemesisSlainCount: stats.nemesisSlain.length,
      usedDevilsPact: activeProtocolsRef.current.includes('devils_pact')
    });
    const achGold = newAchievements.reduce((s, a) => s + (a.rewardGold || 0), 0);
    const achCores = newAchievements.reduce((s, a) => s + (a.rewardCores || 0), 0);
    const mergedAchievements = Array.from(new Set([...(latest.achievements || []), ...newAchievements.map(a => a.id)]));

    // Update Daily Bounties progress!
    const todayStr = getLocalDateString();
    const curBounties = normalizeDailyBounties(latest.dailyBounties, todayStr);
    const nextBounties = {
      ...curBounties,
      runs: curBounties.runs + (stats.correctCount > 0 ? 1 : 0),
      bestCombo: Math.max(curBounties.bestCombo, stats.maxCombo),
      flashTotal: curBounties.flashTotal + stats.flashCount
    };

    const nextBestBlitz = isBlitz ? Math.max(latest.bestBlitzScore || 0, stats.correctCount) : (latest.bestBlitzScore || 0);
    const nextBestCombo = Math.max(latest.bestMaxCombo || 0, stats.maxCombo);

    const updatedData = {
      ...latest,
      hp: latest.maxHp || 100,
      gold: (latest.gold || 0) + earnedGold + achGold,
      dataCores: (latest.dataCores || 0) + achCores,
      doubleGoldCharges: usedDoubleGoldBuff ? Math.max(0, (latest.doubleGoldCharges || 0) - 1) : (latest.doubleGoldCharges || 0),
      bestBlitzScore: nextBestBlitz,
      bestMaxCombo: nextBestCombo,
      achievements: mergedAchievements,
      dailyBounties: nextBounties,
      bossKills: (latest.bossKills || 0) + 1,
      lastAvgSpeed: avgSpeed > 0 ? Number(avgSpeed.toFixed(2)) : (latest.lastAvgSpeed || 0),
      bestAvgSpeed: nextBestSpeed > 0 ? Number(nextBestSpeed.toFixed(2)) : 0
    };
    saveGame(updatedData);

    if (usedDoubleGoldBuff) {
      showToast('⚡ 幸運雙倍護符發動！本場結算金幣 ×2！', 'success');
    }

    const nextRankInfo = computeSkillProfile(updatedData);
    const isRankUp = Boolean(stats.prevRankTitle && nextRankInfo.currentRank.title !== stats.prevRankTitle);

    // Silently sync public summary to Hall of Fame leaderboard (ignores rules/offline failures)
    if (account?.key && db && user) {
      const mObj = updatedData.mastery || {};
      const mCount = Object.entries(mObj).filter(([id, c]) => c >= 3 && VALID_ENEMY_IDS.has(id)).length;
      const pRate = Math.min(100, Math.floor((mCount / VALID_ENEMY_IDS.size) * 100));
      setDoc(doc(db, 'leaderboard', `${SAVE_ID}_${account.key}`), {
        key: account.key,
        nickname: updatedData.nickname || `駭客-${account.key.slice(-4)}`,
        rankTitle: nextRankInfo.currentRank.title,
        rankBadge: nextRankInfo.currentRank.badge,
        bestBlitzScore: updatedData.bestBlitzScore || 0,
        bestMaxCombo: updatedData.bestMaxCombo || 0,
        purificationRate: pRate,
        xp: nextRankInfo.xp || 0,
        updatedAt: Date.now()
      }, { merge: true }).catch(() => {});
    }

    if (newAchievements.length > 0) {
      sfx.playAchievement();
      const firstAch = newAchievements[0];
      triggerArcadeBanner({
        kind: 'achievement',
        badge: firstAch.badge,
        title: firstAch.title,
        subtitle: `+${firstAch.rewardGold} G${firstAch.rewardCores ? ` / +${firstAch.rewardCores} 資料核心` : ''}`
      }, 3200);
    }

    vfxCanvasRef.current?.triggerCelebration(isRankUp ? 'UR' : 'SSR');

    const reportObj = {
      avgSpeed,
      prevAvgSpeed: latest.lastAvgSpeed || 0,
      isNewBestSpeed,
      flashCount: stats.flashCount,
      maxCombo: stats.maxCombo,
      goldenSlain: stats.goldenSlain,
      activeProtocols: [...activeProtocolsRef.current],
      newAchievements,
      achGold,
      achCores,
      correctCount: stats.correctCount,
      totalAnswered: stats.totalAnswered,
      levelUps: stats.levelUps,
      nemesisSlain: stats.nemesisSlain,
      earnedGold: earnedGold + stats.battleGold + achGold,
      bonusGold: stats.battleGold,
      isOverload: enteredOverload,
      isRankUp,
      prevRankTitle: stats.prevRankTitle,
      rankInfo: nextRankInfo
    };

    tts.stop();
    setWaveProtocolChoices(null);
    setLimitCutIn(null);
    setScreen('menu');

    // Present interactive 3-tap Victory Cyber Loot Box before the Battle Report!
    if (stats.correctCount >= 1) {
      const accuracy = stats.totalAnswered > 0 ? Math.round((stats.correctCount / stats.totalAnswered) * 100) : 100;
      pendingBattleReportRef.current = reportObj;
      setPendingLootBox(rollVictoryLootBox(accuracy, isBlitz));
    } else {
      setBattleReport(reportObj);
    }
  };

  // 60-Second Blitz Mode Countdown Timer
  useEffect(() => {
    if (screen !== 'battle' || waveState.mode !== 'blitz') return;
    if (isPaused || feedback.show || pendingLootBox) return;
    if (blitzTimeLeft <= 0) {
      sfx.playWarning();
      finishRun(playerDataRef.current.hp, false, true);
      return;
    }
    const timer = setTimeout(() => {
      const nextSec = blitzTimeLeft - 1;
      if (nextSec > 0 && nextSec <= 10) {
        sfx.playBlitzTick(nextSec <= 5);
      }
      setBlitzTimeLeft(nextSec);
    }, 1000);
    return () => clearTimeout(timer);
  }, [screen, waveState.mode, blitzTimeLeft, isPaused, feedback.show, pendingLootBox]);

  const handleLootCrackTap = (step, opened, tier) => {
    triggerScreenShake();
    if (!opened) {
      triggerImpactFlash('white');
      vfxCanvasRef.current?.triggerAttack({ style: 'vfx_cyber', isCrit: step >= 2, x: 0.5, y: 0.48 });
    } else {
      triggerImpactFlash('gold');
      vfxCanvasRef.current?.triggerCelebration(tier === 'jackpot' ? 'UR' : 'SSR');
      vfxCanvasRef.current?.triggerCoinRain(tier === 'jackpot' ? 36 : 22);
    }
  };

  const handleClaimLootBox = (box) => {
    setPendingLootBox(null);
    if (box) {
      const latest = playerDataRef.current;
      saveGame({
        ...latest,
        gold: (latest.gold || 0) + (box.gold || 0),
        dataCores: (latest.dataCores || 0) + (box.cores || 0),
        gachaTickets: (latest.gachaTickets || 0) + (box.tickets || 0)
      });
    }
    const report = pendingBattleReportRef.current;
    pendingBattleReportRef.current = null;
    if (report) {
      setBattleReport({
        ...report,
        earnedGold: (report.earnedGold || 0) + (box?.gold || 0)
      });
    }
  };

  const handleClaimBounty = (bountyDef) => {
    const todayStr = getLocalDateString();
    const latest = playerDataRef.current;
    const bState = normalizeDailyBounties(latest.dailyBounties, todayStr);
    const val = bState[bountyDef.metric] || 0;
    if (val < bountyDef.target || bState.claimed.includes(bountyDef.id)) return;

    sfx.playCoinBurst(6);
    sfx.haptic([20, 20, 35]);
    vfxCanvasRef.current?.triggerCoinRain(24);
    const nextBounties = {
      ...bState,
      claimed: [...bState.claimed, bountyDef.id]
    };
    saveGame({
      ...latest,
      gold: (latest.gold || 0) + bountyDef.rewardGold,
      dataCores: (latest.dataCores || 0) + (bountyDef.rewardCores || 0),
      dailyBounties: nextBounties
    });
    const coreTxt = bountyDef.rewardCores > 0 ? ` + ${bountyDef.rewardCores} 資料核心` : '';
    showToast(`🎯 每日懸賞完成！獲得 +${bountyDef.rewardGold} G${coreTxt}`, 'success');
  };

  const handleTriggerLimitBreak = () => {
    if (limitGauge < 100 || isAnsweringRef.current || feedback.show || isPaused || !combatUI.data) return;

    const themeKey = activeSetBonus?.key || equippedVFX?.set || 'default';
    setLimitGauge(0);
    setLimitBuffTurns((prev) => prev + 2);

    sfx.playLimitBreak();
    sfx.haptic([40, 30, 60, 30, 80]);
    triggerScreenShake();
    triggerImpactFlash('gold');
    vfxCanvasRef.current?.triggerLimitBreak(themeKey);

    const cutId = Date.now();
    setLimitCutIn({ id: cutId, themeKey });
    if (limitTimerRef.current) clearTimeout(limitTimerRef.current);
    limitTimerRef.current = setTimeout(() => {
      limitTimerRef.current = null;
      setLimitCutIn((prev) => (prev?.id === cutId ? null : prev));
    }, 1450);

    // Tactical Limit Break battlefield effect: eliminate ALL wrong choices or decode heavy hints!
    const type = combatUI.type;
    if (type === 'vocab' || type === 'listening' || type === 'mcq' || type === 'reading' || type === 'potion') {
      let options = [];
      let correctIdx = -1;
      if (type === 'vocab') {
        options = combatUI.data.options || [];
        const expected = combatUI.data.vocabMode === 'meaning' ? combatUI.data.usage : combatUI.data.answers?.[0];
        correctIdx = options.findIndex(o => o === expected);
        if (tts.isSupported()) tts.speak(combatUI.data.ch);
      } else if (type === 'listening') {
        options = combatUI.data.options || [];
        const expected = combatUI.data.listeningMode === 'meaning' ? combatUI.data.usage : combatUI.data.ch;
        correctIdx = options.findIndex(o => o === expected);
        if (tts.isSupported()) tts.speak(combatUI.data.ch, 0.85);
      } else if (type === 'mcq' || type === 'potion') {
        options = combatUI.data.options || [];
        correctIdx = combatUI.data.correct;
      } else if (type === 'reading') {
        const qData = combatUI.data.questions?.[combatUI.readingStep];
        options = qData?.options || [];
        correctIdx = qData?.correct ?? -1;
      }
      const allWrong = options.map((_, idx) => idx).filter(idx => idx !== correctIdx);
      setEliminatedOptions(allWrong);
    } else if (type === 'type') {
      setScanHintRevealed(true);
      setShowTranslationHint(true);
    } else if (type === 'sort') {
      const targetOrder = combatUI.data.correctOrder || [];
      let curSlots = [...combatUI.slots];
      let curAvail = [...(combatUI.data.available || [])];
      let placed = 0;
      for (let slotIdx = 0; slotIdx < curSlots.length && placed < 2; slotIdx++) {
        if (curSlots[slotIdx] === null) {
          const expectedPart = combatUI.data.parts[targetOrder[slotIdx]];
          const availIdx = curAvail.findIndex(p => p === expectedPart);
          if (availIdx !== -1) {
            curSlots[slotIdx] = expectedPart;
            curAvail[availIdx] = null;
            placed += 1;
          }
        }
      }
      if (placed > 0) {
        setCombatUI(prev => ({ ...prev, slots: curSlots, data: { ...prev.data, available: curAvail } }));
      }
    }

    showToast('⚡ LIMIT BREAK 解放！干擾全滅＋2 回合無敵護盾與 3X 暴擊賞金！', 'success');
  };

  const handleTestVfx = (vfxItem, e) => {
    if (e) e.stopPropagation();
    const styleId = vfxItem?.id || 'default';
    sfx.playHit(7, true, true);
    setTimeout(() => sfx.playShatter(), 110);
    sfx.haptic([20, 15, 30]);
    triggerScreenShake();
    triggerImpactFlash(vfxItem?.rarity === 'UR' || vfxItem?.rarity === 'SSR' ? 'gold' : 'white');
    vfxCanvasRef.current?.triggerAttack({
      style: styleId,
      isCrit: true,
      isFever: vfxItem?.rarity === 'UR',
      x: 0.5,
      y: 0.42
    });
    showToast(`⚔️ 試斬展示：${vfxItem ? vfxItem.item : '【預設】標準光斬'}`, 'info');
  };

  const handleNext = (newHp, requeuedCurrent = false) => {
    let enteredOverload = waveState.overloadMode;
    if (newHp <= 0 && !enteredOverload && waveState.mode !== 'blitz') {
      enteredOverload = true;
      showToast("⚠️ 護盾歸零！進入「過載續戰」：仍可完成本場學習與戰報，通關津貼減半", "error");
    }
    const effectiveQueue = requeuedCurrent && waveState.queue[waveState.currentIndex]
      ? [...waveState.queue, waveState.queue[waveState.currentIndex]]
      : waveState.queue;

    const nextIndex = waveState.currentIndex + 1;
    if (nextIndex >= effectiveQueue.length) {
      finishRun(newHp, enteredOverload, waveState.mode === 'blitz');
    } else {
      const nextEncounter = effectiveQueue[nextIndex];
      const waveChanged = nextEncounter.wave > waveState.currentWave;
      if (waveChanged) {
        let waveHeal = 0;
        if (activeSetBonus?.key === 'cyber') waveHeal += 10;
        if (equippedChip?.id === 'chip_nomihodai') waveHeal += 8;
        if (waveHeal > 0) {
          const cap = activeProtocolsRef.current.includes('nano_overcharge') ? Math.max(playerDataRef.current.maxHp || 100, 130) : (playerDataRef.current.maxHp || 100);
          const healedHp = Math.min(cap, Math.max(0, newHp) + waveHeal);
          if (healedHp !== newHp) {
            saveGame({ ...playerDataRef.current, hp: healedHp });
          }
        }
        // Pause between waves for Roguelike 3-Choice Tactical Protocol Draft!
        pendingWaveTransitionRef.current = {
          effectiveQueue,
          nextIndex,
          nextEncounter,
          enteredOverload
        };
        setWaveState(prev => ({ ...prev, queue: effectiveQueue, currentWave: nextEncounter.wave, currentIndex: nextIndex, overloadMode: enteredOverload }));
        sfx.playSelect();
        setWaveProtocolChoices(pickWaveProtocols(activeProtocolsRef.current, 3));
        return;
      }
      setWaveState(prev => ({ ...prev, queue: effectiveQueue, currentWave: nextEncounter.wave, currentIndex: nextIndex, overloadMode: enteredOverload }));
      loadEncounter(nextEncounter, { waveChanged: false });
    }
  };

  const handleSelectProtocol = (protocol) => {
    const pending = pendingWaveTransitionRef.current;
    pendingWaveTransitionRef.current = null;
    setWaveProtocolChoices(null);
    if (!protocol) {
      if (pending) loadEncounter(pending.nextEncounter, { waveChanged: true });
      return;
    }

    sfx.playSelect();
    vfxCanvasRef.current?.triggerCelebration(protocol.rarity === 'UR' ? 'UR' : 'SSR');

    const nextActive = [...activeProtocolsRef.current, protocol.id];
    activeProtocolsRef.current = nextActive;
    setActiveProtocols(nextActive);

    const latest = playerDataRef.current;
    if (protocol.id === 'quantum_scan') {
      setScanCharges(c => c + 2);
      showToast('👁️ 量子透視就緒！獲得 2 次主動「駭客掃描」技能', 'success');
    } else if (protocol.id === 'instant_fever') {
      setCombo((prev) => {
        const boosted = prev + 3;
        if (boosted > runStatsRef.current.maxCombo) runStatsRef.current.maxCombo = boosted;
        if (prev < 5 && boosted >= 5) {
          sfx.playFeverStart();
          triggerArcadeBanner({
            kind: 'fever',
            code: 'OVERDRIVE IGNITED',
            title: '🔥 FEVER MODE // 賞金 x2',
            subtitle: '瞬爆狂熱引擎點火！全場雙倍金幣＋雙重交叉斬啟動'
          }, 1300);
        }
        return boosted;
      });
      showToast('🔥 瞬爆狂熱引擎發動！Combo 立刻 +3！', 'success');
    } else if (protocol.id === 'nano_overcharge') {
      const cap = Math.max(latest.maxHp || 100, 130);
      const nextHp = Math.min(cap, Math.max(0, latest.hp || 0) + 35);
      saveGame({ ...latest, hp: nextHp });
      sfx.playHeal();
      vfxCanvasRef.current?.triggerHeal();
      showToast(`🛡️ 奈米過充完成！護盾飆升至 ${nextHp}！`, 'success');
    } else if (protocol.id === 'devils_pact') {
      const nextHp = Math.max(1, (latest.hp || 100) - 20);
      saveGame({ ...latest, hp: nextHp });
      triggerScreenShake();
      triggerImpactFlash('rose');
      showToast('😈 惡魔契約成立！護盾 -20，本場通關金幣 +50%！', 'info');
    } else {
      showToast(`⚡ 已注入協議：【${protocol.name}】`, 'success');
    }

    if (pending) {
      loadEncounter(pending.nextEncounter, { waveChanged: true });
    }
  };

  const handleUseScanSkill = () => {
    if (scanCharges <= 0 || isAnsweringRef.current || feedback.show || isPaused || !combatUI.data) return;

    const type = combatUI.type;
    if (type === 'vocab' || type === 'listening' || type === 'mcq' || type === 'reading' || type === 'potion') {
      let options = [];
      let correctIdx = -1;
      if (type === 'vocab') {
        options = combatUI.data.options || [];
        const expected = combatUI.data.vocabMode === 'meaning' ? combatUI.data.usage : combatUI.data.answers?.[0];
        correctIdx = options.findIndex(o => o === expected);
      } else if (type === 'listening') {
        options = combatUI.data.options || [];
        const expected = combatUI.data.listeningMode === 'meaning' ? combatUI.data.usage : combatUI.data.ch;
        correctIdx = options.findIndex(o => o === expected);
      } else if (type === 'mcq' || type === 'potion') {
        options = combatUI.data.options || [];
        correctIdx = combatUI.data.correct;
      } else if (type === 'reading') {
        const qData = combatUI.data.questions?.[combatUI.readingStep];
        options = qData?.options || [];
        correctIdx = qData?.correct ?? -1;
      }

      const remainingWrong = options
        .map((_, idx) => idx)
        .filter(idx => idx !== correctIdx && !eliminatedOptions.includes(idx));

      if (remainingWrong.length === 0) {
        return showToast('干擾選項皆已清除完畢！', 'info');
      }

      const toRemove = shuffle(remainingWrong).slice(0, type === 'potion' ? 1 : 2);
      setEliminatedOptions(prev => [...prev, ...toRemove]);
      setScanCharges(c => Math.max(0, c - 1));
      sfx.playSelect();
      vfxCanvasRef.current?.triggerHeal(0.5, 0.45);
      showToast(`👁️ 駭客掃描完成！已抹除 ${toRemove.length} 個干擾選項`, 'success');
      return;
    }

    if (type === 'sort') {
      const targetOrder = combatUI.data.correctOrder || [];
      const emptyIdx = combatUI.slots.findIndex(s => s === null);
      if (emptyIdx === -1) return;
      const expectedPart = combatUI.data.parts[targetOrder[emptyIdx]];
      const availIdx = (combatUI.data.available || []).findIndex(p => p === expectedPart);
      if (availIdx !== -1) {
        setScanCharges(c => Math.max(0, c - 1));
        sfx.playSelect();
        showToast(`👁️ 駭客掃描：已自動鎖定第 ${emptyIdx + 1} 格語塊！`, 'success');
        handleSortClick(expectedPart, true, availIdx);
      }
      return;
    }

    if (type === 'type') {
      if (scanHintRevealed) return showToast('此題已開啟量子解碼提示！', 'info');
      setScanHintRevealed(true);
      setShowTranslationHint(true);
      setScanCharges(c => Math.max(0, c - 1));
      sfx.playSelect();
      showToast('👁️ 駭客掃描：已揭露首字解碼與目標句意！', 'success');
    }
  };

  const getEncounterLabel = (type, data) => {
    if (!data) return '';
    if (type === 'vocab' || type === 'listening') return data.ch;
    if (type === 'sort') return `${data.context} ${data.example || ''}`.trim();
    if (type === 'type') return `${data.base} → ${data.correct}`;
    if (type === 'mcq') return data.options?.[data.correct] || data.question;
    if (type === 'reading') return `${stripRuby(data.text || '').slice(0, 22)}…`;
    return '';
  };

  const processAnswer = (isCorrect, heal = 0, mistakeInfo = null) => {
    if (isPaused || isAnsweringRef.current) return;
    isAnsweringRef.current = true;
    setIsAnswering(true);
    let pData = {
      ...playerDataRef.current,
      mastery: { ...(playerDataRef.current.mastery || {}) },
      mistakeCounts: { ...(playerDataRef.current.mistakeCounts || {}) }
    };

    const activeMs = (combatUI.elapsedMs || 0) + (combatUI.startTime ? Math.max(0, Date.now() - combatUI.startTime) : 0);
    const responseSec = Math.max(0.2, activeMs / 1000);
    if (combatUI.type !== 'potion') {
      runStatsRef.current.totalAnswered += 1;
      runStatsRef.current.responseTimes.push(Math.min(60, responseSec));
    }

    if (isCorrect) {
      const wasFever = combo >= 5;
      const newCombo = combatUI.type === 'potion' ? combo : combo + 1;
      const isFeverNow = newCombo >= 5;
      if (combatUI.type !== 'potion') {
        setCombo(newCombo);
        if (newCombo > runStatsRef.current.maxCombo) runStatsRef.current.maxCombo = newCombo;
      }

      const chronoExtra = activeProtocolsRef.current.includes('chrono_lock') ? 1.0 : 0;
      const flashThreshold = getFlashThreshold(combatUI.type) + (activeSetBonus?.key === 'chuuni' ? 0.6 : 0) + chronoExtra;
      const isFlashRead = combatUI.type !== 'potion' && responseSec <= flashThreshold;

      if (combatUI.type !== 'potion') {
        if (isFlashRead) {
          runStatsRef.current.flashStreak += 1;
          if (runStatsRef.current.flashStreak > runStatsRef.current.maxFlashStreak) {
            runStatsRef.current.maxFlashStreak = runStatsRef.current.flashStreak;
          }
        } else {
          runStatsRef.current.flashStreak = 0;
        }
      }

      if (combatUI.type === 'potion' && equippedVFX?.id === 'vfx_highball') {
        heal = Math.floor(heal * 1.5);
      }
      if (equippedChip?.id === 'chip_sakura') {
        heal += 5;
      }
      if (equippedChip?.id === 'chip_ramen' && combatUI.type !== 'potion' && newCombo > 0 && newCombo % 3 === 0) {
        heal += 10;
      }
      if (combatUI.type !== 'potion' && activeSetBonus?.key === 'mythic') {
        heal += 3;
      }
      if (combatUI.type !== 'potion' && activeProtocolsRef.current.includes('aegis_surge')) {
        heal += 8;
      }
      const hpCap = activeProtocolsRef.current.includes('nano_overcharge')
        ? Math.max(pData.maxHp || 100, 130)
        : (pData.maxHp || 100);
      pData.hp = Math.min(hpCap, (pData.hp || 0) + heal);

      let questionGold = 0;
      let luckyBonus = false;
      let defeatedNemesis = false;
      let reachedLv3 = false;
      let clearedMistake = false;
      let goldenCoreDropped = false;

      if (combatUI.type !== 'potion') {
        runStatsRef.current.correctCount += 1;
        questionGold += newCombo >= 3 ? 3 : 2;

        if (isFlashRead) {
          runStatsRef.current.flashCount += 1;
          runStatsRef.current.bonusGold += 5;
          questionGold += 5;
          triggerFlashCutIn(responseSec.toFixed(1));
        }
        if (waveState.currentIndex === 0 && !waveState.firstBonusUsed && equippedSkin?.id === 'skin_cyber') {
          questionGold += 50;
          setWaveState(prev => ({ ...prev, firstBonusUsed: true }));
        }
        if (newCombo >= 3 && equippedVFX?.id === 'vfx_cyber') {
          questionGold += 15;
        }
        if (equippedSkin?.id === 'skin_train') {
          questionGold += 12;
        }
        if (equippedSkin?.id === 'skin_takoyaki' && combatUI.type === 'reading') {
          questionGold += 20;
        }
        if (equippedVFX?.id === 'vfx_r_pencil' && combatUI.type === 'mcq') {
          questionGold += 8;
        }
        if (equippedSkin?.id === 'skin_r_shiba' && combatUI.type === 'vocab') {
          questionGold += 6;
        }
        if (equippedChip?.id === 'chip_n_wa_ga') {
          questionGold += 2;
        }
        if (activeSetBonus?.key === 'izakaya') {
          questionGold += 10;
        }
        if (equippedVFX?.id === 'vfx_coffee' && newCombo >= 2) {
          questionGold += 6;
        }
        if (equippedChip?.id === 'chip_deadline' && (pData.hp || 0) < (pData.maxHp || 100) * 0.5) {
          questionGold += 12;
        }
        if (equippedChip?.id === 'chip_ramen') {
          questionGold += 10;
        }
        if (equippedSkin?.id === 'skin_neko' && (isFlashRead || newCombo >= 3)) {
          questionGold += 8;
        }
        if (equippedVFX?.id === 'vfx_chuuni' && (combatUI.type === 'type' || combatUI.type === 'sort')) {
          questionGold += 10;
        }
        if (equippedVFX?.id === 'vfx_r1' && Math.random() < 0.25) {
          questionGold += 12;
          luckyBonus = true;
        }
        if (equippedVFX?.id === 'vfx_n_mos') {
          questionGold += 2;
        }

        // FEVER Overdrive 2x gold multiplier!
        if (isFeverNow) {
          questionGold *= 2;
        }
        // Roguelike Gold Overclock 2x multiplier!
        if (activeProtocolsRef.current.includes('gold_overclock')) {
          questionGold *= 2;
        }
        // Limit Break 3x Super Crit multiplier!
        if (limitBuffTurns > 0) {
          questionGold *= 3;
          setLimitBuffTurns(t => Math.max(0, t - 1));
        }

        // Charge Limit Break gauge!
        const gaugeGain = isFlashRead ? 35 : (isFeverNow ? 30 : 20);
        setLimitGauge(g => Math.min(100, g + gaugeGain));

        // 60s Blitz Mode: +2s bonus time per correct answer!
        if (waveState.mode === 'blitz') {
          setBlitzTimeLeft(t => Math.min(60, t + 2));
        }

        // Listening Intercept bonus gold!
        if (combatUI.type === 'listening') {
          questionGold += 15;
          runStatsRef.current.bonusGold += 15;
        }

        // Awakened equipment cosmetic bonus (+5% gold per forge star)
        const activeForgeLv = Math.max(
          pData.itemLevels?.[equippedVFX?.id] || 0,
          pData.itemLevels?.[equippedSkin?.id] || 0
        );
        if (activeForgeLv > 0) {
          questionGold = Math.round(questionGold * (1 + activeForgeLv * 0.05));
        }

        // Golden Glitch Jackpot!
        if (combatUI.isGolden) {
          questionGold += 80;
          runStatsRef.current.bonusGold += 80;
          runStatsRef.current.goldenSlain += 1;
          if (Math.random() < 0.25) {
            pData.dataCores = (pData.dataCores || 0) + 1;
            goldenCoreDropped = true;
          }
        }
      }

      if (combatUI.type !== 'potion' && combatUI.data) {
        const qId = combatUI.data.id;
        const prevLv = pData.mastery[qId] || 0;
        const nextLv = prevLv + 1;
        pData.mastery[qId] = nextLv;
        pData.vocabKills = (pData.vocabKills || 0) + 1;

        const qLabel = getEncounterLabel(combatUI.type, combatUI.data);
        if (prevLv < 3) {
          const cappedTo = Math.min(3, nextLv);
          const existingIdx = runStatsRef.current.levelUps.findIndex((u) => u.id === qId);
          if (existingIdx >= 0) {
            runStatsRef.current.levelUps[existingIdx].toLv = cappedTo;
          } else {
            runStatsRef.current.levelUps.push({ id: qId, label: qLabel, fromLv: prevLv, toLv: cappedTo });
          }
          if (nextLv === 3) reachedLv3 = true;
        }

        // Nemesis check & defeat
        const prevFails = pData.mistakeCounts[qId] || 0;
        if (prevFails >= 2) {
          pData.mistakeCounts[qId] = 0;
          pData.nemesisSlainCount = (pData.nemesisSlainCount || 0) + 1;
          questionGold += 30;
          runStatsRef.current.bonusGold += 30;
          runStatsRef.current.nemesisSlain.push({ id: qId, label: qLabel });
          defeatedNemesis = true;
        } else if (prevFails > 0) {
          pData.mistakeCounts[qId] = 0;
        }

        if (waveState.mode === 'nemesis_duel') {
          questionGold += 30;
          runStatsRef.current.bonusGold += 30;
        }

        if (waveState.mode === 'mistakes') {
          const prevLen = (pData.mistakes || []).length;
          pData.mistakes = (pData.mistakes || []).filter(m => m.id !== qId && m.q !== mistakeInfo?.q);
          if (pData.mistakes.length < prevLen && !defeatedNemesis) {
            clearedMistake = true;
          }
        }
      }

      if (questionGold > 0) {
        pData.gold = (pData.gold || 0) + questionGold;
        runStatsRef.current.battleGold += questionGold;
      }

      // Dynamic Sound Engine 2.0 + Canvas 2D Particle VFX + Beams + Hit-Stop + Haptics!
      const isBigHit = Boolean(isFlashRead || luckyBonus || combatUI.isGolden || defeatedNemesis || isFeverNow || limitBuffTurns > 0);
      const equippedForgeLevel = Math.max(
        pData.itemLevels?.[equippedVFX?.id] || 0,
        pData.itemLevels?.[equippedSkin?.id] || 0
      );
      if (combatUI.type === 'potion') {
        sfx.playHeal();
        sfx.haptic(15);
        triggerDamageNumber(`🛡️ +${heal}`, false, true);
        triggerFx('heal');
        triggerImpactFlash('emerald');
        vfxCanvasRef.current?.triggerHeal(0.5, 0.28);
      } else {
        const origin = lastTapOriginRef.current || { x: 0.5, y: 0.72 };
        sfx.playLaserShot(isBigHit);
        vfxCanvasRef.current?.triggerBeam({
          fromX: origin.x,
          fromY: origin.y,
          toX: 0.5,
          toY: 0.25,
          style: equippedVFX?.id || 'default',
          isCrit: isBigHit,
          isGolden: Boolean(combatUI.isGolden),
          forgeLevel: equippedForgeLevel
        });
        sfx.playHit(newCombo, isBigHit, isFeverNow);
        sfx.haptic(isBigHit ? [20, 15, 25] : 12);
        setTimeout(() => sfx.playShatter(), 110);
        setKilledMonster(true);

        const prefix = combatUI.isGolden ? '💎 ' : (isFlashRead || luckyBonus || isFeverNow ? '⚡ ' : '');
        const blitzTag = waveState.mode === 'blitz' ? ' (+2s)' : '';
        triggerDamageNumber(`${prefix}+${questionGold} G${blitzTag}`, isBigHit || questionGold >= 20);
        if (isBigHit || waveState.currentWave === 3) {
          triggerScreenShake();
          triggerHitStop();
        }
        triggerImpactFlash(combatUI.isGolden || isFlashRead ? 'gold' : 'white');

        vfxCanvasRef.current?.triggerAttack({
          style: equippedVFX?.id || 'default',
          isCrit: isBigHit,
          isFever: isFeverNow,
          isGolden: Boolean(combatUI.isGolden),
          x: 0.5,
          y: 0.27,
          forgeLevel: equippedForgeLevel
        });

        if (waveState.currentWave === 3 && combatUI.type !== 'reading') {
          vfxCanvasRef.current?.triggerArmorBreak({ x: 0.5, y: 0.25, isFullBreak: true });
          sfx.playArmorBreak(true);
        }

        if (waveState.mode === 'nemesis_duel') {
          sfx.playWantedStamp();
          triggerArcadeBanner({
            kind: 'eliminated',
            code: 'BOUNTY COLLECTED // +60G',
            title: 'ELIMINATED',
            subtitle: '☠️ 宿敵通緝目標已處決！'
          }, 1450);
        }

        if (combatUI.isGolden) {
          vfxCanvasRef.current?.triggerCoinRain(34);
          sfx.playCoinBurst(8);
        } else if (isFeverNow || isFlashRead) {
          vfxCanvasRef.current?.triggerCoinRain(10);
        }

        if (!wasFever && isFeverNow) {
          sfx.playFeverStart();
          vfxCanvasRef.current?.triggerCelebration('SSR');
          triggerArcadeBanner({
            kind: 'fever',
            code: 'OVERDRIVE IGNITED',
            title: '🔥 FEVER MODE // 賞金 x2',
            subtitle: '連續 5 斬超頻啟動！雙倍賞金＋雙重交叉斬全開'
          }, 1250);
        } else if (newCombo === 8 || newCombo === 12 || newCombo === 16) {
          sfx.playFeverStart();
          vfxCanvasRef.current?.triggerCelebration('UR');
          const milestoneMap = {
            8: { code: '8 COMBO // UNSTOPPABLE', title: '🔥 勢不可擋・UNSTOPPABLE!!', sub: '神經同步率突破 200%！' },
            12: { code: '12 COMBO // CYBER GODLIKE', title: '⚡ 神乎其技・GODLIKE!!', sub: '日語直覺完全覺醒！' },
            16: { code: '16 COMBO // TRANSCENDENT', title: '👑 語譯無雙・超越次元!!', sub: '傳說級連斬紀錄達成！' }
          };
          const m = milestoneMap[newCombo];
          triggerArcadeBanner({ kind: 'fever', code: m.code, title: m.title, subtitle: m.sub }, 1250);
        }

        if (combatUI.type === 'vocab') triggerFx('slash');
        else if (combatUI.type === 'sort') triggerFx('shield');
        else if (combatUI.type === 'type') triggerFx('magic');
        else triggerFx('slash');
      }

      // Prioritized, non-colliding toast notifications
      if (combatUI.isGolden) {
        showToast(`💎 擊破黃金變異體！大獎 +80G${goldenCoreDropped ? ' ＋掉落 1 顆資料核心！' : ' 金幣雨噴發！'}`, 'success');
      } else if (defeatedNemesis) {
        showToast(`⚔️ 宿敵討伐成功！獲得雙倍突破賞金 +30 G！`, 'success');
      } else if (reachedLv3) {
        showToast(`👑 完全掌握解鎖！此題已達 Lv.3 直覺反射`, 'success');
      } else if (clearedMistake) {
        showToast('✅ 已攻克錯題！自動移出錯誤日誌', 'success');
      } else if (luckyBonus) {
        showToast('⚡ 紫電一閃觸發！額外 +12 G 閃電紅包', 'success');
      }

      if (mistakeInfo) {
        setLastAnswerInfo({
          q: mistakeInfo.q || '',
          a: mistakeInfo.a || '',
          exp: mistakeInfo.exp || '',
          example: mistakeInfo.example || '',
          exampleZh: mistakeInfo.exampleZh || ''
        });
      }

      saveGame(pData);
      const shouldSkipBlockingModal = (flowMode || waveState.mode === 'blitz') && combatUI.type !== 'reading';
      if (mistakeInfo && !shouldSkipBlockingModal) {
        answerTimerRef.current = setTimeout(() => {
          answerTimerRef.current = null;
          isAnsweringRef.current = false;
          setIsAnswering(false);
          setFeedback({ show: true, isWrong: false, isReviewOnly: false, damageTaken: 0, text: mistakeInfo.exp || '', correct: mistakeInfo.a || '', example: mistakeInfo.example || '', exampleZh: mistakeInfo.exampleZh || '' });
        }, 720);
      } else {
        answerTimerRef.current = setTimeout(() => {
          answerTimerRef.current = null;
          handleNext(pData.hp);
        }, waveState.mode === 'blitz' ? 380 : (combatUI.isGolden ? 820 : 600));
      }
    } else {
      runStatsRef.current.flashStreak = 0;

      if (waveState.mode === 'blitz') {
        setBlitzTimeLeft(t => Math.max(0, t - 4));
      }

      let protectedCombo = false;
      if (equippedChip?.id === 'chip_r_anime' && !waveState.comboShieldUsed && combo > 0) {
        setWaveState(prev => ({ ...prev, comboShieldUsed: true }));
        protectedCombo = true;
      } else {
        setCombo(0);
      }

      let dmgTaken = relaxedMode
        ? 5
        : (combatUI.type === 'potion' ? 10 : (waveState.currentWave === 3 ? 25 : 15));

      if (limitBuffTurns > 0) {
        dmgTaken = 0;
        setLimitBuffTurns(t => Math.max(0, t - 1));
        showToast('⚡ 奧義無敵護盾生效！完全抵禦本次護盾傷害！', 'success');
      } else {
        if (activeSetBonus?.key === 'sakura') {
          dmgTaken = Math.max(1, Math.floor(dmgTaken * 0.8));
        }
        if (activeSetBonus?.key === 'shachiku') {
          dmgTaken = Math.max(1, Math.floor(dmgTaken * 0.75));
        }
        if (equippedChip?.id === 'chip_r_keigo') {
          dmgTaken = Math.max(1, dmgTaken - 3);
        }
        if (activeSetBonus?.key === 'izakaya' && Math.random() < 0.25) {
          dmgTaken = 0;
          showToast("🍻 醉拳閃避發動！完美躲過護盾損失！", "success");
        }

        if (equippedChip?.id === 'chip_ur1' && !waveState.shieldUsed && ((pData.hp || 0) - dmgTaken <= 0) && (pData.hp || 0) > 0) {
          setWaveState(prev => ({ ...prev, shieldUsed: true }));
          dmgTaken = Math.max(0, (pData.hp || 0) - 1);
          showToast("🛡️ 量子死線防禦發動！強制保留 1 點護盾！", "success");
        }
      }

      runStatsRef.current.damageTakenTotal += dmgTaken;
      sfx.playError(dmgTaken >= 20);
      sfx.haptic([35, 25, 45]);
      triggerScreenShake();
      triggerImpactFlash('rose');
      vfxCanvasRef.current?.triggerDamage();

      pData.hp = Math.max(0, (pData.hp || 0) - dmgTaken);
      let becameNemesis = false;
      if (combatUI.type !== 'potion' && combatUI.data) {
        const qId = combatUI.data.id;
        pData.mastery[qId] = 0;
        const nextFails = (pData.mistakeCounts[qId] || 0) + 1;
        pData.mistakeCounts[qId] = nextFails;
        if (nextFails === 2) becameNemesis = true;
      }
      if (becameNemesis) {
        showToast("🔴 此題已列為「宿敵弱點」！擊破後可獲雙倍賞金", "info");
      } else if (protectedCombo) {
        showToast("🎧 動漫雙倍速護盾：保留連擊不歸零！", "info");
      }

      if (mistakeInfo && combatUI.type !== 'potion') {
        const entry = { id: combatUI.data?.id, type: combatUI.type, ...mistakeInfo };
        const filteredMistakes = (pData.mistakes || []).filter(
          m => !((entry.id && m.id === entry.id) || m.q === entry.q)
        );
        pData.mistakes = [entry, ...filteredMistakes].slice(0, 100);
      }
      saveGame(pData);
      isAnsweringRef.current = false;
      setIsAnswering(false);
      setFeedback({ show: true, isWrong: true, isReviewOnly: false, damageTaken: dmgTaken, text: mistakeInfo?.exp || '指令錯誤', correct: mistakeInfo?.a || '', example: mistakeInfo?.example || '', exampleZh: mistakeInfo?.exampleZh || '' });
    }
  };

  const handleAcknowledgeFeedback = () => {
    tts.stop();
    const isReviewOnly = Boolean(feedback.isReviewOnly);
    const wasWrong = feedback.isWrong;
    const shouldRequeue = wasWrong && combatUI.type !== 'potion';
    setFeedback({ show: false, damageTaken: 0, text: '', correct: '', example: '', exampleZh: '', isWrong: false, isReviewOnly: false });
    if (isReviewOnly) {
      setCombatUI(prev => ({ ...prev, startTime: Date.now() }));
      return;
    }
    handleNext(playerDataRef.current.hp, shouldRequeue);
  };

  const handleVocabClick = (opt, e = null) => {
    if (!combatUI.data || isBattleScrollGuarded()) return;
    captureTapOrigin(e);
    const isMeaningMode = combatUI.data.vocabMode === 'meaning';
    const expected = isMeaningMode ? combatUI.data.usage : combatUI.data.answers[0];
    const correctDisplay = isMeaningMode ? `${combatUI.data.answers[0]}（${combatUI.data.usage}）` : combatUI.data.answers[0];
    processAnswer(opt === expected, 0, {
      q: combatUI.data.ch,
      a: correctDisplay,
      exp: combatUI.data.usage,
      example: combatUI.data.example,
      exampleZh: combatUI.data.exampleZh
    });
  };
  const handleListeningClick = (opt, e = null) => {
    if (!combatUI.data || isBattleScrollGuarded()) return;
    captureTapOrigin(e);
    const isMeaningMode = combatUI.data.listeningMode === 'meaning';
    const expected = isMeaningMode ? combatUI.data.usage : combatUI.data.ch;
    const correctDisplay = `${combatUI.data.ch}（${combatUI.data.usage}）`;
    processAnswer(opt === expected, 0, {
      q: `📡 聲波攔截：${combatUI.data.ch}`,
      a: correctDisplay,
      exp: `${combatUI.data.usage}（🎧 聽力攔截賞金 +15G）`,
      example: combatUI.data.example,
      exampleZh: combatUI.data.exampleZh
    });
  };
  const handleSortClick = (word, isAvailable, index) => {
    if (!combatUI.data || isAnsweringRef.current || isBattleScrollGuarded()) return;
    let newSlots = [...combatUI.slots], newAvailable = [...combatUI.data.available];
    if (isAvailable) {
      const emptyIdx = newSlots.findIndex(s => s === null); if (emptyIdx === -1) return;
      newSlots[emptyIdx] = word; newAvailable[index] = null;
    } else {
      if (!newSlots[index]) return;
      newSlots[index] = null; newAvailable[newAvailable.findIndex(s => s === null)] = word;
    }
    setCombatUI(prev => ({ ...prev, slots: newSlots, data: { ...prev.data, available: newAvailable } }));
    if (newSlots.filter(s => s !== null).length === 4) {
      const validOrders = [combatUI.data.correctOrder, ...(combatUI.data.acceptedOrders || [])];
      const userSentence = newSlots.join('');
      const matchedOrder = validOrders.find(order => order.map(idx => combatUI.data.parts[idx]).join('') === userSentence);
      const displayOrder = matchedOrder || combatUI.data.correctOrder;
      const correctSentence = displayOrder.map(idx => combatUI.data.parts[idx]).join('');
      const correctSentenceDisplay = displayOrder.map(idx => combatUI.data.parts[idx]).join(' ');
      const fullSentence = combatUI.data.context.includes('／')
        ? combatUI.data.context.replace('／', correctSentence)
        : `${combatUI.data.context}${correctSentence}`;
      const grammarNote = combatUI.data.example || '';
      const fullExp = grammarNote
        ? `${grammarNote}\n\n【中譯】${combatUI.data.translation}`
        : combatUI.data.translation;
      processAnswer(Boolean(matchedOrder), 0, {
        q: combatUI.data.context,
        a: correctSentenceDisplay,
        exp: fullExp,
        example: fullSentence,
        exampleZh: combatUI.data.translation
      });
    }
  };
  const handleTypeSubmit = (e) => {
    e.preventDefault();
    if (!combatUI.data || isAnsweringRef.current) return;
    const userInput = combatUI.inputValue.trim().replace(/\u3000/g, ' ');
    if (!userInput) {
      showToast("請先輸入答案！", "info");
      return;
    }
    const accepted = combatUI.data.acceptedAnswers || [combatUI.data.correct];
    const correctLabel = accepted.length > 1 ? accepted.join(' / ') : combatUI.data.correct;
    const userHira = toHiragana(userInput);
    const isCorrect = accepted.some((a) => {
      const plain = stripRuby(a);
      return plain === userInput || toHiragana(plain) === userHira;
    });
    processAnswer(isCorrect, 0, { q: combatUI.data.prompt, a: correctLabel, exp: combatUI.data.translation, example: combatUI.data.example, exampleZh: combatUI.data.exampleZh });
  };
  const handlePotionClick = (idx, e = null) => {
    if (!combatUI.data || isBattleScrollGuarded()) return;
    captureTapOrigin(e);
    const correctOpt = combatUI.data.options[combatUI.data.correct];
    const fullSentence = combatUI.data.context.includes('___')
      ? combatUI.data.context.replace('___', correctOpt)
      : combatUI.data.context;
    processAnswer(idx === combatUI.data.correct, 20, {
      q: combatUI.data.context,
      a: correctOpt,
      exp: combatUI.data.example || combatUI.data.translation,
      example: fullSentence,
      exampleZh: combatUI.data.translation
    });
  };
  const handleMcqClick = (idx, e = null) => {
    if (!combatUI.data || isBattleScrollGuarded()) return;
    captureTapOrigin(e);
    processAnswer(idx === combatUI.data.correct, 0, { q: combatUI.data.question, a: combatUI.data.options[combatUI.data.correct], exp: combatUI.data.explanation, example: combatUI.data.example, exampleZh: combatUI.data.exampleZh });
  };

  const handleReadingClick = (idx, e = null) => {
    if(!combatUI.data || !combatUI.data.questions || isAnsweringRef.current || isBattleScrollGuarded()) return;
    captureTapOrigin(e);
    const qData = combatUI.data.questions[combatUI.readingStep];

    const optionsText = qData.optionTranslations && qData.optionTranslations.length > 0
      ? qData.options.map((opt, i) => `${i + 1}. ${opt} (${qData.optionTranslations[i]})`).join('\n')
      : '';

    const fullExplanation = optionsText ? `【選項翻譯】\n${optionsText}\n\n【解析】\n${qData.explanation}` : qData.explanation;

    const feedbackInfo = {
      q: qData.q,
      a: qData.options[qData.correct],
      exp: fullExplanation,
      example: combatUI.data.text || '【文章翻譯】',
      exampleZh: combatUI.data.translation
    };

    if (idx === qData.correct) {
      if (combatUI.readingStep < combatUI.data.questions.length - 1) {
        const nextC = combo + 1;
        const isBreakingLastArmor = combatUI.readingStep === combatUI.data.questions.length - 2;
        const origin = lastTapOriginRef.current || { x: 0.5, y: 0.72 };
        const forgeLv = Math.max(
          playerDataRef.current.itemLevels?.[equippedVFX?.id] || 0,
          playerDataRef.current.itemLevels?.[equippedSkin?.id] || 0
        );
        setCombo(nextC);
        if (nextC > runStatsRef.current.maxCombo) runStatsRef.current.maxCombo = nextC;
        sfx.playLaserShot(isBreakingLastArmor || nextC >= 5);
        vfxCanvasRef.current?.triggerBeam({
          fromX: origin.x,
          fromY: origin.y,
          toX: 0.5,
          toY: 0.22,
          style: equippedVFX?.id || 'default',
          isCrit: isBreakingLastArmor || nextC >= 5,
          isBreak: isBreakingLastArmor,
          forgeLevel: forgeLv
        });
        sfx.playArmorBreak(isBreakingLastArmor);
        vfxCanvasRef.current?.triggerArmorBreak({ x: 0.5, y: 0.22, isFullBreak: isBreakingLastArmor });
        vfxCanvasRef.current?.triggerAttack({
          style: equippedVFX?.id || 'default',
          isCrit: isBreakingLastArmor || nextC >= 5,
          isFever: nextC >= 5,
          x: 0.5,
          y: 0.22,
          forgeLevel: forgeLv
        });
        triggerHitStop();
        triggerScreenShake();
        triggerImpactFlash(isBreakingLastArmor ? 'gold' : 'white');
        if (isBreakingLastArmor) {
          const updated = { ...playerDataRef.current, gold: (playerDataRef.current.gold || 0) + 40 };
          runStatsRef.current.battleGold += 40;
          runStatsRef.current.bonusGold += 40;
          saveGame(updated);
          triggerArcadeBanner({
            kind: 'break',
            code: 'SHIELD SHATTERED // +40G',
            title: '💥 ARMOR BREAK!!',
            subtitle: '霸主護甲全破！最後一擊直擊核心！'
          }, 1350);
          vfxCanvasRef.current?.triggerCoinRain(16);
        }
        setEliminatedOptions([]);
        setCombatUI(prev => ({ ...prev, readingStep: prev.readingStep + 1 }));
        triggerFx('slash');
      } else {
        processAnswer(true, 0, feedbackInfo);
      }
    } else {
      processAnswer(false, 0, feedbackInfo);
    }
  };

  const handlePause = () => {
    setCombatUI(prev => ({
      ...prev,
      elapsedMs: (prev.elapsedMs || 0) + (prev.startTime ? Math.max(0, Date.now() - prev.startTime) : 0),
      startTime: 0
    }));
    setIsPaused(true);
  };
  const handleResume = () => { setIsPaused(false); setCombatUI(prev => ({ ...prev, startTime: Date.now() })); };
  const handleRestartBattle = () => {
    clearAnswerTimer();
    setIsPaused(false);
    setWaveProtocolChoices(null);
    pendingWaveTransitionRef.current = null;
    setFeedback({ show: false, damageTaken: 0, text: '', correct: '', example: '', exampleZh: '', isWrong: false, isReviewOnly: false });
    startWaveRun(waveState.mode);
  };
  const handleSurrender = () => {
    clearAnswerTimer();
    setIsPaused(false);
    setWaveProtocolChoices(null);
    pendingWaveTransitionRef.current = null;
    setArcadeBanner(null);
    setFeedback({ show: false, damageTaken: 0, text: '', correct: '', example: '', exampleZh: '', isWrong: false, isReviewOnly: false });
    tts.stop();
    saveGame({ ...playerDataRef.current, hp: playerDataRef.current.maxHp || 100 });
    showToast("已安全撤退至主終端。", "info"); setScreen('menu');
  };

  const handleDailyCheckIn = () => {
    sfx.init();
    const today = getLocalDateString();
    if (playerData.lastLoginDate === today) return;
    setShowLuckyWheel(true);
  };

  const handleLuckyWheelClaim = (segment) => {
    setShowLuckyWheel(false);
    if (!segment) return;
    const latest = playerDataRef.current;
    const today = getLocalDateString();
    if (latest.lastLoginDate === today) return;
    let nextStreak = 1;
    let message = '系統首次連線！';
    if (latest.lastLoginDate) {
      const [tY, tM, tD] = today.split('-').map(Number);
      const [lY, lM, lD] = latest.lastLoginDate.split('-').map(Number);
      const diffDays = Math.round((new Date(tY, tM - 1, tD) - new Date(lY, lM - 1, lD)) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        nextStreak = (latest.loginStreak || 0) + 1;
        message = `連續簽到第 ${nextStreak} 天！`;
      } else if (diffDays >= 2) {
        nextStreak = 1;
        message = '歡迎回歸連線！連勝重新起算';
      }
    }
    const streakBonusGold = Math.min(nextStreak - 1, 5) * 20;
    const streakBonusCore = nextStreak > 0 && nextStreak % 3 === 0 ? 1 : 0;
    const totalGold = (segment.gold || 0) + streakBonusGold;
    const totalCores = (segment.cores || 0) + streakBonusCore;
    const totalTickets = segment.tickets || 0;
    const totalDoubleGold = segment.doubleGold || 0;

    vfxCanvasRef.current?.triggerCelebration(segment.tier === 'ur' ? 'UR' : 'SSR');
    vfxCanvasRef.current?.triggerCoinRain(segment.tier === 'ur' || segment.tier === 'ssr' ? 32 : 22);
    triggerImpactFlash('gold');

    saveGame({
      ...latest,
      lastLoginDate: today,
      loginStreak: nextStreak,
      gold: (latest.gold || 0) + totalGold,
      dataCores: (latest.dataCores || 0) + totalCores,
      gachaTickets: (latest.gachaTickets || 0) + totalTickets,
      doubleGoldCharges: (latest.doubleGoldCharges || 0) + totalDoubleGold
    });
    const extras = [];
    if (totalGold > 0) extras.push(`+${totalGold}G`);
    if (totalCores > 0) extras.push(`+${totalCores}核心`);
    if (totalTickets > 0) extras.push(`+${totalTickets}單抽券`);
    if (totalDoubleGold > 0) extras.push(`+${totalDoubleGold}雙倍護符`);
    showToast(`🎡 ${message} 轉盤獲得 ${extras.join(' / ')}！`, 'success');
  };

  const handleCompanionTap = () => {
    sfx.init();
    const forgeLv = Math.max(
      playerDataRef.current.itemLevels?.[equippedVFX?.id] || 0,
      playerDataRef.current.itemLevels?.[equippedSkin?.id] || 0
    );
    sfx.playHit(Math.min(8, 3 + forgeLv), forgeLv >= 3, forgeLv >= 5);
    sfx.haptic(15);
    vfxCanvasRef.current?.triggerAttack({
      style: equippedVFX?.id || 'default',
      isCrit: forgeLv >= 2,
      isFever: forgeLv >= 5,
      x: 0.5,
      y: 0.42,
      forgeLevel: forgeLv
    });
    const fallbackLines = [
      '「システム正常！今日も N4 を完全解読しよう！」',
      '「準備好了嗎？點擊出擊開始連斬！」',
      '「聽說 60 秒極限連斬可以狂賺金幣喔！」',
      '「試著蒐集同系列 3 件套裝啟動領域展開吧！」'
    ];
    const line = equippedSkin?.battleQuip || fallbackLines[Math.floor(Math.random() * fallbackLines.length)];
    setCompanionSpeech(line);
    if (companionTimerRef.current) clearTimeout(companionTimerRef.current);
    companionTimerRef.current = setTimeout(() => {
      companionTimerRef.current = null;
      setCompanionSpeech(null);
    }, 2800);
  };

  const handleForgeItem = (item, nextLevel, cost) => {
    if (!item) return;
    const latest = playerDataRef.current;
    if ((latest.dataCores || 0) < cost) {
      return showToast(`資料核心不足！需要 ${cost} 核心`, 'error');
    }
    const nextLevels = { ...(latest.itemLevels || {}), [item.id]: nextLevel };
    saveGame({
      ...latest,
      dataCores: (latest.dataCores || 0) - cost,
      itemLevels: nextLevels
    });
    setForgeTargetItem(null);
    vfxCanvasRef.current?.triggerCelebration(nextLevel >= 5 ? 'UR' : 'SSR');
    vfxCanvasRef.current?.triggerCoinRain(nextLevel >= 5 ? 30 : 14);
    triggerImpactFlash('gold');
    showToast(`⚒️ 覺醒鍛造成功！【${item.item}】提升至 ★${nextLevel}！`, 'success');
  };

  const buildCurrentLeaderboardEntry = (pData = playerDataRef.current) => {
    const prof = computeSkillProfile(pData);
    const mObj = pData.mastery || {};
    const mCnt = Object.entries(mObj).filter(([id, c]) => c >= 3 && VALID_ENEMY_IDS.has(id)).length;
    const pRate = Math.min(100, Math.floor((mCnt / VALID_ENEMY_IDS.size) * 100));
    const fallbackName = account?.key ? `駭客-${account.key.slice(-4)}` : '本機駭客';
    return {
      key: account?.key || 'local_player',
      nickname: pData.nickname || fallbackName,
      rankBadge: prof.currentRank.badge,
      rankTitle: prof.currentRank.title,
      bestBlitzScore: pData.bestBlitzScore || 0,
      bestMaxCombo: pData.bestMaxCombo || 0,
      purificationRate: pRate,
      xp: prof.xp || 0,
      isGhost: false
    };
  };

  const handleOpenLeaderboard = async () => {
    setShowLeaderboard(true);
    const myEntry = buildCurrentLeaderboardEntry();
    const mergedMap = new Map();
    CYBER_RIVAL_GHOSTS.forEach((g) => mergedMap.set(g.key, g));
    mergedMap.set(myEntry.key, myEntry);
    setLeaderboardEntries(Array.from(mergedMap.values()));

    if (!db || !user) return;
    setIsLeaderboardSyncing(true);
    try {
      const q = query(collection(db, 'leaderboard'), limit(30));
      const snap = await getDocs(q);
      snap.forEach((d) => {
        const row = d.data();
        if (row && row.key) {
          mergedMap.set(row.key, { ...row, isGhost: false });
        }
      });
      mergedMap.set(myEntry.key, myEntry);
      setLeaderboardEntries(Array.from(mergedMap.values()));
    } catch { /* silent fallback to ghosts + local entry if rules block reads */ }
    setIsLeaderboardSyncing(false);
  };

  const handleSaveNickname = (cleanName) => {
    const updated = { ...playerDataRef.current, nickname: cleanName };
    saveGame(updated);
    const myEntry = buildCurrentLeaderboardEntry(updated);
    setLeaderboardEntries((prev) => {
      const map = new Map(prev.map((e) => [e.key, e]));
      map.set(myEntry.key, myEntry);
      return Array.from(map.values());
    });
    if (account?.key && db && user) {
      setDoc(doc(db, 'leaderboard', `${SAVE_ID}_${account.key}`), {
        ...myEntry,
        updatedAt: Date.now()
      }, { merge: true }).catch(() => {});
    }
    showToast(`已更新公開代號為「${cleanName}」！`, 'success');
  };

  const getWantedNemesisList = () => {
    const mObj = playerDataRef.current.mastery || {};
    const counts = playerDataRef.current.mistakeCounts || {};
    const list = [];
    Object.entries(counts).forEach(([id, failCount]) => {
      if (failCount < 2 || (mObj[id] || 0) > 0) return;
      let type = null;
      let item = null;
      if (VOCAB_IDS.has(id)) { type = 'vocab'; item = VOCAB_DATA.find((x) => x.id === id); }
      else if (SORT_IDS.has(id)) { type = 'sort'; item = GRAMMAR_SORT_DATA.find((x) => x.id === id); }
      else if (TYPE_IDS.has(id)) { type = 'type'; item = GRAMMAR_TYPE_DATA.find((x) => x.id === id); }
      else if (MCQ_IDS.has(id)) { type = 'mcq'; item = GRAMMAR_MCQ_DATA.find((x) => x.id === id); }
      else if (READING_IDS.has(id)) { type = 'reading'; item = READING_DATA.find((x) => x.id === id); }
      if (type && item) {
        list.push({
          id,
          type,
          data: item,
          failCount,
          label: getEncounterLabel(type, item)
        });
      }
    });
    return list.sort((a, b) => b.failCount - a.failCount);
  };

  const handleStartNemesisDuel = (target) => {
    if (!target) return;
    setShowWantedBoard(false);
    sfx.playWarning();
    startWaveRun('nemesis_duel', [{ wave: 3, type: target.type, data: target.data }]);
  };

  const handleSelectUiTheme = (themeId) => {
    const updated = { ...playerDataRef.current, uiTheme: themeId };
    saveGame(updated);
    sfx.playSelect();
    const label = themeId === 'auto' ? '自動跟隨套裝' : (UI_THEMES.find((t) => t.id === themeId)?.name || '青藍駭客');
    showToast(`🎨 全域介面主題已切換為【${label}】！`, 'success');
  };

  // ==========================================
  // 抽獎核心運算 (含 UP 權重、保底、變色偽裝)
  // ==========================================
  const pickWeightedItem = (items) => {
    const totalWeight = items.reduce((sum, it) => sum + Math.max(0, Number(it.chance) || 0), 0);
    if (totalWeight <= 0) return items[items.length - 1];
    let rand = Math.random() * totalWeight;
    for (const item of items) {
      const w = Math.max(0, Number(item.chance) || 0);
      if (rand < w) return item;
      rand -= w;
    }
    return items[items.length - 1];
  };

  const rollSingleItem = (poolType, currentPity, bannerTheme) => {
    if (poolType === 'real') {
      const pool = playerDataRef.current.gachaPool || DEFAULT_GACHA_POOL;
      const wonItem = pickWeightedItem(pool) || pool[0];
      const chanceNum = Number(wonItem?.chance ?? 10);
      const rarity = wonItem?.rarity || (chanceNum <= 9 ? 'SSR' : (chanceNum <= 35 ? 'R' : 'N'));
      return { item: wonItem, rarity, isDuplicate: false };
    }

    const isHardPity = currentPity >= 29;
    const ssrBoost = currentPity >= 20 ? (currentPity - 19) * 5 : 0;
    const highRarityPool = VIRTUAL_GACHA_POOL.filter(i => i.rarity === 'UR' || i.rarity === 'SSR');
    const lowRarityPool = VIRTUAL_GACHA_POOL.filter(i => i.rarity === 'R' || i.rarity === 'N');
    const baseHighRate = highRarityPool.reduce((sum, i) => sum + Number(i.chance || 0), 0); // 22% (21% SSR + 1% UR)
    const roll = Math.random() * 100;

    let wonItem = null;
    if (isHardPity || roll < (baseHighRate + ssrBoost)) {
      if (bannerTheme?.featuredSet) {
        const featuredItems = highRarityPool.filter(i => i.set === bannerTheme.featuredSet);
        if (featuredItems.length > 0 && Math.random() < 0.6) {
          wonItem = pickWeightedItem(featuredItems);
        }
      }
      if (!wonItem) wonItem = pickWeightedItem(highRarityPool);
    } else {
      wonItem = pickWeightedItem(lowRarityPool);
    }

    const isDup = (playerDataRef.current.inventory || []).some(inv => inv?.id === wonItem.id);
    return { item: wonItem, rarity: wonItem.rarity, isDuplicate: isDup };
  };

  const executeGacha = (poolType = 'virtual', count = 1, useTicket = false) => {
    sfx.init();
    if (gachaState.status !== 'idle') return;
    const latestPlayer = playerDataRef.current;
    const usingFreeTicket = Boolean(useTicket && poolType === 'virtual' && count === 1 && (latestPlayer.gachaTickets || 0) > 0);
    const singleCost = poolType === 'virtual' ? 300 : 500;
    const cost = usingFreeTicket ? 0 : (count === 10 ? (singleCost * 9) : singleCost);

    if (!usingFreeTicket && (latestPlayer.gold || 0) < cost) {
      setBtnShake(true);
      sfx.playError();
      sfx.haptic(40);
      setTimeout(() => setBtnShake(false), 500);
      return showToast(`金幣不足！需要 ${cost} G`, "error");
    }

    const currentBanner = BANNER_THEMES[activeBannerIdx];
    let tempPity = latestPlayer.pityCount || 0;
    const ownedOrPulledIds = new Set((latestPlayer.inventory || []).map(inv => inv?.id).filter(Boolean));
    let results = [];
    let hasUR = false, hasSSR = false, hasR = false;

    for (let i = 0; i < count; i++) {
      if (count === 10 && i === 9 && !hasR && !hasSSR && !hasUR && poolType === 'virtual') {
        const rPool = VIRTUAL_GACHA_POOL.filter(item => item.rarity === 'R' || item.rarity === 'SSR' || item.rarity === 'UR');
        const forced = pickWeightedItem(rPool);
        const isDup = ownedOrPulledIds.has(forced.id);
        ownedOrPulledIds.add(forced.id);
        results.push({ item: forced, rarity: forced.rarity, isDuplicate: isDup });
        if (forced.rarity === 'UR' || forced.rarity === 'SSR') {
          tempPity = 0;
        } else {
          tempPity += 1;
        }
      } else {
        const res = rollSingleItem(poolType, tempPity, currentBanner);
        if (poolType === 'virtual' && res.item?.id) {
          res.isDuplicate = ownedOrPulledIds.has(res.item.id);
          ownedOrPulledIds.add(res.item.id);
        }
        results.push(res);
        if (poolType === 'virtual') {
          if (res.rarity === 'UR' || res.rarity === 'SSR') {
            tempPity = 0;
          } else {
            tempPity += 1;
          }
        }
      }
      const lastR = results[results.length - 1].rarity;
      if (lastR === 'UR') hasUR = true;
      if (lastR === 'SSR') hasSSR = true;
      if (lastR === 'R') hasR = true;
    }

    let addedInventory = [...(latestPlayer.inventory || [])];
    let gainedCores = 0;
    let refundGold = 0;

    const nowStr = new Date().toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const newHistory = results.map((r, idx) => ({
      id: Date.now() + idx,
      item: r.item.item || r.item,
      rarity: r.rarity,
      date: nowStr
    }));

    if (poolType === 'virtual') {
      results.forEach(r => {
        if (r.isDuplicate) {
          refundGold += 100;
          gainedCores += (r.rarity === 'UR' ? 5 : (r.rarity === 'SSR' ? 3 : 1));
        } else {
          addedInventory.push(r.item);
        }
      });
    }

    // Atomic save before starting reveal animation so reload/close never loses gold or rolled items
    saveGame({
      ...latestPlayer,
      gold: (latestPlayer.gold || 0) - cost + refundGold,
      gachaTickets: Math.max(0, (latestPlayer.gachaTickets || 0) - (usingFreeTicket ? 1 : 0)),
      inventory: addedInventory,
      pityCount: tempPity,
      dataCores: (latestPlayer.dataCores || 0) + gainedCores,
      gachaHistory: [...newHistory, ...(latestPlayer.gachaHistory || [])].slice(0, 60)
    });

    const highestRarity = hasUR ? 'UR' : (hasSSR ? 'SSR' : (hasR ? 'R' : 'N'));

    const willUpgrade = (highestRarity === 'SSR' || highestRarity === 'UR') && Math.random() < 0.35;
    const initialDisplayRarity = willUpgrade ? (hasR ? 'R' : 'N') : highestRarity;

    setGachaState({
      status: 'charging',
      results,
      highestRarity,
      isUpgrade: willUpgrade,
      displayRarity: initialDisplayRarity
    });

    const chargeDuration = highestRarity === 'UR' ? 3000 : (highestRarity === 'SSR' ? 2400 : 1500);
    sfx.playCharge(chargeDuration / 1000);

    clearGachaTimers();
    pendingGachaRevealRef.current = { highestRarity, gainedCores, refundGold };

    if (willUpgrade) {
      const upTimer = setTimeout(() => {
        sfx.playUpgradeGlitch();
        setGachaState(prev => ({ ...prev, status: 'upgrading', displayRarity: highestRarity }));
        triggerScreenShake();
        triggerImpactFlash('white');
        vfxCanvasRef.current?.triggerCelebration(highestRarity);
      }, chargeDuration - 900);
      gachaTimersRef.current.push(upTimer);
    }

    const revealTimer = setTimeout(() => {
      revealGachaNow();
    }, chargeDuration + 400);
    gachaTimersRef.current.push(revealTimer);
  };

  const revealGachaNow = () => {
    const pending = pendingGachaRevealRef.current;
    if (!pending) return;
    pendingGachaRevealRef.current = null;
    clearGachaTimers();

    if (pending.highestRarity === 'UR' || pending.highestRarity === 'SSR') {
      sfx.playRareChime(pending.highestRarity === 'UR');
      triggerScreenShake();
      triggerImpactFlash(pending.highestRarity === 'UR' ? 'gold' : 'white');
      vfxCanvasRef.current?.triggerCelebration(pending.highestRarity);
    } else {
      sfx.playHit(3, false, false);
      vfxCanvasRef.current?.triggerCelebration('R');
    }

    setGachaState(prev => ({ ...prev, status: 'revealed', displayRarity: pending.highestRarity }));

    if (pending.gainedCores > 0) {
      showToast(`重複裝備轉化：獲得 ${pending.gainedCores} 顆資料核心 + ${pending.refundGold} G！`, "info");
    }
  };

  const skipGacha = () => revealGachaNow();

  const closeGacha = () => {
    clearGachaTimers();
    pendingGachaRevealRef.current = null;
    setGachaState({ status: 'idle', results: [], highestRarity: 'N', isUpgrade: false, displayRarity: 'N' });
  };

  const getCoreCost = (rarity) => (rarity === 'UR' ? 15 : (rarity === 'SSR' ? 8 : (rarity === 'R' ? 3 : 1)));

  const handleExchangeCore = (item) => {
    const cost = getCoreCost(item.rarity);
    if ((playerData.dataCores || 0) < cost) return showToast(`資料核心不足！需要 ${cost} 顆`, "error");
    const isOwned = (playerData.inventory || []).some(inv => inv?.id === item.id);
    if (isOwned) return showToast("你已經擁有此裝備！", "error");

    sfx.playRareChime(item.rarity === 'UR' || item.rarity === 'SSR');
    saveGame({
      ...playerData,
      dataCores: playerData.dataCores - cost,
      inventory: [...(playerData.inventory || []), item]
    });
    showToast(`成功解析並解鎖：${item.item}！`, "success");
  };

  const handleClaimMilestone = (milestone) => {
    const ownedIds = new Set((playerData.inventory || []).map(i => i?.id).filter(Boolean));
    const claimed = playerData.claimedMilestones || [];
    if (ownedIds.size < milestone.count) return showToast(`尚需解鎖 ${milestone.count - ownedIds.size} 件收藏！`, "error");
    if (claimed.includes(milestone.count)) return;

    sfx.playRareChime(milestone.count >= 25);
    saveGame({
      ...playerData,
      gold: (playerData.gold || 0) + milestone.rewardGold,
      dataCores: (playerData.dataCores || 0) + milestone.rewardCores,
      claimedMilestones: [...claimed, milestone.count]
    });
    const coreMsg = milestone.rewardCores > 0 ? ` + ${milestone.rewardCores} 資料核心` : '';
    showToast(`🏆 達成圖鑑里程碑【${milestone.title}】！獲得 ${milestone.rewardGold} G${coreMsg}`, "success");
  };

  const handleEquipSet = (setKey) => {
    const ownedIds = new Set((playerData.inventory || []).map(i => i?.id).filter(Boolean));
    const setItems = VIRTUAL_GACHA_POOL.filter(i => i.set === setKey);
    const vfxItem = setItems.find(i => i.type === 'vfx');
    const skinItem = setItems.find(i => i.type === 'skin');
    const chipItem = setItems.find(i => i.type === 'chip');
    if (!vfxItem || !skinItem || !chipItem) return;
    if (!ownedIds.has(vfxItem.id) || !ownedIds.has(skinItem.id) || !ownedIds.has(chipItem.id)) {
      return showToast('尚未集齊該套裝的 3 件裝備！', 'error');
    }
    sfx.playHit();
    saveGame({
      ...playerData,
      equipped: {
        vfx: vfxItem.id,
        skin: skinItem.id,
        chip: chipItem.id
      }
    });
    showToast(`✨ 已一鍵著裝【${SET_BONUSES[setKey]?.name || setKey}】！`, "success");
  };

  const getRarityConfig = (rarity) => {
    if (rarity === 'UR') return { color: 'text-rose-400', border: 'border-rose-500', bg: 'bg-rose-950', label: '🔥 UR 極致神話 🔥', shadow: 'shadow-[0_0_80px_rgba(244,63,94,0.9)]', ring1: 'border-rose-500', ring2: 'border-purple-500', badge: 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-[0_0_15px_rose]' };
    if (rarity === 'SSR') return { color: 'text-yellow-400', border: 'border-yellow-400', bg: 'bg-yellow-950', label: '✨ SSR 特異大獎 ✨', shadow: 'shadow-[0_0_60px_rgba(250,204,21,0.8)]', ring1: 'border-yellow-500', ring2: 'border-red-500', badge: 'bg-yellow-500 text-black shadow-[0_0_10px_gold]' };
    if (rarity === 'R') return { color: 'text-purple-400', border: 'border-purple-400', bg: 'bg-purple-950', label: '🌟 R 階稀有 🌟', shadow: 'shadow-[0_0_40px_rgba(168,85,247,0.6)]', ring1: 'border-purple-500', ring2: 'border-fuchsia-500', badge: 'bg-purple-500 text-white' };
    return { color: 'text-blue-400', border: 'border-blue-500', bg: 'bg-blue-950', label: '📦 N 階量產型', shadow: 'shadow-[0_0_20px_rgba(59,130,246,0.4)]', ring1: 'border-blue-500/50', ring2: 'border-cyan-500/50', badge: 'bg-blue-900 text-blue-200' };
  };

  const getComboStyle = () => {
    if (combo >= 5) return 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-400 to-cyan-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.9)] scale-125 animate-pulse';
    if (combo >= 3) return 'text-yellow-400 drop-shadow-[0_0_8px_yellow] scale-110';
    return 'text-white scale-100 opacity-85';
  };

  const renderVFX = () => {
    if (!combatFx) return null;
    const vfxClass = equippedVFX ? equippedVFX.vfxClass : 'bg-white shadow-[0_0_20px_10px_rgba(6,182,212,0.8)]';
    const shieldClass = equippedVFX?.shieldClass || 'text-cyan-400';
    const magicClass = equippedVFX?.magicClass || 'to-red-500';
    const extraIcon = equippedVFX?.extra;

    if (combatFx === 'slash') return (
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-1.5 z-0 rounded-full flex items-center justify-center ${vfxClass}`} style={{ animation: 'slash-cut 0.42s ease-out forwards' }}>
        {extraIcon && <span className="absolute text-5xl animate-ping opacity-90" style={{ transform: 'rotate(30deg)' }}>{extraIcon}</span>}
      </div>
    );
    if (combatFx === 'shield') return <Hexagon size={150} className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0 ${shieldClass}`} style={{ animation: 'shield-burst 0.5s ease-out forwards' }} />;
    if (combatFx === 'magic') return <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 bg-gradient-to-t from-transparent z-0 origin-bottom ${magicClass}`} style={{ height: '300px', animation: 'magic-pillar 0.5s ease-out forwards' }} />;
    if (combatFx === 'heal') return <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-green-500/20 rounded-full blur-xl z-0" style={{ animation: 'flash-white 0.5s ease-out forwards' }} />;
  };

  if (isLoading) return <div className="min-h-screen bg-gray-950 text-cyan-50 flex justify-center items-center font-cyber">系統初始化中...</div>;
  const currentRarityConfig = getRarityConfig(gachaState.displayRarity);

  const isNemesisBattle =
    screen === 'battle' &&
    combatUI.data &&
    combatUI.type !== 'potion' &&
    (playerData.mistakeCounts?.[combatUI.data.id] || 0) >= 2 &&
    (masteryObj[combatUI.data.id] || 0) === 0;
  const isBossBattle = screen === 'battle' && waveState.currentWave === 3 && combatUI.type !== 'potion';
  const isFeverActive = screen === 'battle' && combo >= 5;
  const activeSetTheme = (activeSetBonus && SET_THEMES[activeSetBonus.key]) || (equippedVFX?.set && SET_THEMES[equippedVFX.set]) || null;
  const selectedUiThemeObj = playerData.uiTheme && playerData.uiTheme !== 'auto'
    ? UI_THEMES.find((t) => t.id === playerData.uiTheme && isThemeUnlocked(t, playerData))
    : null;
  const resolvedShellBorder = selectedUiThemeObj?.border || (activeSetTheme ? activeSetTheme.border : 'border-cyan-900/50');
  const resolvedHeaderBorder = selectedUiThemeObj?.headerBorder || 'border-cyan-800/80';
  const resolvedShareThemeKey = selectedUiThemeObj?.shareKey || (activeSetBonus?.key === 'sakura' ? 'sakura' : (activeSetBonus?.key === 'mythic' ? 'void' : 'default'));

  const ambientThemeKey = isFeverActive
    ? 'fever'
    : (isNemesisBattle || isBossBattle)
      ? 'boss'
      : (selectedUiThemeObj ? selectedUiThemeObj.ambient : (activeSetTheme ? activeSetTheme.ambient : 'default'));

  const ambientGlowStyle = isFeverActive
    ? 'radial-gradient(circle at 50% 28%, rgba(251, 191, 36, 0.28) 0%, rgba(244, 63, 94, 0.16) 45%, transparent 78%)'
    : isNemesisBattle || isBossBattle
      ? 'radial-gradient(circle at 50% 30%, rgba(244, 63, 94, 0.26) 0%, rgba(153, 27, 27, 0.1) 45%, transparent 75%)'
      : (selectedUiThemeObj
        ? selectedUiThemeObj.glow
        : (activeSetTheme
          ? activeSetTheme.glow
          : (screen === 'battle' && combo >= 3
            ? 'radial-gradient(circle at 50% 30%, rgba(251, 191, 36, 0.2) 0%, rgba(245, 158, 11, 0.06) 45%, transparent 75%)'
            : 'radial-gradient(circle at 50% 28%, rgba(6, 182, 212, 0.18) 0%, rgba(16, 185, 129, 0.05) 45%, transparent 75%)')));

  const handleGachaChargeTap = (boost, rarity) => {
    sfx.playGachaTap(boost);
    const color = rarity === 'UR' ? '#f43f5e' : (rarity === 'SSR' ? '#fbbf24' : (rarity === 'R' ? '#c084fc' : '#22d3ee'));
    vfxCanvasRef.current?.triggerGachaChargePulse(color, boost);
  };

  return (
    <div ref={appShellRef} className={`h-[100dvh] max-h-[100dvh] w-full bg-gray-950 text-cyan-50 flex flex-col md:max-w-md md:mx-auto border-x ${resolvedShellBorder} relative shadow-2xl overflow-hidden ${screenShake ? 'animate-[camera-shake_0.3s_ease-in-out]' : ''} ${hitStop ? 'hit-stop-active' : ''}`}>

      {/* Cyber Atmosphere Layers */}
      <div className={`absolute inset-0 pointer-events-none z-0 ${isFeverActive ? 'cyber-grid-fever' : 'cyber-grid-bg'}`} />
      <div className="absolute inset-0 pointer-events-none z-0 transition-all duration-700" style={{ background: ambientGlowStyle }} />
      <div className="absolute inset-0 pointer-events-none z-0 cyber-scanlines opacity-70" />

      {/* Fever Overdrive Pulsing Neon Edge Vignette */}
      {isFeverActive && (
        <div
          className="absolute inset-0 pointer-events-none z-20"
          style={{ animation: 'fever-edge 1.2s ease-in-out infinite' }}
        />
      )}

      {/* High-DPI 60fps Canvas 2D VFX & Ambient Particle Engine */}
      <BattleVFXCanvas ref={vfxCanvasRef} ambientTheme={ambientThemeKey} />

      {/* Brief Full-Screen Impact Flash */}
      {impactFlash && (
        <div
          key={impactFlash.id}
          className={`absolute inset-0 pointer-events-none z-[75] ${
            impactFlash.color === 'gold'
              ? 'bg-amber-300/45'
              : impactFlash.color === 'rose'
                ? 'bg-rose-600/45'
                : impactFlash.color === 'emerald'
                  ? 'bg-emerald-400/35'
                  : 'bg-cyan-100/35'
          }`}
          style={{ animation: 'impact-flash-fade 0.24s ease-out forwards' }}
        />
      )}

      <style>{`
        @keyframes ring-spin-right { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes ring-spin-left { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes core-shake { 0%, 100% { transform: translate(0, 0) scale(1); } 25% { transform: translate(3px, -3px) scale(1.1); } 50% { transform: translate(-3px, 3px) scale(1.05); } 75% { transform: translate(-3px, -3px) scale(1.15); } }
        @keyframes flash-white { 0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes card-pop { 0% { transform: scale(0) translateY(100px) rotate(-10deg); opacity: 0; } 70% { transform: scale(1.08) translateY(-10px) rotate(2deg); opacity: 1; } 100% { transform: scale(1) translateY(0) rotate(0deg); opacity: 1; } }
        @keyframes text-glow { 0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor; } 50% { text-shadow: 0 0 25px currentColor, 0 0 40px currentColor; } }
        @keyframes camera-shake { 0%, 100% { transform: translate(0,0); } 20% { transform: translate(-6px, 5px) scale(1.02); } 40% { transform: translate(6px, -5px) scale(1.02); } 60% { transform: translate(-4px, -3px) scale(1.01); } 80% { transform: translate(4px, 3px) scale(1.01); } }
        @keyframes damage-float { 0% { transform: translateY(0) scale(1); opacity: 1; } 10% { transform: translateY(-20px) scale(1.5); } 100% { transform: translateY(-85px) scale(1); opacity: 0; } }
        @keyframes shake-error { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 50% { transform: translateX(8px); } 75% { transform: translateX(-8px); } }
        @keyframes slash-cut { 0% { width: 0; opacity: 1; transform: rotate(-30deg) scale(1); } 50% { width: 150%; opacity: 1; transform: rotate(-30deg) scale(1.5); } 100% { width: 180%; opacity: 0; transform: rotate(-30deg) scale(2); } }
        @keyframes shield-burst { 0% { transform: scale(0); opacity: 1; } 100% { transform: scale(3); opacity: 0; border-width: 2px; } }
        @keyframes magic-pillar { 0% { transform: scaleY(0); opacity: 1; } 50% { transform: scaleY(1); opacity: 0.8; } 100% { transform: scaleY(1) scaleX(2); opacity: 0; } }
        @keyframes upgrade-burst { 0% { transform: scale(0.8); filter: brightness(1); } 50% { transform: scale(1.3); filter: brightness(3); } 100% { transform: scale(1); filter: brightness(1); } }
      `}</style>

      {/* --- Toast --- */}
      <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-[100] transition-all duration-300 pointer-events-none w-[90%] max-w-sm ${toast.visible ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
        <div className={`px-5 py-3.5 rounded-xl font-bold shadow-2xl flex items-center justify-center gap-2 ${toast.type === 'error' ? 'bg-red-600/95 text-white' : (toast.type === 'success' ? 'bg-green-600/95 text-white' : 'bg-cyan-600/95 text-white')}`}>
          {toast.type === 'error' ? <AlertTriangle size={18} /> : <Info size={18} />}
          <span className="text-center text-sm">{toast.message}</span>
        </div>
      </div>

      {/* --- Arcade Cut-In Banner (WARNING / NEMESIS / GOLDEN / FEVER / ACHIEVEMENT) --- */}
      <ArcadeBanner banner={arcadeBanner} onDismiss={() => setArcadeBanner(null)} />

      {/* --- 神速直覺 Cut-in 橫幅 --- */}
      {flashCutIn && (
        <div
          key={flashCutIn.id}
          className="absolute top-28 inset-x-0 z-[80] pointer-events-none flex justify-center overflow-hidden"
        >
          <div
            className="w-full py-2 px-4 bg-gradient-to-r from-amber-500/95 via-yellow-400/95 to-cyan-400/95 text-black font-black text-xs sm:text-sm tracking-widest uppercase shadow-[0_0_25px_rgba(251,191,36,0.8)] border-y-2 border-white flex items-center justify-center gap-2 font-cyber"
            style={{ animation: 'cut-in-sweep 0.88s ease-out forwards' }}
          >
            <Zap size={15} fill="currentColor" /> FLASH READ // 神速直覺 {flashCutIn.sec}s <Zap size={15} fill="currentColor" />
          </div>
        </div>
      )}

      {/* --- 終極必殺技 LIMIT BREAK Cut-in --- */}
      <LimitBreakOverlay cutIn={limitCutIn} onDismiss={() => setLimitCutIn(null)} />

      {/* --- 勝利互動空投寶箱 (3 連擊敲開) --- */}
      <LootBoxModal
        lootBox={pendingLootBox}
        onCrackTap={handleLootCrackTap}
        onClaim={handleClaimLootBox}
      />

      {/* --- 波次間 Roguelike 駭客協議三選一 --- */}
      <WaveProtocolModal
        nextWave={waveState.currentWave}
        choices={waveProtocolChoices}
        onSelect={handleSelectProtocol}
      />

      {/* --- 抽卡動態展示 (支援 10 連、變色昇格與粒子爆裂) --- */}
      <GachaModal
        gachaState={gachaState}
        currentRarityConfig={currentRarityConfig}
        getRarityConfig={getRarityConfig}
        closeGacha={closeGacha}
        skipGacha={skipGacha}
        onChargeTap={handleGachaChargeTap}
        onCardFlipReveal={(rarity, wasFakeout) => {
          vfxCanvasRef.current?.triggerCelebration(rarity);
          if (wasFakeout) {
            triggerScreenShake();
            triggerImpactFlash('gold');
          }
        }}
      />

      {/* --- 每日霓虹幸運輪盤 --- */}
      <LuckyWheelModal
        isOpen={showLuckyWheel}
        streak={playerData.loginStreak || 0}
        onClose={() => setShowLuckyWheel(false)}
        onSpinComplete={handleLuckyWheelClaim}
      />

      {/* --- 超頻覺醒鍛造台 --- */}
      <ForgeModal
        item={forgeTargetItem}
        currentLevel={forgeTargetItem ? (playerData.itemLevels?.[forgeTargetItem.id] || 0) : 0}
        dataCores={playerData.dataCores || 0}
        onForge={handleForgeItem}
        onClose={() => setForgeTargetItem(null)}
      />

      {/* --- 賽博戰績海報預覽 --- */}
      <ShareCardModal
        isOpen={Boolean(shareCardPayload)}
        cardPayload={shareCardPayload}
        onClose={() => setShareCardPayload(null)}
        onNotify={showToast}
      />

      {/* --- 駭客殿堂排行榜 --- */}
      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        entries={leaderboardEntries}
        currentAccountKey={account?.key || 'local_player'}
        currentNickname={playerData.nickname || (account?.key ? `駭客-${account.key.slice(-4)}` : '本機駭客')}
        onSaveNickname={handleSaveNickname}
        isSyncing={isLeaderboardSyncing}
      />

      {/* --- 宿敵通緝令牆 --- */}
      <WantedBoardModal
        isOpen={showWantedBoard}
        onClose={() => setShowWantedBoard(false)}
        wantedList={getWantedNemesisList()}
        nemesisSlainCount={playerData.nemesisSlainCount || 0}
        onStartDuel={handleStartNemesisDuel}
      />

      {/* --- 戰後大腦語譯戰報 --- */}
      <BattleReportModal
        report={battleReport}
        onClose={() => setBattleReport(null)}
        onShareCard={(rep) => {
          setShareCardPayload({
            mode: 'report',
            playerName: playerData.nickname || (account?.key ? `駭客-${account.key.slice(-4)}` : '本機駭客'),
            rankInfo: rep?.rankInfo || computeSkillProfile(playerData),
            report: rep,
            playerData,
            purificationRate,
            themeKey: resolvedShareThemeKey
          });
        }}
      />

      {/* --- Header --- */}
      <header className={`bg-gray-900/90 backdrop-blur-md p-4 border-b ${resolvedHeaderBorder} flex flex-col gap-2 z-10 shrink-0 transition-colors`}>
        <div className="flex justify-between items-center text-sm gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-cyan-400 font-black font-cyber tracking-wider flex items-center gap-1.5"><Terminal size={16}/> N4 語譯駭客</span>
            {account && (
              <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono min-w-0">
                {account.mode === 'email' ? <Mail size={11} className="text-cyan-500 shrink-0" /> : <Smartphone size={11} className="text-cyan-500 shrink-0" />}
                <span className="truncate max-w-[140px]">{account.value}</span>
                {screen !== 'battle' && screen !== 'login' && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="切換帳號"
                    className="text-[10px] text-cyan-400 hover:text-cyan-200 underline flex items-center gap-0.5 shrink-0"
                  >
                    <LogOut size={10} /> 切換
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleBgm}
              className={`p-1.5 rounded-lg border transition-colors ${bgmEnabled ? 'text-cyan-300 bg-cyan-950/70 border-cyan-600/60 shadow-[0_0_8px_rgba(34,211,238,0.3)]' : 'text-gray-500 bg-gray-900 border-gray-800 hover:text-gray-300'}`}
              title={bgmEnabled ? '關閉賽博合成器 BGM' : '開啟賽博合成器 BGM'}
            >
              <Music size={14} />
            </button>
            <button onClick={() => { const next = !soundEnabled; setSoundEnabled(next); sfx.enabled = next; tts.enabled = next; if (!next) tts.stop(); }} className="text-gray-400 hover:text-white p-1" title="切換音效與日語發音">
              {soundEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>}
            </button>
            <span className="text-rose-400 text-xs font-bold bg-rose-950/60 px-2 py-1 rounded border border-rose-800"><Hexagon size={12} className="inline mr-1"/>{playerData.dataCores || 0}</span>
            <span className="text-yellow-400 font-bold"><Coins size={14} className="inline"/> {playerData.gold || 0} G</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-black flex items-center gap-1 shrink-0 ${screen === 'battle' && waveState.overloadMode ? 'text-rose-400 animate-pulse' : ((playerData.hp || 0) > (playerData.maxHp || 100) ? 'text-amber-300' : 'text-cyan-400')}`}>
            <Shield size={12} /> {screen === 'battle' && waveState.overloadMode ? '過載續戰' : ((playerData.hp || 0) > (playerData.maxHp || 100) ? '過充護盾' : '護盾')}
          </span>
          <div className={`flex-1 bg-gray-800 h-2.5 rounded-full overflow-hidden border relative ${screen === 'battle' && waveState.overloadMode ? 'border-rose-700' : ((playerData.hp || 0) > (playerData.maxHp || 100) ? 'border-amber-400' : 'border-cyan-900')}`}>
            <div
              className={`h-full transition-all duration-300 ${screen === 'battle' && waveState.overloadMode ? 'bg-rose-500' : ((playerData.hp || 0) > (playerData.maxHp || 100) ? 'bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300' : 'bg-gradient-to-r from-cyan-500 to-emerald-400')}`}
              style={{ width: `${Math.min(100, (Math.max(0, playerData.hp || 0) / (playerData.maxHp || 100)) * 100)}%` }}
            />
          </div>
          <span className={`text-[10px] font-mono shrink-0 ${(playerData.hp || 0) > (playerData.maxHp || 100) ? 'text-amber-300 font-black' : 'text-gray-400'}`}>{Math.max(0, playerData.hp || 0)}/{playerData.maxHp || 100}</span>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col relative">
        {screen === 'login' && (
          <LoginScreen onLogin={handleLoginSuccess} />
        )}
        {/* --- 主選單 (Hero 主視覺舞台) --- */}
        {screen === 'menu' && (() => {
          const skillProfile = computeSkillProfile(playerData);
          const tierStats = getTierSummary(masteryObj);
          const nemesisPendingCount = Object.entries(playerData.mistakeCounts || {}).filter(([id, c]) => c >= 2 && (masteryObj[id] || 0) === 0).length;
          const currentTierObj = DIFFICULTY_TIERS.find(t => t.id === difficultyTier) || DIFFICULTY_TIERS[0];
          const currentModeObj = PRACTICE_MODES.find(m => m.id === practiceMode) || PRACTICE_MODES[0];
          const todayStr = getLocalDateString();
          const checkedInToday = playerData.lastLoginDate === todayStr;
          const dailyState = normalizeDailyBounties(playerData.dailyBounties, todayStr);
          const claimableBounties = DAILY_BOUNTY_DEFS.filter(
            (b) => (dailyState[b.metric] || 0) >= b.target && !dailyState.claimed.includes(b.id)
          ).length;

          return (
          <div className="flex-1 flex flex-col p-4 gap-3 justify-between relative">
            {/* 頂部精簡狀態列：淨化進度 + 每日簽到 + 每日懸賞 */}
            <div className="bg-gray-900/75 backdrop-blur-sm p-3 rounded-2xl border border-cyan-900/60 flex flex-col gap-2 shadow-inner">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-black text-cyan-400 flex items-center gap-1 whitespace-nowrap">
                      <Target size={14} className="shrink-0" /> 世界淨化 {purificationRate}%
                    </span>
                    <span className="text-[10px] text-gray-500 font-bold whitespace-nowrap">({masteredCount}/{TOTAL_ENEMIES})</span>
                  </div>
                  <button
                    onClick={() => setShowDetailedProgress(!showDetailedProgress)}
                    className="text-[10px] text-cyan-400 hover:text-cyan-200 font-bold underline shrink-0"
                  >
                    {showDetailedProgress ? '收合' : '詳情'}
                  </button>
                </div>
                <div className="flex items-center gap-1.5 justify-end flex-wrap">
                  <button
                    type="button"
                    onClick={handleOpenLeaderboard}
                    className="px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 border bg-gray-800 text-amber-300 border-amber-600/60 hover:bg-gray-700 active:scale-95 transition-transform whitespace-nowrap"
                  >
                    🏆 排行
                  </button>
                  <button
                    onClick={() => setShowBounties(!showBounties)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 border transition-all whitespace-nowrap ${
                      claimableBounties > 0
                        ? 'bg-amber-500 text-black border-amber-300 animate-pulse shadow-[0_0_12px_rgba(251,191,36,0.65)]'
                        : 'bg-gray-800 text-amber-300 border-amber-700/60 hover:bg-gray-700'
                    }`}
                  >
                    🎯 懸賞 {dailyState.claimed.length}/3
                  </button>
                  <button
                    onClick={handleDailyCheckIn}
                    disabled={checkedInToday}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 transition-all whitespace-nowrap ${
                      checkedInToday
                        ? 'bg-gray-800 text-gray-400 border border-gray-700'
                        : 'bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-400 animate-pulse'
                    }`}
                  >
                    <CalendarCheck size={11} />
                    {checkedInToday ? '已簽到' : '🎡 轉盤簽到'}
                  </button>
                </div>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden border border-cyan-900/50">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-1000 shadow-[0_0_8px_cyan]" style={{ width: `${purificationRate}%` }} />
              </div>

              {/* 每日懸賞展開面板 */}
              {(showBounties || claimableBounties > 0) && (
                <div className="bg-gray-950/90 p-2.5 rounded-xl border border-amber-700/40 flex flex-col gap-1.5 mt-0.5 animate-in slide-in-from-top-2">
                  <div className="flex items-center justify-between text-[10px] font-black text-amber-300">
                    <span>🎯 今日賽博懸賞任務（每日重置）</span>
                    {showBounties && (
                      <button type="button" onClick={() => setShowBounties(false)} className="text-gray-400 hover:text-white underline">收合</button>
                    )}
                  </div>
                  {DAILY_BOUNTY_DEFS.map((b) => {
                    const val = Math.min(b.target, dailyState[b.metric] || 0);
                    const isClaimed = dailyState.claimed.includes(b.id);
                    const canClaim = val >= b.target && !isClaimed;
                    return (
                      <div key={b.id} className="flex items-center justify-between gap-2 bg-gray-900/90 border border-gray-800 rounded-lg px-2.5 py-1.5">
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-gray-200 truncate">
                            {b.icon} {b.title} <span className="text-cyan-400 font-mono text-[10px]">({val}/{b.target})</span>
                          </div>
                          <div className="text-[9px] text-yellow-400/90 font-bold">
                            獎勵：+{b.rewardGold}G{b.rewardCores > 0 ? ` +${b.rewardCores}核心` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!canClaim}
                          onClick={() => handleClaimBounty(b)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0 transition-transform ${
                            isClaimed
                              ? 'bg-gray-800 text-gray-500'
                              : canClaim
                                ? 'bg-amber-400 hover:bg-amber-300 text-black shadow-[0_0_10px_gold] active:scale-95'
                                : 'bg-gray-800/80 text-gray-500'
                          }`}
                        >
                          {isClaimed ? '已領' : (canClaim ? '領獎!' : '進行中')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {showDetailedProgress && (
                <div className="bg-gray-950/90 p-2.5 rounded-lg border border-gray-800 text-[11px] text-gray-400 flex flex-col gap-1 mt-1 animate-in slide-in-from-top-2">
                  <div className="flex justify-between"><span>單字 (Vocab)</span><span>{Object.entries(masteryObj).filter(([id, c]) => c >= 3 && VOCAB_IDS.has(id)).length} / {VOCAB_DATA.length}</span></div>
                  <div className="flex justify-between"><span>文法重組 (Sort)</span><span>{Object.entries(masteryObj).filter(([id, c]) => c >= 3 && SORT_IDS.has(id)).length} / {GRAMMAR_SORT_DATA.length}</span></div>
                  <div className="flex justify-between"><span>文法變化 (Type)</span><span>{Object.entries(masteryObj).filter(([id, c]) => c >= 3 && TYPE_IDS.has(id)).length} / {GRAMMAR_TYPE_DATA.length}</span></div>
                  <div className="flex justify-between"><span>文法選擇 (MCQ)</span><span>{Object.entries(masteryObj).filter(([id, c]) => c >= 3 && MCQ_IDS.has(id)).length} / {GRAMMAR_MCQ_DATA.length}</span></div>
                  <div className="flex justify-between"><span>閱讀 (Reading)</span><span>{Object.entries(masteryObj).filter(([id, c]) => c >= 3 && READING_IDS.has(id)).length} / {READING_DATA.length}</span></div>
                </div>
              )}
            </div>

            {/* 中央 Hero 主視覺舞台：活體全息夥伴與頻譜光環 */}
            <div className="flex-1 flex flex-col items-center justify-center py-2 relative min-h-[210px]">
              {companionSpeech && (
                <div className="mb-1.5 px-3 py-1.5 rounded-2xl bg-gray-900/95 border border-cyan-400/70 text-[11px] font-bold text-cyan-100 max-w-[92%] text-center shadow-[0_0_20px_rgba(34,211,238,0.35)] animate-in fade-in zoom-in-95 duration-150">
                  {companionSpeech}
                </div>
              )}

              {(() => {
                const heroForgeLv = Math.max(
                  playerData.itemLevels?.[equippedVFX?.id] || 0,
                  playerData.itemLevels?.[equippedSkin?.id] || 0
                );
                return (
                  <div className="relative flex items-center justify-center w-48 h-48">
                    <div className="absolute inset-0 pointer-events-none">
                      <AudioVisualizer
                        variant="ring"
                        barCount={24}
                        active={bgmEnabled}
                        color={activeSetTheme ? '#f472b6' : '#22d3ee'}
                        accentColor={heroForgeLv >= 3 ? '#fde047' : '#a855f7'}
                        className="w-full h-full pointer-events-none"
                      />
                    </div>
                    <div className={`absolute inset-4 rounded-full border border-dashed pointer-events-none ${activeSetTheme ? activeSetTheme.ring1 : 'border-cyan-500/40'}`} style={{ animation: 'ring-spin-right 22s linear infinite' }} />
                    <div className={`absolute inset-7 rounded-full border-2 border-dotted pointer-events-none ${activeSetTheme ? activeSetTheme.ring2 : 'border-emerald-400/35'}`} style={{ animation: 'ring-spin-left 15s linear infinite' }} />
                    <button
                      type="button"
                      onClick={handleCompanionTap}
                      title="點擊互動觸發特效與夥伴語音"
                      className={`relative z-10 w-32 h-32 rounded-full bg-gradient-to-br from-cyan-950/90 via-gray-900 to-blue-950/90 border-2 ${
                        heroForgeLv >= 5 ? 'border-amber-300 shadow-[0_0_38px_rgba(251,191,36,0.55)] holo-foil' : (activeSetTheme ? activeSetTheme.border : 'border-cyan-500/60 shadow-[0_0_35px_rgba(6,182,212,0.3)]')
                      } flex flex-col items-center justify-center text-center p-2 active:scale-90 transition-transform cursor-pointer`}
                    >
                      <div className="relative flex items-center justify-center">
                        <span className="text-4xl leading-none drop-shadow-[0_0_12px_rgba(255,255,255,0.45)] animate-[float-idle_2.6s_ease-in-out_infinite]">
                          {equippedSkin?.emoji || skillProfile.currentRank.badge}
                        </span>
                        {equippedVFX?.extra && (
                          <span className="absolute -right-5 -top-1 text-base drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]">
                            {equippedVFX.extra}
                          </span>
                        )}
                      </div>
                      {heroForgeLv > 0 && (
                        <span className="text-[10px] font-black text-amber-300 tracking-wider leading-none mt-1">
                          {'★'.repeat(heroForgeLv)}
                        </span>
                      )}
                      <span className="text-[10px] font-black text-cyan-200 leading-tight mt-1 truncate max-w-[100px]">
                        {skillProfile.currentRank.title}
                      </span>
                      <span className="text-[9px] font-bold text-cyan-400/90">{skillProfile.xp} XP</span>
                    </button>
                  </div>
                );
              })()}
              <div className="text-[9px] text-cyan-500/80 font-bold tracking-wider -mt-1">
                ✦ 點擊核心互動試斬・啟動夥伴語音 ✦
              </div>

              {/* XP Progress + Stat Micro Chips */}
              <div className="w-full max-w-[280px] flex flex-col items-center gap-2 mt-2">
                <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500" style={{ width: `${skillProfile.rankProgressPct}%` }} />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-black">
                  <span className="px-2 py-0.5 rounded bg-gray-900/90 border border-emerald-800/60 text-emerald-300">
                    🔥 連簽 {playerData.loginStreak || 0} 天
                  </span>
                  <span className="px-2 py-0.5 rounded bg-gray-900/90 border border-cyan-800/60 text-cyan-300">
                    📘 累計 {playerData.vocabKills || 0} 題
                  </span>
                  {(playerData.doubleGoldCharges || 0) > 0 && (
                    <span className="px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400 text-amber-200 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.4)]">
                      ⚡ 雙倍護符 ×{playerData.doubleGoldCharges}
                    </span>
                  )}
                  {(playerData.bestAvgSpeed || 0) > 0 && (
                    <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-700/60 text-amber-300">⚡ {playerData.bestAvgSpeed.toFixed(1)}s</span>
                  )}
                  {(playerData.nemesisSlainCount || 0) > 0 && (
                    <span className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-700/60 text-rose-300">⚔️ {playerData.nemesisSlainCount}</span>
                  )}
                  {(playerData.achievements || []).length > 0 && (
                    <span className="px-2 py-0.5 rounded bg-yellow-950/70 border border-yellow-600/60 text-yellow-300">
                      🏆 {(playerData.achievements || []).length}/{HIDDEN_ACHIEVEMENTS.length}
                    </span>
                  )}
                </div>
              </div>

              {activeSetBonus && (
                <div className={`mt-2 bg-cyan-950/60 border ${activeSetTheme ? activeSetTheme.border : 'border-cyan-600/50'} px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[11px] holo-foil`}>
                  <Layers size={13} className="text-cyan-300 shrink-0" />
                  <span className="text-cyan-200 font-black">{activeSetTheme ? activeSetTheme.badge : activeSetBonus.name}</span>
                </div>
              )}
            </div>

            {/* 出擊任務設定摘要 ＋ 主打 CTA */}
            <div className="flex flex-col gap-2.5">
              <div className="bg-gray-900/80 border border-gray-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
                <div className="flex flex-col min-w-0">
                  <div className="text-[10px] text-gray-400 font-bold flex items-center gap-1.5 flex-wrap">
                    <span className="text-emerald-300 font-black">{currentTierObj.label}</span>
                    <span>•</span>
                    <span className="text-cyan-300 font-black">{currentModeObj.label}</span>
                    {flowMode && <span className="text-amber-300">• ⚡連斬</span>}
                    {relaxedMode && <span className="text-emerald-400">• ☕休閒</span>}
                    {vocabHintEnabled && <span className="text-cyan-400">• 💡提示</span>}
                  </div>
                  {nemesisPendingCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowWantedBoard(true)}
                      className="text-[10px] text-rose-300 hover:text-rose-200 font-black mt-0.5 text-left underline"
                    >
                      🔴 目前有 {nemesisPendingCount} 題宿敵潛伏（點擊查看通緝令單挑！）
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowMissionConfig(true)}
                  className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-cyan-800/70 text-cyan-200 text-xs font-black flex items-center gap-1 shrink-0 active:scale-95 transition-transform"
                >
                  <SlidersHorizontal size={13} /> 切換設定
                </button>
              </div>

              <button
                onClick={() => startWaveRun()}
                className="relative group overflow-hidden cyber-chamfer bg-gradient-to-r from-cyan-900/90 via-cyan-800/90 to-blue-900/90 hover:from-cyan-700 hover:to-blue-700 border-2 border-cyan-400 p-4 flex items-center justify-center gap-3 text-lg font-black text-white shadow-[0_0_25px_rgba(6,182,212,0.35)] active:scale-95 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <Play size={22} fill="currentColor" /> 潛入戰鬥・{currentModeObj.label}
              </button>

              {(playerData.mistakes || []).length > 0 && (
                <button
                  type="button"
                  onClick={() => startWaveRun('mistakes')}
                  className="w-full py-2.5 px-3 rounded-xl bg-orange-950/60 hover:bg-orange-900/60 border border-orange-600/60 text-orange-200 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                >
                  <Flame size={14} className="text-orange-400" /> 立即進行錯題特訓（{(playerData.mistakes || []).length} 題待攻克）
                </button>
              )}
            </div>

            {/* 任務配置抽屜 Modal */}
            {showMissionConfig && (
              <div className="absolute inset-0 z-40 bg-black/85 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-150">
                <div className="bg-gray-900 border-t-2 border-cyan-500/70 rounded-t-3xl p-4 flex flex-col gap-3 max-h-[85vh] overflow-y-auto shadow-[0_-10px_40px_rgba(6,182,212,0.25)]">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                    <span className="text-sm font-black text-cyan-300 flex items-center gap-1.5">
                      <SlidersHorizontal size={16} /> 作戰任務配置
                    </span>
                    <button type="button" onClick={() => setShowMissionConfig(false)} className="p-1.5 rounded-full bg-gray-800 text-gray-400 hover:text-white">
                      <X size={16} />
                    </button>
                  </div>

                  {/* 難度階層篩選 */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><Layers size={13}/> 難度階層篩選</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {DIFFICULTY_TIERS.map((t) => {
                        const st = t.id === 'all' ? null : tierStats[Number(t.id)];
                        return (
                          <button
                            key={t.id}
                            onClick={() => setDifficultyTier(t.id)}
                            className={`p-2 rounded-lg text-left border transition-all ${difficultyTier === t.id ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200' : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:border-gray-600'}`}
                          >
                            <div className="flex justify-between items-center gap-1">
                              <span className="text-[11px] font-black truncate">{t.label}</span>
                              {st && <span className="text-[9px] text-emerald-400/90 font-bold shrink-0">{st.mastered}/{st.total}</span>}
                            </div>
                            <div className="text-[9px] text-gray-500 truncate mt-0.5">{t.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 練習單元 */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><BookOpen size={13}/> 訓練單元模式</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PRACTICE_MODES.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setPracticeMode(m.id)}
                          className={`p-2 rounded-lg text-xs font-bold border transition-all text-center ${practiceMode === m.id ? 'bg-cyan-900/60 border-cyan-400 text-cyan-200' : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:border-gray-600'}`}
                        >
                          <div>{m.label}</div>
                          <div className="text-[9px] font-normal text-gray-500 truncate">{m.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 輔助開關 */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={toggleFlowMode}
                      className={`col-span-2 p-2.5 rounded-xl text-xs font-bold border transition-colors ${flowMode ? 'bg-amber-950/70 border-amber-400 text-amber-200' : 'bg-gray-950 border-gray-800 text-gray-400'}`}
                    >
                      {flowMode ? '⚡ 連斬不斷流：開（答對直進下一題，底部可隨時查詳解）' : '📖 逐題解析模式：答對也顯示詳解彈窗'}
                    </button>
                    <button
                      type="button"
                      onClick={toggleVocabHint}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-colors ${vocabHintEnabled ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200' : 'bg-gray-950 border-gray-800 text-gray-400'}`}
                    >
                      {vocabHintEnabled ? '💡 初見單字提示：開' : '💡 初見單字提示：關'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRelaxedMode(!relaxedMode)}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-colors ${relaxedMode ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200' : 'bg-gray-950 border-gray-800 text-gray-400'}`}
                    >
                      {relaxedMode ? '☕ 休閒學習：不限時' : '⏱️ 標準計時模式'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => { setShowMissionConfig(false); startWaveRun(); }}
                    className="w-full py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  >
                    <Play size={16} fill="currentColor" /> 套用設定並開始「{currentModeObj.label}」
                  </button>
                </div>
              </div>
            )}
          </div>
          );
        })()}

        {/* --- 裝備庫 --- */}
        {screen === 'loadout' && (() => {
          const ownedIdSet = new Set((playerData.inventory || []).map(i => i?.id).filter(Boolean));
          const ownedTotal = VIRTUAL_GACHA_POOL.filter(i => ownedIdSet.has(i.id)).length;
          const totalPoolCount = VIRTUAL_GACHA_POOL.length;
          const collectPct = Math.min(100, Math.round((ownedTotal / totalPoolCount) * 100));
          const claimedList = playerData.claimedMilestones || [];

          const renderCategoryCardList = (itemType, defaultId, defaultLabel, emptyTitle) => {
            const categoryItems = VIRTUAL_GACHA_POOL.filter(i => i.type === itemType);
            const isDefaultEquipped = itemType === 'chip'
              ? !playerData.equipped?.chip
              : (playerData.equipped?.[itemType] || defaultId) === defaultId;

            return (
              <div className="grid grid-cols-1 gap-3">
                <div
                  onClick={() => saveGame({ ...playerData, equipped: { ...playerData.equipped, [itemType]: defaultId } })}
                  className={`p-4 rounded-xl border-2 flex items-center justify-between gap-2 cursor-pointer ${isDefaultEquipped ? 'border-cyan-400 bg-cyan-950/30' : 'border-gray-800 bg-gray-900'}`}
                >
                  <span className="font-bold">{defaultLabel}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {itemType === 'vfx' && (
                      <button
                        type="button"
                        onClick={(e) => handleTestVfx(null, e)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-900/80 hover:bg-cyan-700 border border-cyan-400/70 text-cyan-100 text-[11px] font-black active:scale-95 transition-transform"
                      >
                        ⚔️ 試斬預覽
                      </button>
                    )}
                    {isDefaultEquipped && <CheckCircle2 className="text-cyan-400" />}
                  </div>
                </div>

                {categoryItems.map((item, i) => {
                  const isOwned = ownedIdSet.has(item.id);
                  const isEquipped = playerData.equipped?.[itemType] === item.id;
                  const itemLevel = playerData.itemLevels?.[item.id] || 0;
                  const setLabel = SET_BONUSES[item.set]?.name?.replace(' (3/3)', '');
                  const isRareFoil = item.rarity === 'UR' || item.rarity === 'SSR' || itemLevel >= 5;

                  if (!isOwned) return (
                    <div key={item.id || i} className="p-4 rounded-xl border-2 border-gray-800 bg-gray-900/50 flex justify-between items-center opacity-60 select-none">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-gray-500">【???】{emptyTitle}</span>
                        {setLabel && <span className="text-[10px] text-cyan-700 font-bold">套裝線索：{setLabel}</span>}
                      </div>
                      <div className="flex items-center gap-1 text-xs font-bold bg-gray-800 px-2 py-1 rounded text-gray-400"><Lock size={12}/> {item.rarity}</div>
                    </div>
                  );

                  return (
                    <TiltCard
                      key={item.id || i}
                      enabled={item.rarity !== 'N' || itemLevel > 0}
                      onClick={() => saveGame({ ...playerData, equipped: { ...playerData.equipped, [itemType]: item.id } })}
                      className={`p-4 rounded-xl border-2 flex flex-col gap-2 cursor-pointer transition-colors ${isRareFoil ? 'holo-foil' : ''} ${
                        itemLevel >= 5
                          ? 'border-amber-300 bg-gradient-to-br from-rose-950/60 via-gray-900 to-cyan-950/60 shadow-[0_0_22px_rgba(251,191,36,0.4)]'
                          : isEquipped
                            ? 'border-cyan-400 bg-cyan-950/30 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                            : 'border-gray-700 bg-gray-800 hover:border-gray-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-black shrink-0 ${getRarityConfig(item.rarity).badge}`}>{item.rarity}</span>
                          <span className={`font-bold truncate ${getRarityConfig(item.rarity).color}`}>{item.item}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setForgeTargetItem(item); }}
                            className="px-2 py-1 rounded-lg bg-fuchsia-950/90 hover:bg-fuchsia-800 border border-fuchsia-400/70 text-fuchsia-200 text-[10px] font-black flex items-center gap-0.5 active:scale-95 transition-transform"
                          >
                            <Hammer size={11} /> 鍛造
                          </button>
                          {itemType === 'vfx' && (
                            <button
                              type="button"
                              onClick={(e) => handleTestVfx(item, e)}
                              className="px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500/90 to-rose-500/90 hover:brightness-110 text-black text-[10px] font-black active:scale-95 transition-transform shadow-sm"
                            >
                              ⚔️ 試斬
                            </button>
                          )}
                          {isEquipped && <CheckCircle2 className="text-cyan-400 shrink-0" size={18} />}
                        </div>
                      </div>
                      {itemLevel > 0 && (
                        <div className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
                          <span>{'★'.repeat(itemLevel)}{'☆'.repeat(5 - itemLevel)}</span>
                          <span className="text-[10px] text-amber-200/80">賞金 +{itemLevel * 5}%</span>
                        </div>
                      )}
                      {setLabel && (
                        <div className="text-[10px] text-cyan-300/90 font-bold">
                          🧩 套裝：{setLabel}
                        </div>
                      )}
                      {item.buff && (
                        <div className="text-xs text-yellow-300 bg-yellow-950/30 px-2 py-1 rounded w-fit border border-yellow-900/50">
                          🔥 {item.buff}
                        </div>
                      )}
                      {item.desc && (
                        <div className="text-[11px] text-gray-400 bg-gray-900/70 px-2.5 py-1.5 rounded-lg border border-gray-700/50 leading-relaxed">
                          「{item.desc}」
                        </div>
                      )}
                    </TiltCard>
                  );
                })}
              </div>
            );
          };

          return (
            <div className="flex-1 min-h-0 p-4 flex flex-col h-full bg-gray-950">
              <div className="flex items-center justify-between mb-2 shrink-0">
                <h2 className="text-blue-400 font-black text-2xl flex items-center gap-2"><Backpack /> 虛擬裝備圖鑑</h2>
                <span className="text-xs font-black text-cyan-300 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-700/60">
                  總收集 {ownedTotal}/{totalPoolCount} ({collectPct}%)
                </span>
              </div>

              <div className="mb-3 bg-gray-900 border border-gray-800 p-3 rounded-xl shrink-0">
                <div className="text-xs text-gray-400 font-bold mb-1 flex items-center gap-1">
                  <Layers size={14}/> 當前套裝共鳴狀態：
                </div>
                {activeSetBonus ? (
                  <div className="text-xs text-cyan-300 font-bold">
                    {activeSetBonus.name}：<span className="text-gray-300 font-normal">{activeSetBonus.desc}</span>
                  </div>
                ) : (
                  <div className="text-xs text-gray-500">
                    未啟動共鳴（同系列裝備滿 3 件時啟動專屬學習加成）
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col gap-6 pb-4">

                {/* 🎨 全域介面主題切換 */}
                <div className="bg-gray-900/80 border border-cyan-800/50 rounded-2xl p-3.5 space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-cyan-300 flex items-center gap-1.5">
                      <Palette size={14} /> 全域介面主題（霓虹 Skins）
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectUiTheme('auto')}
                      className={`text-[10px] px-2 py-0.5 rounded-full font-black border ${
                        (playerData.uiTheme || 'auto') === 'auto'
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-gray-950 border-gray-700 text-gray-400'
                      }`}
                    >
                      自動跟隨套裝
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {UI_THEMES.map((theme) => {
                      const unlocked = isThemeUnlocked(theme, playerData);
                      const isActive = playerData.uiTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleSelectUiTheme(theme.id)}
                          className={`p-2.5 rounded-xl border-2 text-left transition-all flex flex-col gap-1 ${
                            isActive
                              ? 'border-white bg-gray-800 shadow-[0_0_16px_rgba(255,255,255,0.25)]'
                              : unlocked
                                ? 'border-gray-700 bg-gray-950/90 hover:border-gray-500 active:scale-95'
                                : 'border-gray-800 bg-gray-950/50 opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <div className={`h-2 w-full rounded-full bg-gradient-to-r ${theme.previewGrad}`} />
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-black text-white truncate">{theme.name}</span>
                            {isActive ? (
                              <CheckCircle2 size={13} className="text-cyan-300 shrink-0" />
                            ) : !unlocked ? (
                              <Lock size={12} className="text-gray-500 shrink-0" />
                            ) : null}
                          </div>
                          <span className="text-[9px] text-gray-400 leading-tight break-words">
                            {unlocked ? `✅ ${theme.badge}` : `🔒 ${theme.unlockHint}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 圖鑑里程碑進度與領獎 */}
                <div className="bg-gray-900/80 border border-amber-800/40 rounded-2xl p-3.5 flex flex-col gap-3">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-amber-300 flex items-center gap-1"><Trophy size={14}/> 圖鑑里程碑獎勵</span>
                    <span className="text-gray-400">已解鎖 {ownedTotal} 件</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 via-amber-400 to-rose-500 transition-all duration-500" style={{ width: `${collectPct}%` }} />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {COLLECTION_MILESTONES.map((m) => {
                      const isClaimed = claimedList.includes(m.count);
                      const canClaim = ownedTotal >= m.count && !isClaimed;
                      return (
                        <button
                          key={m.count}
                          onClick={() => handleClaimMilestone(m)}
                          disabled={!canClaim && !isClaimed}
                          className={`min-w-[130px] p-2.5 rounded-xl border text-left flex flex-col gap-1 transition-all shrink-0 ${
                            isClaimed
                              ? 'bg-gray-950 border-gray-800 text-gray-500 opacity-60'
                              : canClaim
                                ? 'bg-amber-950/70 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)] animate-pulse active:scale-95'
                                : 'bg-gray-950/70 border-gray-800 text-gray-400'
                          }`}
                        >
                          <div className="text-[11px] font-black truncate">{m.title}</div>
                          <div className="text-[10px] text-yellow-400 font-bold">
                            +{m.rewardGold}G {m.rewardCores > 0 ? `/ +${m.rewardCores}核心` : ''}
                          </div>
                          <div className="text-[10px] font-black mt-0.5">
                            {isClaimed ? '✅ 已領取' : (canClaim ? '🎁 點擊領取' : `進度 ${Math.min(ownedTotal, m.count)}/${m.count}`)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 套裝收集總覽 & 一鍵著裝 */}
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-bold text-gray-400 flex items-center gap-1"><Sparkles size={14} className="text-cyan-400"/> 主題套裝共鳴一覽（集齊 3 件可一鍵著裝）</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(SET_BONUSES).map(([setKey, bonus]) => {
                      const setItems = VIRTUAL_GACHA_POOL.filter(i => i.set === setKey);
                      const ownedInSet = setItems.filter(i => ownedIdSet.has(i.id)).length;
                      const isComplete = ownedInSet >= 3;
                      const isActive = activeSetBonus?.key === setKey;
                      return (
                        <div key={setKey} className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1.5 ${isActive ? 'bg-cyan-950/50 border-cyan-400' : (isComplete ? 'bg-gray-900 border-emerald-600/60' : 'bg-gray-900/60 border-gray-800')}`}>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-black text-white truncate">{bonus.name.replace(' (3/3)', '')}</span>
                            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded shrink-0 ${isComplete ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-800 text-gray-400'}`}>
                              {ownedInSet}/3
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-400 leading-snug line-clamp-2">{bonus.desc}</div>
                          {isComplete && (
                            <button
                              onClick={() => handleEquipSet(setKey)}
                              className={`text-[10px] font-black py-1 rounded-lg transition-colors ${isActive ? 'bg-cyan-500 text-black' : 'bg-emerald-700 hover:bg-emerald-600 text-white'}`}
                            >
                              {isActive ? '⚡ 已啟動共鳴' : '⚡ 一鍵著裝'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 戰術晶片區塊 */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-end border-b border-gray-800 pb-2">
                    <h3 className="text-gray-400 font-bold flex items-center gap-1"><Zap size={16}/> 戰術輔助晶片</h3>
                    <span className="text-xs font-bold text-cyan-500 bg-cyan-950 px-2 py-1 rounded">
                      收集度: {VIRTUAL_GACHA_POOL.filter(i => i.type === 'chip' && ownedIdSet.has(i.id)).length}/{VIRTUAL_GACHA_POOL.filter(i => i.type === 'chip').length}
                    </span>
                  </div>
                  {renderCategoryCardList('chip', null, '【未裝備晶片】', '未解鎖晶片')}
                </div>

                {/* 特效區塊 */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-end border-b border-gray-800 pb-2">
                    <h3 className="text-gray-400 font-bold">⚔️ 攻擊特效</h3>
                    <span className="text-xs font-bold text-cyan-500 bg-cyan-950 px-2 py-1 rounded">
                      收集度: {VIRTUAL_GACHA_POOL.filter(i => i.type === 'vfx' && ownedIdSet.has(i.id)).length}/{VIRTUAL_GACHA_POOL.filter(i => i.type === 'vfx').length}
                    </span>
                  </div>
                  {renderCategoryCardList('vfx', 'default', '【預設】標準光斬', '未解鎖特效')}
                </div>

                {/* 外觀區塊 */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-end border-b border-gray-800 pb-2">
                    <h3 className="text-gray-400 font-bold">👾 怪物外觀</h3>
                    <span className="text-xs font-bold text-cyan-500 bg-cyan-950 px-2 py-1 rounded">
                      收集度: {VIRTUAL_GACHA_POOL.filter(i => i.type === 'skin' && ownedIdSet.has(i.id)).length}/{VIRTUAL_GACHA_POOL.filter(i => i.type === 'skin').length}
                    </span>
                  </div>
                  {renderCategoryCardList('skin', 'default', '【預設】病毒史萊姆', '未解鎖外觀')}
                </div>

              </div>
            </div>
          );
        })()}

        {/* --- 日語能力樹＆圖鑑 --- */}
        {screen === 'codex' && (
          <CodexScreen
            playerData={playerData}
            onBack={() => setScreen('menu')}
            hideBack={true}
            onShareCard={(prof) => {
              setShareCardPayload({
                mode: 'profile',
                playerName: playerData.nickname || (account?.key ? `駭客-${account.key.slice(-4)}` : '本機駭客'),
                rankInfo: prof,
                playerData,
                purificationRate,
                themeKey: resolvedShareThemeKey
              });
            }}
            onOpenLeaderboard={handleOpenLeaderboard}
          />
        )}

        {/* --- 戰鬥畫面 --- */}
        {screen === 'battle' && combatUI.data && (() => {
           const isNonPotion = combatUI.type !== 'potion';
           const currentLv = isNonPotion ? (masteryObj[combatUI.data.id] || 0) : 0;
           const currentFailCnt = isNonPotion ? (playerData.mistakeCounts?.[combatUI.data.id] || 0) : 0;
           const stage = isNonPotion ? getMasteryStage(currentLv, currentFailCnt) : null;
           const tier = isNonPotion ? getQuestionTier(combatUI.data.id) : null;
           const isNemesis = isNonPotion && currentFailCnt >= 2 && currentLv === 0;
           const readingAnalysis = combatUI.type === 'reading' ? analyzeReadingPassage(combatUI.data.text, masteryObj) : null;
           const isLongQuestion =
             combatUI.type === 'reading' ||
             (combatUI.type === 'type' && stripRuby(combatUI.data.prompt || '').length >= 22) ||
             (combatUI.type === 'mcq' && stripRuby(combatUI.data.question || '').length >= 28) ||
             (combatUI.type === 'sort' && stripRuby(combatUI.data.context || '').length >= 24);

           return (
           <div className="flex-1 min-h-0 flex flex-col p-3 sm:p-4 relative overflow-hidden">
             <div className="flex justify-between items-center text-xs text-gray-500 mb-2 bg-gray-900/90 backdrop-blur-sm px-3 py-2 rounded-full border border-gray-800 shadow-sm z-10 shrink-0 gap-2">
               <div className="flex items-center gap-2 min-w-0">
                 {waveState.mode === 'blitz' ? (
                   <span className="font-black font-cyber text-black bg-gradient-to-r from-amber-400 to-rose-400 px-3 py-1 rounded-full shrink-0 shadow-[0_0_12px_rgba(251,191,36,0.5)]">
                     ⚡ BLITZ
                   </span>
                 ) : (
                   <span className="font-bold font-cyber text-cyan-400 bg-cyan-950 px-3 py-1 rounded-full shrink-0">WAVE {waveState.currentWave} / 3</span>
                 )}
                 <span className="truncate">
                   {waveState.mode === 'blitz' ? `已斬 ${waveState.currentIndex} 題` : `進度 ${waveState.currentIndex + 1} / ${waveState.queue.length}`}
                 </span>
               </div>
               <div className="flex items-center gap-2 shrink-0">
                 {waveState.mode === 'blitz' && (
                   <span className={`flex items-center gap-1 font-black font-cyber px-3 py-1 rounded-full text-sm border ${
                     blitzTimeLeft <= 10
                       ? 'text-red-200 bg-red-900/95 border-red-400 animate-pulse shadow-[0_0_14px_rgba(244,63,94,0.75)]'
                       : 'text-amber-300 bg-amber-950/90 border-amber-400/70'
                   }`}>
                     <Clock size={14} className={isPaused || feedback.show ? '' : 'animate-spin'} /> {blitzTimeLeft}s
                   </span>
                 )}
                 {waveState.mode !== 'blitz' && waveState.currentWave === 3 && combatUI.type === 'reading' && (
                   relaxedMode ? (
                     <span className="flex items-center gap-1 text-cyan-300 font-bold bg-cyan-950/80 px-2.5 py-1 rounded-full text-[11px] border border-cyan-500/40">
                       ☕ 休閒
                     </span>
                   ) : (
                     <span className={`flex items-center gap-1 font-black font-cyber px-2.5 py-1 rounded-full text-xs border ${
                       combatUI.timeLeft <= 20
                         ? 'text-red-300 bg-red-950/90 border-red-500 animate-pulse'
                         : 'text-red-400 bg-red-950/80 border-red-500/50'
                     }`}>
                       <Clock size={14} className={isPaused || feedback.show || isAnswering ? '' : 'animate-spin'} /> {combatUI.timeLeft}s
                     </span>
                   )
                 )}
                 <button onClick={handlePause} disabled={feedback.show || isAnswering} className="bg-gray-800 hover:bg-gray-700 p-2 rounded-full text-gray-300 active:scale-90 transition-transform disabled:opacity-50"><Pause size={18} /></button>
               </div>
             </div>

             {isNonPotion && stage && (
               <div className="flex flex-wrap items-center justify-center gap-1.5 mb-1.5 z-10 shrink-0">
                 {isFeverActive && (
                   <span className="text-[10px] font-black font-cyber px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow-[0_0_12px_rgba(251,191,36,0.75)] animate-pulse">
                     🔥 FEVER 2X GOLD
                   </span>
                 )}
                 {limitBuffTurns > 0 && (
                   <span className="text-[10px] font-black font-cyber px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-amber-300 text-black shadow-[0_0_14px_rgba(34,211,238,0.8)] animate-pulse">
                     ⚡ 奧義無敵 3X（剩 {limitBuffTurns}）
                   </span>
                 )}
                 <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-gray-900 text-gray-300 border border-gray-700">
                   難度 Lv.{tier}
                 </span>
                 <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${stage.badgeClass}`}>
                   {stage.label}
                 </span>
                 {equippedChip && (
                   <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                     (equippedChip.id === 'chip_ur1' && waveState.shieldUsed) || (equippedChip.id === 'chip_r_anime' && waveState.comboShieldUsed)
                       ? 'bg-gray-900 text-gray-500 border-gray-800'
                       : 'bg-cyan-950/70 text-cyan-300 border-cyan-700/60'
                   }`}>
                     {equippedChip.id === 'chip_ur1'
                       ? (waveState.shieldUsed ? '🛡️ 免死已用' : '🛡️ 免死待命')
                       : equippedChip.id === 'chip_r_anime'
                         ? (waveState.comboShieldUsed ? '🔥 保連已用' : '🔥 保連待命')
                         : `${equippedChip.icon} ${equippedChip.item}`}
                   </span>
                 )}
                 {activeProtocols.length > 0 && (
                   <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-950/80 text-purple-200 border border-purple-500/60 flex items-center gap-1">
                     <Cpu size={10} /> 協議×{activeProtocols.length}
                   </span>
                 )}
                 {isNemesis && (
                   <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-200 border border-rose-500 animate-pulse flex items-center gap-1">
                     <Swords size={11} /> 宿敵警報（曾錯 {currentFailCnt} 次・擊破 +30G）
                   </span>
                 )}
                 {combatUI.isGolden && (
                   <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-950 text-yellow-300 border border-yellow-400 animate-pulse">
                     💎 黃金變異體・擊破 +80G
                   </span>
                 )}
               </div>
             )}

             {/* 神經超載必殺槽 LIMIT BREAK & 主動技能列 */}
             {!isPaused && !feedback.show && (
               <div className="flex flex-col gap-1.5 mb-1.5 z-10 shrink-0">
                 {limitGauge >= 100 ? (
                   <button
                     type="button"
                     onClick={handleTriggerLimitBreak}
                     disabled={isAnswering}
                     className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-rose-600 via-amber-400 to-cyan-400 text-black font-black font-cyber text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-[0_0_24px_rgba(251,191,36,0.85)] border-2 border-white animate-pulse active:scale-95 transition-transform disabled:opacity-50 holo-foil"
                   >
                     <Zap size={14} fill="currentColor" /> ⚡ 奧義滿載！點擊解放 LIMIT BREAK ⚡
                   </button>
                 ) : (
                   <div className="flex items-center gap-2 px-1">
                     <span className="text-[10px] font-black font-cyber text-amber-300/90 shrink-0 flex items-center gap-1">
                       <Zap size={11} /> LIMIT
                     </span>
                     <div className="flex-1 h-1.5 bg-gray-900 rounded-full overflow-hidden border border-amber-800/50">
                       <div
                         className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-300"
                         style={{ width: `${limitGauge}%` }}
                       />
                     </div>
                     <span className="text-[10px] font-mono text-amber-300/80 shrink-0 w-7 text-right">{limitGauge}%</span>
                   </div>
                 )}

                 {scanCharges > 0 && (
                   <div className="flex justify-center">
                     <button
                       type="button"
                       onClick={handleUseScanSkill}
                       disabled={isAnswering}
                       className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border border-cyan-300 text-white text-xs font-black flex items-center gap-1.5 shadow-[0_0_18px_rgba(34,211,238,0.55)] active:scale-95 transition-transform disabled:opacity-50"
                     >
                       <Eye size={13} /> 啟動量子掃描技能（剩餘 {scanCharges} 次）
                     </button>
                   </div>
                 )}
               </div>
             )}

             <div
               ref={battleScrollRef}
               onScroll={handleBattleScroll}
               onTouchStart={handleBattleTouchStart}
               onTouchMove={handleBattleTouchMove}
               onTouchEnd={handleBattleTouchEnd}
               onTouchCancel={handleBattleTouchEnd}
               className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y flex flex-col transition-opacity duration-200 ${isPaused || feedback.show ? 'opacity-20 pointer-events-none' : 'opacity-100'}`}
             >
               <div className={`relative w-full overflow-hidden shrink-0 flex flex-col items-center justify-center ${isLongQuestion ? 'py-0.5 mb-1.5' : 'my-auto min-h-[156px]'}`}>
                 <div className="absolute top-11 right-1 flex flex-col items-end z-20 pointer-events-none transition-all duration-300">
                   {combo > 1 && (
                     <div className={`font-black font-cyber italic origin-right transition-all duration-200 flex flex-col items-end ${getComboStyle()}`}>
                       <div><span className="text-3xl">{combo}</span> <span className="text-sm">COMBO</span></div>
                       {isFeverActive && <span className="text-[9px] tracking-widest bg-amber-400 text-black px-1.5 py-0.5 rounded font-black -mt-1">OVERDRIVE</span>}
                     </div>
                   )}
                 </div>

                 {(() => {
                   const isHitNow = Boolean(combatFx && combatFx !== 'heal');
                   const monsterHpPercent = combatUI.type === 'reading'
                     ? (() => {
                         const totalQ = combatUI.data.questions?.length || 1;
                         const remaining = Math.max(0, totalQ - combatUI.readingStep - (isHitNow ? 1 : 0));
                         return (remaining / totalQ) * 100;
                       })()
                     : (isHitNow || killedMonster ? 0 : 100);
                   const armorMax = combatUI.type === 'reading'
                     ? Math.max(1, (combatUI.data.questions?.length || 1) - 1)
                     : (waveState.currentWave === 3 && combatUI.type !== 'potion' ? 1 : 0);
                   const armorCurrent = combatUI.type === 'reading'
                     ? Math.max(0, armorMax - combatUI.readingStep)
                     : (armorMax > 0 ? (killedMonster ? 0 : 1) : 0);
                   const isBroken = armorMax > 0 && armorCurrent === 0;
                   return (
                     <CyberMonster
                       type={combatUI.type}
                       isBoss={waveState.currentWave === 3}
                       isNemesis={isNemesis}
                       isGolden={Boolean(combatUI.isGolden)}
                       isFever={isFeverActive}
                       equippedSkin={equippedSkin}
                       hpPercent={monsterHpPercent}
                       isHit={isHitNow}
                       isKilled={killedMonster && combatUI.type !== 'potion'}
                       isHealed={combatFx === 'heal'}
                       damageNumbers={damageNumbers}
                       vfxOverlay={renderVFX()}
                       compact={isLongQuestion}
                       armorMax={armorMax}
                       armorCurrent={armorCurrent}
                       isBroken={isBroken}
                     />
                   );
                 })()}

                 {equippedSkin?.battleQuip && !combatUI.isGolden && !isLongQuestion && (
                   <div className="mt-1 px-3 py-1 rounded-full bg-gray-900/90 border border-cyan-800/50 text-[11px] text-cyan-200/90 font-bold text-center max-w-[90%] z-10">
                     {equippedSkin.battleQuip}
                   </div>
                 )}
               </div>

               <div className={`grow shrink-0 w-full min-w-0 flex flex-col gap-3 pb-3 transition-opacity duration-150 ${isAnswering ? 'pointer-events-none opacity-70' : ''} ${isLongQuestion ? 'justify-start' : 'justify-end'}`}>
                 {combatUI.type === 'vocab' && (
                   <div className="w-full min-w-0 animate-in slide-in-from-bottom-4">
                     <div className="text-center text-xs font-bold text-cyan-400 tracking-wider mb-1">
                       {combatUI.data.vocabMode === 'meaning' ? '📖 請選擇正確中文意思' : '🔤 請選擇正確讀音'}
                     </div>
                     <div className="flex items-center justify-center gap-3 mb-2 pt-2 px-2">
                       {(() => {
                         const chLen = stripRuby(combatUI.data.ch).length;
                         const vocabSizeClass = chLen >= 6
                           ? 'text-2xl sm:text-3xl tracking-wider'
                           : (chLen >= 4 ? 'text-3xl sm:text-4xl tracking-wider' : 'text-5xl tracking-widest');
                         return (
                           <div className={`text-center font-black drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] leading-loose break-words max-w-full ${vocabSizeClass}`}>
                             <RubyText text={combatUI.data.ch} showRuby={false} />
                           </div>
                         );
                       })()}
                       {tts.isSupported() && (
                         <button type="button" onClick={() => tts.speak(combatUI.data.ch)} title="朗讀單字" className="p-2.5 rounded-full bg-gray-800 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 active:scale-90 transition-transform shrink-0">
                           <Volume2 size={20} />
                         </button>
                       )}
                     </div>
                     <div className="min-h-[28px] flex justify-center mb-4 px-2">
                       {currentLv === 0 && (
                         vocabHintEnabled ? (
                           <button
                             type="button"
                             onClick={toggleVocabHint}
                             className="text-[11px] font-bold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-700/60 px-3 py-1 rounded-full flex items-center gap-1.5 active:scale-95 transition-all max-w-full"
                           >
                             {combatUI.data.vocabMode === 'reading' && combatUI.data.answers?.[0] ? (
                               <span className="truncate min-w-0">💡 輔助提示：讀音共 {combatUI.data.answers[0].length} 個假名</span>
                             ) : (
                               <span className="truncate min-w-0">
                                 💡 語境線索：{combatUI.data.example ? <RubyText text={combatUI.data.example} showRuby={true} /> : '請依假名辨識詞意'}
                               </span>
                             )}
                             <span className="text-[10px] text-emerald-400/80 underline shrink-0">隱藏</span>
                           </button>
                         ) : (
                           <button
                             type="button"
                             onClick={toggleVocabHint}
                             className="text-[11px] font-bold text-gray-300 bg-gray-900/80 hover:bg-gray-800 border border-gray-700 px-3 py-1 rounded-full flex items-center gap-1.5 active:scale-95 transition-all"
                           >
                             <Eye size={12} className="text-emerald-400" /> 💡 初見輔助提示：關閉（點擊開啟）
                           </button>
                         )
                       )}
                       {currentLv >= 2 && (
                         <span className="text-[11px] font-bold text-amber-300/90 bg-amber-950/40 border border-amber-700/40 px-3 py-0.5 rounded-full">
                           🔥 進階熟練態：無假名提示・直覺速答觸發閃電爆擊
                         </span>
                       )}
                     </div>
                     <div className={`grid gap-3 ${combatUI.data.vocabMode === 'meaning' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                       {(combatUI.data.options || []).map((opt, i) => {
                         const isElim = eliminatedOptions.includes(i);
                         return (
                           <button
                             key={i}
                             disabled={isElim}
                             onClick={(e) => handleVocabClick(opt, e)}
                             className={`min-w-0 break-words touch-pan-y select-none border-2 p-4 sm:p-5 rounded-xl transition-all font-bold ${
                               isElim
                                 ? 'bg-gray-950/60 border-gray-800 text-gray-600 line-through opacity-35 cursor-not-allowed'
                                 : 'bg-gray-800 border-cyan-900 hover:border-cyan-500 active:bg-cyan-900 active:scale-95'
                             } ${combatUI.data.vocabMode === 'meaning' ? 'text-base sm:text-lg text-left' : 'text-xl text-center'}`}
                           >
                             <RubyText text={opt} showRuby={currentLv === 0 && vocabHintEnabled} />
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 )}
                 {combatUI.type === 'listening' && (
                   <div className="w-full min-w-0 flex flex-col gap-3 animate-in slide-in-from-bottom-4">
                     <div className="w-full min-w-0 bg-gradient-to-br from-emerald-950/65 via-gray-900 to-cyan-950/75 border-2 border-emerald-500/70 rounded-2xl p-3.5 sm:p-4 flex flex-col items-center gap-2.5 shadow-[0_0_25px_rgba(16,185,129,0.28)]">
                       <div className="flex items-center gap-1.5 text-[11px] font-black font-cyber tracking-widest text-emerald-300">
                         <Radio size={14} className="animate-pulse" />
                         SONAR INTERCEPT // 聲波攔截解碼
                       </div>
                       <div className="w-full bg-gray-950/80 border border-emerald-700/40 rounded-xl px-3 py-2">
                         <AudioVisualizer variant="bars" barCount={16} active={true} color="#34d399" accentColor="#22d3ee" className="w-full h-11 pointer-events-none" />
                       </div>
                       <div className="text-xs font-bold text-cyan-200 text-center">
                         {combatUI.data.listeningMode === 'meaning' ? '🎧 聆聽日語訊號，選出正確中文意思' : '🎧 聆聽日語訊號，選出正確漢字／寫法'}
                       </div>
                       {combatUI.data.showListeningKana && (
                         <div className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/60 text-amber-200 text-sm font-black">
                           假名輔助：{combatUI.data.answers?.[0] || stripRuby(combatUI.data.ch)}
                         </div>
                       )}
                       <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                         <button
                           type="button"
                           onClick={() => { sfx.playSonarPing(); tts.speak(combatUI.data.ch, 1.0); }}
                           className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5 active:scale-95 transition-transform shadow-md"
                         >
                           <Volume2 size={14} /> 重播日語訊號 (1.0x)
                         </button>
                         <button
                           type="button"
                           onClick={() => tts.speak(combatUI.data.ch, 0.7)}
                           className="px-3 py-2 rounded-xl bg-cyan-900/90 hover:bg-cyan-800 border border-cyan-500/60 text-cyan-200 text-xs font-black active:scale-95 transition-transform"
                         >
                           🐢 慢速解碼 (0.7x)
                         </button>
                         <button
                           type="button"
                           onClick={() => setCombatUI(prev => ({
                             ...prev,
                             data: { ...prev.data, showListeningKana: !prev.data?.showListeningKana }
                           }))}
                           className="px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
                         >
                           <Eye size={13} /> {combatUI.data.showListeningKana ? '隱藏假名' : '顯示假名輔助'}
                         </button>
                       </div>
                     </div>
                     <div className={`grid gap-2.5 ${combatUI.data.listeningMode === 'meaning' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                       {(combatUI.data.options || []).map((opt, i) => {
                         const isElim = eliminatedOptions.includes(i);
                         return (
                           <button
                             key={i}
                             disabled={isElim}
                             onClick={(e) => handleListeningClick(opt, e)}
                             className={`min-w-0 break-words touch-pan-y select-none border-2 p-4 rounded-xl transition-all font-bold ${
                               isElim
                                 ? 'bg-gray-950/60 border-gray-800 text-gray-600 line-through opacity-35 cursor-not-allowed'
                                 : 'bg-gray-800 border-emerald-900/70 hover:border-emerald-400 active:bg-emerald-900 active:scale-95'
                             } ${combatUI.data.listeningMode === 'meaning' ? 'text-base text-left' : 'text-lg sm:text-xl text-center'}`}
                           >
                             <RubyText text={opt} showRuby={false} />
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 )}
                 {combatUI.type === 'sort' && (
                   <div className="w-full min-w-0 flex flex-col gap-3.5 animate-in slide-in-from-bottom-4">
                     <div className="w-full min-w-0 flex flex-col items-center justify-center gap-1.5 bg-gray-900/50 p-3 rounded-lg border border-gray-800">
                       <div className="w-full min-w-0 flex items-center justify-center gap-2">
                         <div className="min-w-0 break-words text-center text-gray-200 text-lg sm:text-xl font-bold leading-loose"><RubyText text={combatUI.data.context} showRuby={currentLv === 0} /></div>
                         {tts.isSupported() && (
                           <button type="button" onClick={() => tts.speak(combatUI.data.context)} title="朗讀題幹" className="p-2 rounded-full bg-gray-800 hover:bg-cyan-900 border border-cyan-700/50 text-cyan-300 active:scale-90 transition-transform shrink-0">
                             <Volume2 size={16} />
                           </button>
                         )}
                       </div>
                       {combatUI.data.translation && (
                         currentLv < 2 || showTranslationHint ? (
                           <div className="w-full break-words text-xs sm:text-sm text-cyan-300/90 font-bold text-center">
                             🎯 句意：{combatUI.data.translation}
                           </div>
                         ) : (
                           <button
                             type="button"
                             onClick={() => setShowTranslationHint(true)}
                             className="text-[11px] text-amber-300 bg-amber-950/50 hover:bg-amber-900/50 border border-amber-700/60 px-3 py-1 rounded-full font-bold flex items-center gap-1 active:scale-95 transition-transform"
                           >
                             <Eye size={12} /> 🔥 Lv.{currentLv} 進階無翻譯挑戰（點擊偷看中譯）
                           </button>
                         )
                       )}
                     </div>
                     <div className="flex justify-center gap-1.5 sm:gap-2">
                       {combatUI.slots.map((slot, i) => (<button key={`s${i}`} onClick={() => handleSortClick(slot, false, i)} className={`flex-1 min-w-0 min-h-[4rem] px-1.5 py-1 rounded-lg border-2 flex items-center justify-center text-xs sm:text-sm text-center break-all touch-pan-y select-none transition-all leading-snug ${slot ? 'bg-cyan-900 border-cyan-400 text-white font-bold scale-[1.02]' : 'border-dashed border-gray-600 bg-gray-900'}`}><RubyText text={slot} showRuby={currentLv === 0}/></button>))}
                     </div>
                     <div className="grid grid-cols-2 gap-3 mt-1">
                       {(combatUI.data.available || []).map((part, i) => (<button key={`a${i}`} onClick={() => handleSortClick(part, true, i)} disabled={!part} className={`min-w-0 p-3.5 sm:p-4 rounded-xl border-2 text-sm font-bold touch-pan-y select-none transition-transform leading-snug break-all ${part ? 'bg-gray-800 border-gray-600 hover:bg-gray-700 active:scale-90' : 'bg-transparent border-transparent text-transparent scale-90'}`}><RubyText text={part || '已填入'} showRuby={currentLv === 0} /></button>))}
                     </div>
                   </div>
                 )}
                 {combatUI.type === 'type' && (
                   <form onSubmit={handleTypeSubmit} className="w-full min-w-0 flex flex-col gap-2.5 sm:gap-3.5 animate-in slide-in-from-bottom-4">
                     <div className="w-full min-w-0 bg-gray-900 p-3 sm:p-4 rounded-lg border border-gray-700 flex flex-col gap-2 items-center">
                       <div className="max-w-full text-center text-[11px] font-black tracking-wide text-amber-300 bg-amber-950/60 border border-amber-600/50 px-3 py-1 rounded-full">
                         ⚡ 語法活用填空：請只輸入【】內的正確日語
                       </div>
                       <div className="w-full text-center text-base sm:text-xl font-bold leading-loose break-words"><RubyText text={combatUI.data.prompt} showRuby={currentLv === 0} /></div>
                       {combatUI.data.hint && (
                         <div className="w-full break-words text-center text-xs text-amber-200 font-bold bg-amber-950/40 border border-amber-700/50 rounded-lg px-3 py-1.5">
                           📌 考點提示：{combatUI.data.hint}
                         </div>
                       )}
                       {scanHintRevealed && combatUI.data.correct && (() => {
                         const plainAns = stripRuby(combatUI.data.correct);
                         const revealLen = Math.max(1, Math.ceil(plainAns.length / 2));
                         return (
                           <div className="w-full break-words text-center text-xs text-cyan-200 font-black bg-cyan-950/70 border border-cyan-400/70 rounded-lg px-3 py-1.5">
                             👁️ 量子掃描解碼：{plainAns.slice(0, revealLen)}{'●'.repeat(Math.max(1, plainAns.length - revealLen))}（共 {plainAns.length} 字）
                           </div>
                         );
                       })()}
                       {combatUI.data.exampleZh && (
                         currentLv < 2 || showTranslationHint ? (
                           <div className="w-full break-words text-center text-xs sm:text-sm text-cyan-300/90 font-bold border-t border-gray-800 pt-2">
                             🎯 目標句意：{combatUI.data.exampleZh}
                           </div>
                         ) : (
                           <button
                             type="button"
                             onClick={() => setShowTranslationHint(true)}
                             className="text-[11px] text-amber-300 bg-amber-950/50 hover:bg-amber-900/50 border border-amber-700/60 px-3 py-1 rounded-full font-bold flex items-center gap-1 active:scale-95 transition-transform"
                           >
                             <Eye size={12} /> 🔥 Lv.{currentLv} 進階無翻譯挑戰（點擊偷看中譯）
                           </button>
                         )
                       )}
                     </div>
                     {combatUI.data.base && (
                       <div className="w-full break-words text-center text-xs text-cyan-400 font-bold">
                         💡 支援漢字或平假名輸入（轉換基準：<RubyText text={combatUI.data.base} showRuby={currentLv === 0} />）
                       </div>
                     )}
                     <input type="text" size={1} value={combatUI.inputValue} onChange={e => setCombatUI(prev => ({ ...prev, inputValue: e.target.value }))} placeholder="輸入【】內的正確變化（漢字 / ひらがな）..." className="bg-gray-800 border-2 border-cyan-700 rounded-xl p-3.5 sm:p-5 text-center text-xl sm:text-2xl focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.3)] w-full min-w-0 max-w-full box-border transition-all" autoFocus />
                     <button type="submit" onClick={(e) => { if (isBattleScrollGuarded()) e.preventDefault(); }} className="w-full touch-pan-y select-none bg-cyan-700 text-white p-3.5 sm:p-5 rounded-xl font-black text-lg sm:text-xl flex items-center justify-center gap-2 active:bg-cyan-600 active:scale-95 transition-transform shadow-lg"><FastForward /> 詠唱發射</button>
                   </form>
                 )}
                 {combatUI.type === 'mcq' && (
                   <div className="flex-1 flex flex-col justify-between gap-3 w-full min-w-0 animate-in zoom-in-95">
                     <div className="w-full min-w-0 text-center text-base sm:text-lg font-bold mt-2 px-3.5 py-3.5 bg-gray-900/50 rounded-lg leading-loose whitespace-pre-wrap break-words"><RubyText text={combatUI.data.question} showRuby={currentLv === 0} /></div>
                     <div className="grid grid-cols-1 gap-2.5">
                       {combatUI.data.options.map((opt, idx) => {
                         const isElim = eliminatedOptions.includes(idx);
                         return (
                           <button
                             key={idx}
                             disabled={isElim}
                             onClick={(e) => handleMcqClick(idx, e)}
                             className={`w-full min-w-0 break-words touch-pan-y select-none border-2 p-3.5 sm:p-4 rounded-xl text-left transition-all font-bold leading-loose ${
                               isElim
                                 ? 'bg-gray-950/60 border-gray-800 text-gray-600 line-through opacity-35 cursor-not-allowed'
                                 : 'bg-gray-800 border-cyan-900/50 hover:border-cyan-500 active:bg-cyan-900 active:scale-95'
                             }`}
                           >
                             <RubyText text={opt} showRuby={currentLv === 0} />
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 )}
                 {combatUI.type === 'potion' && (
                   <div className="flex-1 flex flex-col justify-between gap-4 w-full min-w-0 animate-in zoom-in-95">
                     <div className="w-full min-w-0 mt-4 px-4 bg-gray-900/50 p-4 rounded-lg border border-gray-800 flex flex-col gap-2 break-words">
                       <div className="text-center text-xl font-bold leading-loose"><RubyText text={combatUI.data.context} showRuby={false} /></div>
                       {combatUI.data.translation && (
                         <div className="text-center text-xs sm:text-sm text-cyan-300/90 font-bold border-t border-gray-800 pt-2">
                           🎯 句意：{combatUI.data.translation}
                         </div>
                       )}
                     </div>
                     <div className="flex gap-4 mt-4">
                       <button disabled={eliminatedOptions.includes(0)} onClick={(e) => handlePotionClick(0, e)} className={`flex-1 min-w-0 touch-pan-y select-none border-2 p-6 sm:p-8 rounded-2xl flex flex-col items-center justify-center gap-2 transition-transform ${eliminatedOptions.includes(0) ? 'bg-gray-950 border-gray-800 text-gray-600 line-through opacity-35' : 'bg-red-900/40 border-red-500/50 active:bg-red-800/60 active:scale-90'}`}><span className="text-xl sm:text-2xl font-bold text-center break-all"><RubyText text={combatUI.data.options[0]} showRuby={false} /></span></button>
                       <button disabled={eliminatedOptions.includes(1)} onClick={(e) => handlePotionClick(1, e)} className={`flex-1 min-w-0 touch-pan-y select-none border-2 p-6 sm:p-8 rounded-2xl flex flex-col items-center justify-center gap-2 transition-transform ${eliminatedOptions.includes(1) ? 'bg-gray-950 border-gray-800 text-gray-600 line-through opacity-35' : 'bg-blue-900/40 border-blue-500/50 active:bg-blue-800/60 active:scale-90'}`}><span className="text-xl sm:text-2xl font-bold text-center break-all"><RubyText text={combatUI.data.options[1]} showRuby={false} /></span></button>
                     </div>
                   </div>
                 )}
                 {combatUI.type === 'reading' && readingAnalysis && (
                   <div className="w-full min-w-0 flex flex-col gap-2.5 animate-in fade-in">
                     {/* 已知單字解碼條 */}
                     <div className="bg-cyan-950/40 border border-cyan-800/60 p-2.5 rounded-xl flex flex-col gap-1.5">
                       <div className="flex justify-between items-center text-[11px] font-bold">
                         <span className="text-cyan-300 flex items-center gap-1">
                           <Brain size={13} /> 已知單字解碼：已辨識 {readingAnalysis.knownCount} / {readingAnalysis.matchedWords.length} 個詞彙
                         </span>
                         <span className="text-emerald-300 font-black">{readingAnalysis.decodeRate}%</span>
                       </div>
                       <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                         <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500" style={{ width: `${readingAnalysis.decodeRate}%` }} />
                       </div>
                       {readingAnalysis.knownCount > 0 && (
                         <div className="text-[10px] text-gray-400">
                           💡 點擊文中高亮詞彙可即時偷看過去學過的假名與中文解釋
                         </div>
                       )}
                     </div>

                     <div className="w-full min-w-0 break-words bg-gray-900 border border-red-900/50 p-3.5 sm:p-4 rounded-xl text-[15px] sm:text-base text-gray-200 leading-[2.15] shadow-inner">
                       {tts.isSupported() && (
                         <button type="button" onClick={() => tts.speak(combatUI.data.text)} title="朗讀文章" className="float-right ml-2 mb-1 p-2 rounded-lg bg-gray-800 hover:bg-cyan-900 border border-cyan-700/50 text-cyan-300 flex items-center gap-1 text-xs font-bold active:scale-95 transition-transform">
                           <Volume2 size={14} /> 朗讀
                         </button>
                       )}
                       {readingAnalysis.segments.map((seg, idx) => (
                         seg.match ? (
                           <button
                             key={idx}
                             type="button"
                             onClick={() => setPeekVocabWord(seg.match)}
                             className={`inline font-bold px-1 mx-0.5 rounded border-b-2 transition-colors ${
                               seg.match.mastery >= 3
                                 ? 'text-amber-300 bg-amber-950/50 border-amber-400/80 hover:bg-amber-900/60'
                                 : 'text-cyan-300 bg-cyan-950/50 border-cyan-400/80 hover:bg-cyan-900/60'
                             }`}
                           >
                             {seg.text}
                           </button>
                         ) : (
                           <span key={idx}>{seg.text}</span>
                         )
                       ))}
                     </div>

                     {peekVocabWord && (
                       <div className="bg-gray-950 border border-cyan-500/70 p-3 rounded-xl flex items-center justify-between gap-2 animate-in fade-in duration-150">
                         <div className="flex flex-col min-w-0">
                           <div className="text-sm font-black text-cyan-200 flex items-center gap-1.5 flex-wrap">
                             <RubyText text={peekVocabWord.ch} showRuby={true} />
                             <span className={`text-[10px] px-1.5 py-0.5 rounded ${peekVocabWord.mastery >= 3 ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                               Lv.{Math.min(3, peekVocabWord.mastery)}
                             </span>
                           </div>
                           <div className="text-xs text-gray-300 mt-0.5">{peekVocabWord.usage}</div>
                         </div>
                         <div className="flex items-center gap-1.5 shrink-0">
                           {tts.isSupported() && (
                             <button type="button" onClick={() => tts.speak(peekVocabWord.ch)} className="p-1.5 rounded-lg bg-gray-800 hover:bg-cyan-900 text-cyan-300">
                               <Volume2 size={14} />
                             </button>
                           )}
                           <button type="button" onClick={() => setPeekVocabWord(null)} className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400">
                             <X size={14} />
                           </button>
                         </div>
                       </div>
                     )}

                     <div className="w-full min-w-0 bg-gray-800 p-3.5 sm:p-4 rounded-xl shadow-lg border border-gray-700">
                       <p className="font-bold text-cyan-200 text-base sm:text-lg mb-3 leading-loose break-words"><RubyText text={combatUI.data.questions[combatUI.readingStep].q} showRuby={false} /></p>
                       <div className="flex flex-col gap-2.5">
                         {combatUI.data.questions[combatUI.readingStep].options.map((opt, i) => {
                           const isElim = eliminatedOptions.includes(i);
                           return (
                             <button
                               key={i}
                               disabled={isElim}
                               onClick={(e) => handleReadingClick(i, e)}
                               className={`w-full min-w-0 break-words touch-pan-y select-none p-3.5 sm:p-4 rounded-xl border-2 text-left transition-transform font-bold leading-loose ${
                                 isElim
                                   ? 'border-gray-800 bg-gray-950/60 text-gray-600 line-through opacity-35 cursor-not-allowed'
                                   : 'border-gray-600 bg-gray-900 hover:bg-gray-800 active:scale-95'
                               }`}
                             >
                               <RubyText text={opt} showRuby={false} />
                             </button>
                           );
                         })}
                       </div>
                     </div>
                   </div>
                 )}
               </div>
             </div>

             {/* 連斬不斷流：底部非阻塞式「上一題速記／查詳解」條 */}
             {flowMode && lastAnswerInfo && !feedback.show && !isPaused && (
               <div className="mt-1.5 shrink-0 z-10 bg-emerald-950/75 border border-emerald-700/60 rounded-xl px-3 py-2 flex items-center justify-between gap-2 backdrop-blur-sm">
                 <div className="flex items-center gap-2 min-w-0 text-xs">
                   <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                   <span className="text-emerald-200 font-bold truncate">
                     上一題：<RubyText text={lastAnswerInfo.a} showRuby={false} />
                   </span>
                 </div>
                 <div className="flex items-center gap-1.5 shrink-0">
                   {tts.isSupported() && lastAnswerInfo.a && (
                     <button
                       type="button"
                       onClick={() => tts.speakAnswer(lastAnswerInfo.a)}
                       className="p-1.5 rounded-lg bg-gray-900/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/60 active:scale-90 transition-transform"
                       title="朗讀上一題正解"
                     >
                       <Volume2 size={13} />
                     </button>
                   )}
                   <button
                     type="button"
                     onClick={() => {
                       setCombatUI(prev => ({
                         ...prev,
                         elapsedMs: (prev.elapsedMs || 0) + (prev.startTime ? Math.max(0, Date.now() - prev.startTime) : 0),
                         startTime: 0
                       }));
                       setFeedback({
                         show: true,
                         isWrong: false,
                         isReviewOnly: true,
                         damageTaken: 0,
                         text: lastAnswerInfo.exp || '',
                         correct: lastAnswerInfo.a || '',
                         example: lastAnswerInfo.example || '',
                         exampleZh: lastAnswerInfo.exampleZh || ''
                       });
                     }}
                     className="px-2.5 py-1 rounded-lg bg-emerald-800/70 hover:bg-emerald-700 text-emerald-100 text-[11px] font-black active:scale-95 transition-transform"
                   >
                     看詳解
                   </button>
                 </div>
               </div>
             )}

             {/* 回饋彈窗 */}
             {feedback.show && (
              <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                <div className={`bg-gray-900 border-2 ${feedback.isWrong ? 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.3)]' : 'border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.3)]'} rounded-3xl w-full max-w-sm flex flex-col overflow-hidden max-h-full`}>
                  <div className={`${feedback.isWrong ? 'bg-red-950 border-red-900' : 'bg-green-950 border-green-900'} p-6 border-b text-center shrink-0 flex flex-col items-center`}>
                    {feedback.isWrong ? (
                      <AlertTriangle className="text-red-500 mb-2 animate-pulse" size={40} />
                    ) : (
                      <CheckCircle2 className="text-green-500 mb-2 animate-pulse" size={40} />
                    )}
                    <h3 className={`font-black ${feedback.isWrong ? 'text-red-400' : 'text-green-400'} text-xl`}>
                      {feedback.isWrong ? `防線突破！護盾 -${feedback.damageTaken}` : (feedback.isReviewOnly ? '上一題快速複習' : '解析成功！')}
                    </h3>
                  </div>
                  <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y space-y-4 whitespace-pre-wrap">
                    {feedback.correct && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-400 font-bold">🎯 {feedback.isWrong ? '正確防禦指令' : '防禦指令'}</span>
                          {tts.isSupported() && feedback.correct !== '時間耗盡' && (
                            <button type="button" onClick={() => tts.speakAnswer(feedback.correct)} className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-cyan-900 border border-cyan-700/50 text-cyan-300 flex items-center gap-1 text-xs font-bold active:scale-95 transition-transform">
                              <Volume2 size={14} /> 發音
                            </button>
                          )}
                        </div>
                        <div className="text-2xl font-black text-green-400 bg-green-950/30 p-4 rounded-xl border border-green-900/50 leading-loose"><RubyText text={feedback.correct} showRuby={true} /></div>
                      </div>
                    )}
                    {feedback.text && (<div><span className="text-sm text-gray-400 font-bold block mb-2">📝 漏洞解析</span><div className="text-lg text-gray-200 bg-gray-800 p-4 rounded-xl leading-[1.8]"><RubyText text={feedback.text} showRuby={true} /></div></div>)}
                    {feedback.example && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-400 font-bold">{combatUI.type === 'reading' ? '📖 原文閱讀與翻譯' : '🗣️ 應用範例'}</span>
                          {tts.isSupported() && feedback.example !== '【文章翻譯】' && (
                            <button type="button" onClick={() => tts.speak(feedback.example)} className="px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-cyan-900 border border-yellow-700/50 text-yellow-300 flex items-center gap-1 text-xs font-bold active:scale-95 transition-transform">
                              <Volume2 size={14} /> {combatUI.type === 'reading' ? '朗讀全文' : '朗讀例句'}
                            </button>
                          )}
                        </div>
                        <div className="text-lg text-yellow-300 bg-yellow-950/30 p-4 rounded-xl border border-yellow-900/50 leading-loose">
                          <RubyText text={feedback.example} showRuby={true} />
                          {feedback.exampleZh && <div className="text-sm text-gray-400 mt-2 font-normal border-t border-yellow-900/30 pt-2">{feedback.exampleZh}</div>}
                        </div>
                      </div>
                    )}
                  </div>
                  <button onClick={handleAcknowledgeFeedback} className="bg-cyan-800 hover:bg-cyan-700 text-white p-6 font-black active:bg-cyan-600 text-xl shrink-0 rounded-b-2xl border-t border-cyan-700 transition-colors">
                    {feedback.isReviewOnly ? '返回戰鬥' : '確認並前進'}
                  </button>
                </div>
              </div>
            )}

            {isPaused && (
              <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
                <div className="bg-gray-900 border-2 border-cyan-700 rounded-3xl w-full max-w-sm flex flex-col overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.3)]">
                  <div className="bg-cyan-950 p-6 border-b border-cyan-900 text-center flex flex-col items-center gap-3">
                    <Pause className="text-cyan-400 animate-pulse" size={40} />
                    <h3 className="font-black text-cyan-200 text-2xl tracking-widest">系統暫停中</h3>
                  </div>
                  <div className="p-6 flex flex-col gap-4">
                    <button onClick={handleResume} className="bg-cyan-700 hover:bg-cyan-600 text-white p-5 rounded-xl font-bold flex justify-center gap-2 active:scale-95 transition-transform text-lg"><PlayCircle size={24} /> 繼續戰鬥</button>
                    <button onClick={handleRestartBattle} className="bg-gray-800 border border-gray-600 text-gray-200 p-5 rounded-xl font-bold flex justify-center gap-2 active:scale-95 transition-transform text-lg"><RotateCcw size={24} /> 重新挑戰 (護盾重滿)</button>
                    <div className="w-full h-px bg-gray-800 my-2"></div>
                    <button onClick={handleSurrender} className="bg-red-950 border border-red-800 text-red-400 p-5 rounded-xl font-bold flex justify-center gap-2 active:scale-95 transition-transform text-lg"><XOctagon size={24} /> 放棄並撤退 (無懲罰)</button>
                  </div>
                </div>
              </div>
            )}
           </div>
           );
        })()}

        {/* --- 商城 --- */}
        {screen === 'shop' && (
          <div className="flex-1 min-h-0 flex flex-col h-full bg-gray-950 relative overflow-hidden">
            <div className="p-4 bg-gray-900 border-b border-gray-800 shrink-0 relative">
              <h2 onClick={handleSecretClick} className="text-yellow-400 font-black text-2xl flex items-center gap-2 cursor-pointer select-none"><ShoppingCart /> 獎勵商城</h2>
              <div className="absolute right-4 top-4 flex items-center gap-3">
                <span className="text-rose-400 text-xs font-bold bg-rose-950/60 px-2.5 py-1.5 rounded-lg border border-rose-800">{playerData.dataCores || 0} 核心</span>
                <span className="text-2xl text-yellow-400 font-bold bg-yellow-900/30 px-3 py-1 rounded-lg">{playerData.gold || 0} <span className="text-sm">G</span></span>
              </div>
            </div>

            <div className="flex border-b border-gray-800 shrink-0">
              <button onClick={() => setShopTab('gacha')} className={`flex-1 p-4 text-base font-bold flex justify-center gap-2 transition-colors ${shopTab === 'gacha' ? 'bg-gray-800 text-yellow-400 border-b-2 border-yellow-400' : 'text-gray-500'}`}><Gift size={20}/> 抽獎</button>
              <button onClick={() => setShopTab('settings')} className={`flex-1 p-4 text-base font-bold flex justify-center gap-2 transition-colors ${shopTab === 'settings' ? 'bg-gray-800 text-cyan-400 border-b-2 border-cyan-400' : 'text-gray-500'}`}><Settings size={20}/> 設定</button>
              <button onClick={() => setShopTab('history')} className={`flex-1 p-4 text-base font-bold flex justify-center gap-2 transition-colors ${shopTab === 'history' ? 'bg-gray-800 text-orange-400 border-b-2 border-orange-400' : 'text-gray-500'}`}><History size={20}/> 紀錄</button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 flex flex-col relative">
              {shopTab === 'gacha' && (
                <div className="flex flex-col gap-6 pb-6 shrink-0">

                  {/* 輪替卡池橫幅選擇 */}
                  <div className="flex gap-2 overflow-x-auto pb-1 shrink-0">
                    {BANNER_THEMES.map((theme, idx) => (
                      <button
                        key={theme.id}
                        onClick={() => setActiveBannerIdx(idx)}
                        className={`text-xs px-3 py-2 rounded-xl font-bold whitespace-nowrap transition-colors border ${activeBannerIdx === idx ? 'bg-blue-600/40 border-blue-400 text-white' : 'bg-gray-900 border-gray-800 text-gray-400'}`}
                      >
                        {theme.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  {/* 虛擬卡池 */}
                  <div className="bg-gray-900/70 p-4 rounded-3xl border border-blue-900/50 shadow-inner flex flex-col gap-3">
                    <ShopBannerHero
                      theme={BANNER_THEMES[activeBannerIdx]}
                      ownedIds={new Set((playerData.inventory || []).map(i => i?.id).filter(Boolean))}
                    />

                    <div className="flex justify-between items-center gap-2">
                      <button onClick={() => setShowGachaDetails('virtual')} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-bold">
                        <Search size={13}/> 查看機率與內容物
                      </button>
                      <button onClick={() => setShowCoreShop(true)} className="text-xs bg-rose-950 text-rose-300 border border-rose-700 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 hover:bg-rose-900 shrink-0">
                        <Hexagon size={12} /> 天井兌換所
                      </button>
                    </div>

                    {/* 保底進度條 */}
                    <div className="bg-gray-800/80 p-3 rounded-xl border border-gray-700 flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-gray-400">SSR / UR 保底進度</span>
                        <span className="text-yellow-400 font-black">剩餘 {30 - (playerData.pityCount || 0)} 抽必得</span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-yellow-400 transition-all duration-300" style={{ width: `${((playerData.pityCount || 0) / 30) * 100}%` }}></div>
                      </div>
                      <div className="text-[10px] text-gray-500 flex justify-between">
                        <span>第 20 抽起進入軟保底概率狂飆</span>
                        <span>目前累計: {playerData.pityCount || 0} 抽</span>
                      </div>
                    </div>

                    {(playerData.gachaTickets || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => executeGacha('virtual', 1, true)}
                        disabled={gachaState.status !== 'idle'}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500 text-black font-black text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(251,191,36,0.55)] active:scale-95 transition-transform holo-foil"
                      >
                        <Ticket size={16} /> 使用免費單抽券解析（持有 {playerData.gachaTickets} 張・0 G）
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-3 mt-0.5">
                      <button onClick={() => executeGacha('virtual', 1)} disabled={gachaState.status !== 'idle'} className="bg-blue-700 hover:bg-blue-600 text-white font-black p-4 rounded-xl active:scale-95 flex flex-col items-center gap-1">
                        <span>單次解析</span>
                        <span className="text-xs font-normal bg-black/30 px-3 py-0.5 rounded-full">300 G</span>
                      </button>
                      <button onClick={() => executeGacha('virtual', 10)} disabled={gachaState.status !== 'idle'} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black p-4 rounded-xl active:scale-95 flex flex-col items-center gap-1 shadow-[0_0_15px_rgba(147,51,234,0.4)] relative">
                        <span className="text-[10px] bg-yellow-400 text-black px-1.5 py-0.2 rounded-full absolute -top-2 right-2 font-black">9折保底R</span>
                        <span>十連重構</span>
                        <span className="text-xs font-normal bg-black/30 px-3 py-0.5 rounded-full">2700 G</span>
                      </button>
                    </div>
                  </div>

                  {/* 實體犒賞卡池 */}
                  <div className="bg-gray-900/60 p-5 rounded-3xl border border-yellow-900/40 shadow-inner flex flex-col gap-3">
                    <h3 className="text-yellow-200 font-black text-center text-lg">🎁 現實生活犒賞</h3>
                    <p className="text-center text-gray-400 text-xs">完成日文學習節點，給自己真實生活的犒賞！</p>

                    <button onClick={() => setShowGachaDetails('real')} className="flex items-center justify-center gap-1 text-xs text-yellow-500 hover:text-yellow-400">
                      <Search size={14}/> 查看內容物與自訂項目
                    </button>

                    <button onClick={() => executeGacha('real', 1)} disabled={gachaState.status !== 'idle'} className="w-full bg-yellow-500 text-black font-black p-4 rounded-xl active:scale-95 text-lg shadow-[0_0_20px_rgba(234,179,8,0.4)] flex flex-col items-center gap-1">
                      <span>🎰 抽取自訂實體獎勵</span>
                      <span className="text-xs font-bold bg-black/20 px-4 py-0.5 rounded-full">消耗 500 G</span>
                    </button>
                  </div>
                </div>
              )}

              {shopTab === 'settings' && (() => {
                const editTotalChance = Math.round(editPool.reduce((s, i) => s + Number(i.chance || 0), 0) * 1000) / 1000;
                return (
                <div className="flex flex-col pb-6">
                  <div className="bg-gray-900 p-5 rounded-2xl border border-gray-800 mb-5 text-center">
                    <div className="text-sm text-gray-400 mb-2 font-bold">機率總和限制</div>
                    <div className={`text-3xl font-black ${(!isEditingShop || editTotalChance === 100) ? 'text-green-400' : 'text-red-400'}`}>
                      {isEditingShop ? editTotalChance : 100} <span className="text-lg">/ 100 %</span>
                    </div>
                  </div>
                  {!isEditingShop ? (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-3">
                        {(playerData.gachaPool || DEFAULT_GACHA_POOL).map((p, i) => (
                          <div key={i} className="bg-gray-800 p-4 rounded-xl flex justify-between items-center border border-gray-700"><span className="font-bold text-gray-200 truncate text-lg">{p.item}</span><span className="text-cyan-400 font-bold bg-cyan-950 px-3 py-1 rounded-lg text-lg">{p.chance}%</span></div>
                        ))}
                      </div>
                      <button onClick={() => { setEditPool((playerData.gachaPool || DEFAULT_GACHA_POOL).map(item => ({ ...item }))); setIsEditingShop(true); }} className="mt-4 bg-cyan-900/50 border-2 border-cyan-500 text-cyan-200 p-5 rounded-2xl font-black text-lg active:scale-95 transition-transform">
                        {playerData.isGachaLocked ? '🔓 編輯模式 (儲存收 1000G)' : '📝 編輯獎勵 (初次免費)'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-3">
                        {editPool.map((p, i) => (
                          <div key={p.id || i} className="bg-gray-800 p-4 rounded-2xl border border-gray-600 flex flex-col gap-3">
                            <input type="text" value={p.item} onChange={e => { const val = e.target.value; setEditPool(prev => prev.map((it, idx) => idx === i ? { ...it, item: val } : it)); }} placeholder="獎勵名稱" className="bg-gray-900 border-2 border-gray-700 p-4 rounded-xl text-base text-white focus:outline-none focus:border-cyan-500 font-bold" />
                            <div className="flex gap-2">
                              <div className="flex-1 relative">
                                <input type="number" min="0.1" step="any" max="100" value={p.chance} onChange={e => { const val = e.target.value; setEditPool(prev => prev.map((it, idx) => idx === i ? { ...it, chance: val } : it)); }} placeholder="機率" className="bg-gray-900 border-2 border-gray-700 p-4 rounded-xl text-base text-white w-full pr-10 focus:outline-none focus:border-cyan-500 font-bold text-right" />
                                <span className="absolute right-4 top-4 text-gray-500 font-bold">%</span>
                              </div>
                              <button onClick={() => setEditPool(prev => prev.filter((_, idx) => idx !== i))} className="bg-red-900/50 text-red-400 p-4 rounded-xl border-2 border-red-800 active:scale-95 w-16 flex items-center justify-center"><Trash2 size={24}/></button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button onClick={() => setEditPool(prev => [...prev, { id: `g${Date.now()}_${prev.length}`, item: '', chance: 0 }])} className="border-2 border-dashed border-gray-600 text-gray-400 p-5 rounded-2xl font-bold active:bg-gray-800"><Plus size={20} className="inline mr-2" /> 新增欄位</button>
                      <div className="flex gap-3 mt-4">
                        <button onClick={() => setIsEditingShop(false)} className="flex-1 bg-gray-800 text-gray-300 p-5 rounded-2xl font-black text-lg active:scale-95">取消</button>
                        <button onClick={() => {
                          if (editPool.length === 0) return showToast("必須至少有一個獎勵選項！", "error");
                          if (editPool.some(p => !String(p.item || '').trim())) return showToast("獎勵名稱不能為空！", "error");
                          if (editPool.some(p => !Number.isFinite(Number(p.chance)) || Number(p.chance) <= 0 || Number(p.chance) > 100)) {
                            return showToast("每個項目的機率必須大於 0% 且不超過 100%！", "error");
                          }
                          const normalizedPool = editPool.map((p, idx) => ({
                            ...p,
                            id: p.id || `g_${idx}`,
                            item: String(p.item).trim(),
                            chance: Number(p.chance)
                          }));
                          const totalChance = Math.round(normalizedPool.reduce((sum, item) => sum + item.chance, 0) * 1000) / 1000;
                          if (totalChance !== 100) return showToast(`機率總和必須是 100%！(目前：${totalChance}%)`, "error");

                          if (playerData.isGachaLocked) {
                            if ((playerData.gold || 0) < 1000) { setBtnShake(true); setTimeout(() => setBtnShake(false), 500); return showToast("金幣不足！修改需要 1000 G。", "error"); }
                            saveGame({ ...playerData, gachaPool: normalizedPool, gold: playerData.gold - 1000 });
                            setIsEditingShop(false); showToast("修改成功！已扣除 1000 G。", "success");
                          } else {
                            saveGame({ ...playerData, gachaPool: normalizedPool, isGachaLocked: true });
                            setIsEditingShop(false); showToast("設定已儲存並鎖定！", "success");
                          }
                        }} className={`flex-1 text-white p-5 rounded-2xl font-black text-lg active:scale-95 ${btnShake ? 'animate-[shake-error_0.4s_ease-in-out] bg-red-500' : 'bg-green-600 shadow-[0_0_15px_rgba(22,163,74,0.5)]'}`}>
                          {playerData.isGachaLocked ? '確認 (-1000G)' : '免費鎖定'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                );
              })()}

              {shopTab === 'history' && (
                <div className="flex flex-col h-full">
                  {(playerData.gachaHistory || []).length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-600 gap-3"><Gift size={48} className="opacity-20"/><p className="font-bold">尚無抽獎紀錄</p></div>
                  ) : (
                    <div className="flex flex-col gap-3 pb-4">
                      {(playerData.gachaHistory || []).map((h, i) => {
                        const cfg = getRarityConfig(h.rarity);
                        return (
                          <div key={h.id} className={`p-4 rounded-xl border ${cfg.border} bg-gray-900 flex justify-between items-center`}>
                            <div className="flex flex-col gap-1 overflow-hidden pr-2">
                              <span className="text-xs text-gray-500 font-bold">{h.date}</span><span className={`${cfg.color} font-bold text-lg truncate`}>{h.item}</span>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded font-black shrink-0 ${cfg.badge}`}>{h.rarity}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 天井核心商店 Modal */}
            {showCoreShop && (
              <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-md flex flex-col p-5 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-3 shrink-0">
                  <h3 className="font-black text-xl text-rose-400 flex items-center gap-2"><Hexagon /> 資料核心黑市 (天井兌換)</h3>
                  <button onClick={() => setShowCoreShop(false)} className="text-gray-400 bg-gray-800 p-2 rounded-full"><X size={20}/></button>
                </div>
                <div className="text-xs text-gray-400 mb-3 bg-gray-900 p-3 rounded-lg border border-gray-800 shrink-0 flex justify-between items-center gap-2">
                  <span>重複裝備轉化為資料核心，可免除隨機性直接補齊圖鑑與套裝！</span>
                  <span className="text-rose-300 font-black bg-rose-950 px-2.5 py-1 rounded border border-rose-800 shrink-0">持有 {playerData.dataCores || 0} 核心</span>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3">
                  {VIRTUAL_GACHA_POOL.map((item, i) => {
                    const cost = getCoreCost(item.rarity);
                    const isOwned = (playerData.inventory || []).some(inv => inv?.id === item.id);
                    return (
                      <div key={item.id || i} className="bg-gray-900 border border-gray-800 p-3 rounded-xl flex justify-between items-center gap-3">
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-black shrink-0 ${getRarityConfig(item.rarity).badge}`}>{item.rarity}</span>
                            <span className={`font-bold truncate ${getRarityConfig(item.rarity).color}`}>{item.item}</span>
                          </div>
                          {item.buff && <span className="text-[10px] text-yellow-300 mt-1">🔥 {item.buff}</span>}
                          {item.desc && <span className="text-[10px] text-gray-400 mt-0.5 line-clamp-2">「{item.desc}」</span>}
                        </div>
                        <button
                          disabled={isOwned || (playerData.dataCores || 0) < cost}
                          onClick={() => handleExchangeCore(item)}
                          className={`px-3 py-2 rounded-lg font-black text-xs shrink-0 ${isOwned ? 'bg-gray-800 text-gray-500' : 'bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-40'}`}
                        >
                          {isOwned ? '已擁有' : `${cost} 核心兌換`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 卡池詳情 Modal */}
            {showGachaDetails && (
              <div className="absolute inset-0 z-40 bg-black/90 backdrop-blur-sm flex flex-col p-6 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-4 shrink-0">
                  <h3 className={`font-black text-xl ${showGachaDetails === 'virtual' ? 'text-blue-400' : 'text-yellow-400'}`}>
                    {showGachaDetails === 'virtual' ? '💠 裝備卡池詳情（全 33 件收藏）' : '🎁 實體卡池詳情'}
                  </h3>
                  <button onClick={() => setShowGachaDetails(false)} className="text-gray-400 bg-gray-800 p-2 rounded-full hover:text-white"><X size={20}/></button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-3 pb-6">
                  {[...(showGachaDetails === 'virtual' ? VIRTUAL_GACHA_POOL : (playerData.gachaPool || DEFAULT_GACHA_POOL))].sort((a,b)=>Number(a.chance)-Number(b.chance)).map((p, i) => {
                    const itemRarity = p.rarity || (Number(p.chance) <= 9 ? 'SSR' : (Number(p.chance) <= 35 ? 'R' : 'N'));
                    const cfg = getRarityConfig(itemRarity);
                    const isVirtual = showGachaDetails === 'virtual';
                    const isOwned = isVirtual && (playerData.inventory || []).some(inv => inv?.id === p.id);
                    const isUp = isVirtual && BANNER_THEMES[activeBannerIdx]?.featuredSet && BANNER_THEMES[activeBannerIdx].featuredSet === p.set && (itemRarity === 'SSR' || itemRarity === 'UR');
                    return (
                      <div key={p.id || i} className={`flex justify-between items-center bg-gray-800/80 p-3.5 rounded-xl border shadow-sm gap-2 ${isUp ? 'border-amber-400/70' : 'border-gray-700'}`}>
                        <div className="flex items-start gap-2.5 overflow-hidden min-w-0">
                          <span className={`text-xs px-2 py-1 rounded font-black shrink-0 mt-0.5 ${cfg.badge}`}>{itemRarity}</span>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`font-bold text-sm sm:text-base ${cfg.color}`}>{p.item}</span>
                              {isUp && <span className="text-[10px] bg-amber-500 text-black px-1.5 py-0.2 rounded font-black">UP!</span>}
                              {isOwned && <span className="text-[10px] bg-emerald-900 text-emerald-300 border border-emerald-600/50 px-1.5 py-0.2 rounded font-bold">已收錄</span>}
                            </div>
                            {p.buff && <span className="text-[10px] text-yellow-300 mt-1">🔥 Buff: {p.buff}</span>}
                            {p.desc && <span className="text-[11px] text-gray-400 mt-1 leading-snug">「{p.desc}」</span>}
                          </div>
                        </div>
                        <span className="text-gray-300 font-black text-base shrink-0 ml-2">{p.chance}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- 錯誤日誌 --- */}
        {screen === 'records' && (
          <div className="flex-1 min-h-0 p-4 flex flex-col h-full">
            <div className="flex items-center justify-between mb-6 gap-2 shrink-0 flex-wrap">
              <h2 className="text-orange-400 font-black text-2xl flex items-center gap-2"><Database /> 錯誤日誌</h2>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowWantedBoard(true)}
                  className="bg-rose-950 hover:bg-rose-900 border border-rose-500/80 text-rose-200 px-3 py-2 rounded-xl font-black text-xs flex items-center gap-1 shadow-md active:scale-95 transition-transform"
                >
                  <Swords size={14} /> 🔴 通緝令
                </button>
                <button
                  onClick={() => startWaveRun('mistakes')}
                  disabled={(playerData.mistakes || []).length === 0}
                  className="bg-orange-600 hover:bg-orange-500 disabled:bg-gray-800 disabled:text-gray-600 text-white px-3 py-2 rounded-xl font-black text-xs flex items-center gap-1 shadow-lg active:scale-95 transition-transform"
                >
                  <Flame size={14} /> 錯題特訓 ({(playerData.mistakes || []).length})
                </button>
              </div>
            </div>
            <div className="overflow-y-auto flex-1 min-h-0 gap-4 flex flex-col pb-4">
              {(playerData.mistakes || []).length === 0 ? <div className="text-gray-500 text-center mt-10 font-bold">完美通關，尚無錯誤紀錄</div> : null}
              {(playerData.mistakes || []).map((m, i) => (
                <div key={m.id || i} className="bg-gray-900 p-5 rounded-2xl border border-orange-900/40 shadow-sm flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-black text-xl text-gray-200 leading-loose flex-1"><RubyText text={m.q} showRuby={true}/></div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tts.isSupported() && m.a && (
                        <button
                          type="button"
                          onClick={() => tts.speakAnswer(m.a)}
                          title="朗讀正解"
                          className="p-2 rounded-lg bg-gray-800 hover:bg-cyan-900 border border-cyan-700/50 text-cyan-300 active:scale-90 transition-transform"
                        >
                          <Volume2 size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (playerData.mistakes || []).filter((_, idx) => idx !== i);
                          saveGame({ ...playerDataRef.current, mistakes: updated });
                          showToast("已從錯誤日誌移除", "info");
                        }}
                        title="已掌握／移除"
                        className="p-2 rounded-lg bg-gray-800 hover:bg-red-950 border border-gray-700 hover:border-red-700/60 text-gray-400 hover:text-red-400 active:scale-90 transition-transform"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="text-base text-green-400 font-bold bg-green-950/30 px-3 py-2 rounded-lg inline-block border border-green-900/50 leading-loose self-start">✅ <RubyText text={m.a} showRuby={true}/></div>
                  {m.exp && (
                    <div className="text-sm text-gray-300 bg-gray-800/80 p-3 rounded-xl leading-relaxed whitespace-pre-wrap">
                      📝 <RubyText text={m.exp} showRuby={true} />
                    </div>
                  )}
                  {(m.example || m.exampleZh) && (
                    <div className="text-sm text-yellow-300 bg-yellow-950/20 p-3 rounded-xl border border-yellow-900/40 leading-loose">
                      {m.example && <div>🗣️ <RubyText text={m.example} showRuby={true} /></div>}
                      {m.exampleZh && <div className="text-xs text-gray-400 mt-1">{m.exampleZh}</div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {screen !== 'login' && screen !== 'battle' && (() => {
        const ownedCnt = new Set((playerData.inventory || []).map(i => i?.id).filter(Boolean)).size;
        const claimable = COLLECTION_MILESTONES.filter(m => ownedCnt >= m.count && !(playerData.claimedMilestones || []).includes(m.count)).length;
        const nemesisPending = Object.entries(playerData.mistakeCounts || {}).filter(([id, c]) => c >= 2 && (masteryObj[id] || 0) === 0).length;
        return (
          <BottomNav
            screen={screen}
            onNavigate={(nextScreen) => {
              setShowMissionConfig(false);
              if (nextScreen === 'shop') {
                setShopTab('gacha');
                setIsEditingShop(false);
              }
              setScreen(nextScreen);
            }}
            claimableMilestones={claimable}
            mistakeCount={(playerData.mistakes || []).length}
            nemesisCount={nemesisPending}
          />
        );
      })()}
    </div>
  );
}