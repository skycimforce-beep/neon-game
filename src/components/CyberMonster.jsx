const MONSTER_LABELS = {
  vocab: { code: 'NODE-V', name: '漢字語彙病毒', color: 'text-cyan-300', bar: 'from-cyan-400 to-blue-500', stroke: '#22d3ee', glow: 'rgba(34,211,238,0.45)' },
  sort: { code: 'NODE-S', name: '句構重組守護者', color: 'text-emerald-300', bar: 'from-emerald-400 to-teal-500', stroke: '#34d399', glow: 'rgba(52,211,153,0.45)' },
  type: { code: 'NODE-T', name: '活用變形核心', color: 'text-amber-300', bar: 'from-amber-400 to-orange-500', stroke: '#fbbf24', glow: 'rgba(251,191,36,0.45)' },
  mcq: { code: 'NODE-M', name: '文法邏輯幻影', color: 'text-purple-300', bar: 'from-purple-400 to-fuchsia-500', stroke: '#c084fc', glow: 'rgba(192,132,252,0.45)' },
  reading: { code: 'BOSS-R', name: '深層長文霸主', color: 'text-rose-300', bar: 'from-rose-500 to-red-600', stroke: '#f43f5e', glow: 'rgba(244,63,94,0.55)' },
  potion: { code: 'MED-01', name: '量子修復補給艙', color: 'text-emerald-300', bar: 'from-emerald-400 to-green-500', stroke: '#10b981', glow: 'rgba(16,185,185,0.4)' }
};

const SKIN_RARITY_RING = {
  UR: 'border-rose-400 bg-gradient-to-br from-rose-950/90 via-purple-950/90 to-amber-900/90 shadow-[0_0_24px_rgba(244,63,94,0.75)]',
  SSR: 'border-amber-400 bg-gradient-to-br from-amber-950/90 via-yellow-950/85 to-gray-950/90 shadow-[0_0_20px_rgba(251,191,36,0.65)]',
  R: 'border-purple-400 bg-gradient-to-br from-purple-950/90 to-gray-950/90 shadow-[0_0_16px_rgba(168,85,247,0.55)]',
  N: 'border-cyan-400/80 bg-gray-950/90 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
};

export const CyberMonster = ({
  type = 'vocab',
  isBoss = false,
  isNemesis = false,
  isGolden = false,
  isFever = false,
  equippedSkin = null,
  hpPercent = 100,
  isHit = false,
  isKilled = false,
  isHealed = false,
  damageNumbers = [],
  vfxOverlay = null,
  compact = false,
  armorMax = 0,
  armorCurrent = 0,
  isBroken = false
}) => {
  const baseMeta = MONSTER_LABELS[type] || MONSTER_LABELS.vocab;
  const meta = isGolden
    ? { code: 'JACKPOT', name: '黃金資料變異體', color: 'text-amber-300', bar: 'from-yellow-300 via-amber-400 to-orange-400', stroke: '#fbbf24', glow: 'rgba(251,191,36,0.85)' }
    : isNemesis
      ? { code: 'NEMESIS', name: '宿敵弱點獵殺體', color: 'text-rose-300', bar: 'from-rose-500 via-red-500 to-amber-500', stroke: '#fb7185', glow: 'rgba(244,63,94,0.65)' }
      : (isBoss && type !== 'potion'
        ? { ...baseMeta, code: 'OVERLORD', color: 'text-red-300', bar: 'from-red-500 to-orange-500', stroke: '#ef4444', glow: 'rgba(239,68,68,0.6)' }
        : baseMeta);

  const skinSymbol = equippedSkin ? (isBoss ? equippedSkin.bossEmoji : equippedSkin.emoji) : null;
  const skinRingClass = SKIN_RARITY_RING[equippedSkin?.rarity] || SKIN_RARITY_RING.N;
  const clampedHp = Math.max(0, Math.min(100, hpPercent));

  const monsterAnimClass = isKilled
    ? ''
    : isHit
      ? 'scale-90 brightness-200 -translate-y-1.5 rotate-3'
      : (isHealed ? 'scale-110 brightness-125' : 'animate-[float-idle_3.0s_ease-in-out_infinite]');

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[270px] mx-auto select-none">
      {/* Enemy Nameplate & HP Bar */}
      <div
        className={`w-full ${compact ? 'mb-1 px-2 py-1' : 'mb-1.5 px-2.5 py-1.5'} rounded-lg backdrop-blur-sm z-10 shadow-md border transition-colors ${
          isBroken
            ? 'bg-rose-950/90 border-amber-400 shadow-[0_0_18px_rgba(244,63,94,0.55)]'
            : isGolden
              ? 'bg-amber-950/85 border-amber-400/80 shadow-[0_0_16px_rgba(251,191,36,0.4)]'
              : isNemesis
                ? 'bg-rose-950/85 border-rose-500/80'
                : 'bg-gray-900/85 border-cyan-900/60'
        }`}
      >
        <div className="flex items-center justify-between text-[10px] font-black tracking-wider mb-1">
          <span className={`${meta.color} flex items-center gap-1.5 truncate`}>
            <span className={`px-1.5 py-0.2 rounded border text-[9px] font-mono ${isGolden ? 'bg-amber-400 text-black border-amber-200' : 'bg-black/50 border-white/10'}`}>
              {meta.code}
            </span>
            <span className="truncate">
              {isGolden ? '💎 黃金資料變異體 (+80G)' : (equippedSkin ? equippedSkin.item.replace(/【.*?】/, '') : meta.name)}
            </span>
          </span>
          <span className="text-gray-400 font-mono shrink-0">{Math.round(clampedHp)}%</span>
        </div>
        <div className="h-1.5 w-full bg-gray-950 rounded-full overflow-hidden border border-white/10">
          <div
            className={`h-full bg-gradient-to-r ${meta.bar} transition-all duration-300`}
            style={{ width: `${clampedHp}%` }}
          />
        </div>
        {armorMax > 0 && type !== 'potion' && !isGolden && (
          <div className="flex items-center justify-between mt-1 text-[9px] font-black font-cyber">
            {isBroken ? (
              <span className="text-amber-300 animate-pulse tracking-wider">💥 ARMOR BROKEN // 弱點全開</span>
            ) : (
              <span className="text-amber-300/90 flex items-center gap-1">
                <span>SHIELD</span>
                {Array.from({ length: armorMax }).map((_, i) => (
                  <span
                    key={i}
                    className={i < armorCurrent ? 'text-cyan-300 drop-shadow-[0_0_6px_cyan]' : 'text-gray-700'}
                  >
                    {i < armorCurrent ? '◆' : '◇'}
                  </span>
                ))}
              </span>
            )}
            <span className={isBroken ? 'text-rose-300' : 'text-cyan-300/80'}>
              {isBroken ? 'BREAK!' : `${armorCurrent}/${armorMax}`}
            </span>
          </div>
        )}
      </div>

      {/* Monster Stage */}
      <div className={`relative flex items-center justify-center ${compact ? 'w-32 h-20' : 'w-40 h-32'}`}>
        {vfxOverlay}

        {/* Ambient radial aura */}
        <div
          className={`absolute ${compact ? 'w-24 h-24' : 'w-32 h-32'} rounded-full blur-xl transition-all duration-200 pointer-events-none ${
            isHit ? 'scale-150 opacity-100' : (isGolden || isFever ? 'scale-125 opacity-80 animate-pulse' : 'opacity-55')
          }`}
          style={{ background: `radial-gradient(circle, ${meta.glow} 0%, transparent 70%)` }}
        />

        {/* Animated SVG Cyber Unit */}
        <div
          className={`relative z-10 flex items-center justify-center transition-all duration-150 ${monsterAnimClass}`}
          style={isKilled ? { animation: 'monster-shatter 0.48s cubic-bezier(0.22, 1, 0.36, 1) forwards' } : undefined}
        >
          <svg
            viewBox="0 0 140 140"
            className={`${compact ? 'w-20 h-20' : 'w-28 h-28'} overflow-visible ${
              isGolden
                ? 'drop-shadow-[0_0_22px_rgba(251,191,36,0.85)]'
                : 'drop-shadow-[0_0_16px_rgba(6,182,212,0.4)]'
            }`}
            aria-hidden="true"
          >
            {/* Outer Rotating Targeting Ring */}
            <circle
              cx="70"
              cy="70"
              r="58"
              fill="none"
              stroke={meta.stroke}
              strokeWidth={isGolden || isFever ? '2.2' : '1.5'}
              strokeDasharray={isBoss || isNemesis || isGolden ? '10 6 3 6' : '6 8'}
              opacity={isGolden || isFever ? '0.85' : '0.55'}
              style={{
                transformOrigin: '70px 70px',
                animation: `ring-spin-right ${isFever || isGolden ? '4s' : '12s'} linear infinite`
              }}
            />
            <circle
              cx="70"
              cy="70"
              r="49"
              fill="none"
              stroke={isFever ? '#fbbf24' : meta.stroke}
              strokeWidth={isFever ? '1.6' : '1'}
              strokeDasharray="3 9"
              opacity={isFever ? '0.65' : '0.35'}
              style={{
                transformOrigin: '70px 70px',
                animation: `ring-spin-left ${isFever || isGolden ? '3s' : '9s'} linear infinite`
              }}
            />

            {type === 'potion' ? (
              <g>
                <polygon
                  points="70,24 110,47 110,93 70,116 30,93 30,47"
                  fill="#064e3b"
                  fillOpacity="0.85"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />
                <rect x="63" y="46" width="14" height="48" rx="3" fill="#6ee7b7" />
                <rect x="46" y="63" width="48" height="14" rx="3" fill="#6ee7b7" />
                <circle cx="70" cy="70" r="7" fill="#ecfdf5" />
              </g>
            ) : isGolden ? (
              /* Golden Glitch Jackpot Diamond Core */
              <g>
                <polygon points="70,12 114,54 96,114 44,114 26,54" fill="#451a03" stroke="#fde047" strokeWidth="3.2" />
                <polygon points="70,24 100,56 86,102 54,102 40,56" fill="#78350f" stroke="#fef08a" strokeWidth="1.8" />
                <polygon points="70,38 88,62 70,90 52,62" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="60" cy="60" r="3.5" fill="#ffffff" />
                <circle cx="80" cy="60" r="3.5" fill="#ffffff" />
              </g>
            ) : isNemesis ? (
              <g>
                <polygon points="22,36 48,46 36,68" fill="#881337" stroke="#fb7185" strokeWidth="2" />
                <polygon points="118,36 92,46 104,68" fill="#881337" stroke="#fb7185" strokeWidth="2" />
                <polygon
                  points="70,20 108,52 96,106 70,122 44,106 32,52"
                  fill="#1f0a14"
                  stroke="#f43f5e"
                  strokeWidth="3"
                />
                <polygon points="70,34 94,58 84,96 70,106 56,96 46,58" fill="#4c0519" stroke="#fda4af" strokeWidth="1.5" />
                <polygon points="48,60 66,68 52,74" fill="#fbbf24" />
                <polygon points="92,60 74,68 88,74" fill="#fbbf24" />
                <polygon points="70,76 78,90 70,98 62,90" fill="#fb7185" />
              </g>
            ) : isBoss ? (
              <g>
                <path d="M18,52 L40,42 L40,92 L18,82 Z" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
                <path d="M122,52 L100,42 L100,92 L122,82 Z" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
                <polygon points="44,32 54,14 62,32" fill="#dc2626" />
                <polygon points="96,32 86,14 78,32" fill="#dc2626" />
                <polygon
                  points="70,24 104,44 104,92 70,116 36,92 36,44"
                  fill="#18090c"
                  stroke="#ef4444"
                  strokeWidth="3"
                />
                <polygon
                  points="70,36 92,50 92,86 70,104 48,86 48,50"
                  fill="#450a0a"
                  stroke="#fca5a5"
                  strokeWidth="1.2"
                />
                <rect x="47" y="56" width="46" height="12" rx="4" fill="#09090b" stroke="#f87171" strokeWidth="1.5" />
                <circle cx="58" cy="62" r="3.5" fill="#fde047" />
                <circle cx="82" cy="62" r="3.5" fill="#fde047" />
                <line x1="56" y1="80" x2="84" y2="80" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="60" y1="88" x2="80" y2="88" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <line x1="70" y1="22" x2="70" y2="34" stroke={meta.stroke} strokeWidth="2.5" />
                <circle cx="70" cy="19" r="4" fill={meta.stroke} />
                <polygon
                  points="70,32 106,52 102,94 70,112 38,94 34,52"
                  fill="#0f172a"
                  stroke={meta.stroke}
                  strokeWidth="2.8"
                />
                <polygon
                  points="70,42 94,56 90,88 70,100 50,88 46,56"
                  fill="#1e293b"
                  stroke={meta.stroke}
                  strokeWidth="1"
                  opacity="0.85"
                />
                <rect x="49" y="59" width="42" height="15" rx="7" fill="#020617" stroke={meta.stroke} strokeWidth="1.5" />
                <circle cx="60" cy="66.5" r="3.2" fill={meta.stroke} />
                <circle cx="80" cy="66.5" r="3.2" fill={meta.stroke} />
                <rect x="59" y="82" width="22" height="4" rx="2" fill={meta.stroke} opacity="0.75" />
              </g>
            )}
          </svg>

          {/* Prominent Holographic Gacha Skin Avatar Crest (shown cleanly over core when not golden/potion) */}
          {skinSymbol && !isGolden && type !== 'potion' && (
            <div
              className={`absolute inset-0 flex items-center justify-center pointer-events-none`}
            >
              <div
                className={`${compact ? 'w-10 h-10 text-xl' : 'w-14 h-14 text-3xl'} rounded-2xl border-2 flex items-center justify-center backdrop-blur-sm ${skinRingClass} ${
                  equippedSkin?.rarity === 'UR' || equippedSkin?.rarity === 'SSR' ? 'holo-foil' : ''
                }`}
              >
                <span className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">{skinSymbol}</span>
              </div>
            </div>
          )}

          {/* Golden diamond emblem */}
          {isGolden && (
            <div className="absolute -top-2 -right-2 text-2xl animate-bounce drop-shadow-[0_0_10px_gold]">
              💎
            </div>
          )}

          {/* Hit spark burst */}
          {isHit && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <span className="absolute -top-2 -left-2 text-amber-300 text-xl animate-ping">✦</span>
              <span className="absolute -bottom-2 -right-2 text-cyan-300 text-xl animate-ping">✦</span>
              <span className="absolute top-0 right-0 text-white text-base animate-ping">⚡</span>
            </div>
          )}
        </div>

        {/* Floating Bounty / Shield Popups */}
        {damageNumbers.map((d) => (
          <div
            key={d.id}
            className={`absolute z-20 font-black font-cyber pointer-events-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] whitespace-nowrap flex items-center gap-1 ${
              d.isHeal ? 'text-emerald-400 text-2xl' : (d.isCrit ? 'text-amber-300 text-3xl' : 'text-cyan-200 text-xl')
            }`}
            style={{ left: `calc(50% + ${d.offsetX}px)`, top: '4%', transform: 'translateX(-50%)', animation: 'damage-float 1s ease-out forwards' }}
          >
            {d.label || `${d.isCrit ? '⚡ ' : ''}${d.amount}`}
          </div>
        ))}
      </div>
    </div>
  );
};
