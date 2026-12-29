// Pure Canvas 2D Cyber Share Card Poster generator (720x1120)

const THEME_COLORS = {
  sakura: { primary: '#f472b6', secondary: '#fb7185', glow: 'rgba(244,114,182,0.3)', bgTop: '#240b1d', bgBot: '#090714' },
  gold: { primary: '#fbbf24', secondary: '#f59e0b', glow: 'rgba(251,191,36,0.3)', bgTop: '#261a05', bgBot: '#08090f' },
  blood: { primary: '#f43f5e', secondary: '#ef4444', glow: 'rgba(244,63,94,0.3)', bgTop: '#28080e', bgBot: '#08060d' },
  void: { primary: '#c084fc', secondary: '#22d3ee', glow: 'rgba(192,132,252,0.3)', bgTop: '#160a2a', bgBot: '#050814' },
  default: { primary: '#22d3ee', secondary: '#34d399', glow: 'rgba(34,211,238,0.28)', bgTop: '#062030', bgBot: '#030712' }
};

export const generateCyberShareCard = ({
  mode = 'profile',
  playerName = '語譯駭客',
  rankInfo = null,
  report = null,
  playerData = {},
  purificationRate = 0,
  themeKey = 'default'
} = {}) => {
  const W = 720;
  const H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const pal = THEME_COLORS[themeKey] || THEME_COLORS.default;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.bgTop);
  bg.addColorStop(0.55, '#070c18');
  bg.addColorStop(1, pal.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle cyber grid
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Radial glow behind centerpiece
  const rad = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 340);
  rad.addColorStop(0, pal.glow);
  rad.addColorStop(1, 'transparent');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Outer glowing border
  ctx.save();
  ctx.strokeStyle = pal.primary;
  ctx.lineWidth = 4;
  ctx.shadowBlur = 18;
  ctx.shadowColor = pal.primary;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.restore();

  // Corner brackets
  ctx.strokeStyle = pal.secondary;
  ctx.lineWidth = 8;
  const cLen = 36;
  const drawBracket = (x, y, sx, sy) => {
    ctx.beginPath();
    ctx.moveTo(x, y + cLen * sy);
    ctx.lineTo(x, y);
    ctx.lineTo(x + cLen * sx, y);
    ctx.stroke();
  };
  drawBracket(20, 20, 1, 1);
  drawBracket(W - 20, 20, -1, 1);
  drawBracket(20, H - 20, 1, -1);
  drawBracket(W - 20, H - 20, -1, -1);

  // Top Header
  ctx.fillStyle = pal.primary;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N4 語譯駭客 // CYBER RECORD', W / 2, 82);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.fillText(playerName || '匿名駭客', W / 2, 134);

  const rankBadge = rankInfo?.currentRank?.badge || '⚡';
  const rankTitle = rankInfo?.currentRank?.title || 'Lv.1 語譯見習生';
  ctx.fillStyle = pal.secondary;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${rankBadge} ${rankTitle}・${rankInfo?.xp || 0} XP`, W / 2, 174);

  // Centerpiece: GRADE stamp (report) or Purification Circle (profile)
  const centerY = 305;
  if (mode === 'report' && report) {
    const accuracy = report.totalAnswered > 0
      ? Math.round((report.correctCount / report.totalAnswered) * 100)
      : 100;
    const grade = accuracy === 100 && ((report.flashCount || 0) >= 3 || (report.maxCombo || 0) >= 7 || (report.goldenSlain || 0) >= 1)
      ? 'SSS'
      : accuracy === 100 && ((report.flashCount || 0) >= 2 || (report.maxCombo || 0) >= 5)
        ? 'SS'
        : accuracy >= 95 ? 'S' : (accuracy >= 80 ? 'A' : 'B');

    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, centerY, 92, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fill();
    ctx.strokeStyle = grade.startsWith('S') ? '#fbbf24' : pal.primary;
    ctx.lineWidth = 8;
    ctx.shadowBlur = 24;
    ctx.shadowColor = grade.startsWith('S') ? '#fbbf24' : pal.primary;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#9ca3af';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('BATTLE GRADE', W / 2, centerY - 38);
    ctx.fillStyle = grade.startsWith('S') ? '#fde047' : pal.primary;
    ctx.font = '900 76px monospace';
    ctx.fillText(grade, W / 2, centerY + 28);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`準確率 ${accuracy}%`, W / 2, centerY + 62);
  } else {
    const pct = Math.max(0, Math.min(100, purificationRate || 0));
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, centerY, 90, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(W / 2, centerY, 90, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 18;
    ctx.shadowColor = pal.primary;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#9ca3af';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('世界淨化進度', W / 2, centerY - 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px monospace';
    ctx.fillText(`${pct}%`, W / 2, centerY + 24);
    ctx.fillStyle = pal.secondary;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`完全掌握 ${rankInfo?.totalMastered || 0} 項`, W / 2, centerY + 58);
  }

  // 4 Stat Tiles
  const avgSpd = mode === 'report' && report?.avgSpeed > 0
    ? `${report.avgSpeed.toFixed(1)}s`
    : (playerData.bestAvgSpeed > 0 ? `${playerData.bestAvgSpeed.toFixed(1)}s` : '--');
  const maxCmb = mode === 'report' && report
    ? `${report.maxCombo || 0}`
    : `${playerData.bestMaxCombo || 0}`;
  const tile3Label = mode === 'report' ? '本場結算賞金' : '累計斬題數';
  const tile3Val = mode === 'report' && report
    ? `+${report.earnedGold || 0}G`
    : `${playerData.vocabKills || 0}`;
  const tile4Val = `${playerData.nemesisSlainCount || 0}`;

  const tiles = [
    { label: '⚡ 平均反應速度', val: avgSpd, col: '#fde047' },
    { label: '🔥 最高連擊數', val: `${maxCmb}x`, col: '#fb7185' },
    { label: tile3Label, val: tile3Val, col: pal.primary },
    { label: '⚔️ 宿敵討伐數', val: tile4Val, col: pal.secondary }
  ];

  tiles.forEach((t, idx) => {
    const colIdx = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const tx = 66 + colIdx * 304;
    const ty = 432 + rowIdx * 98;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, ty, 284, 82, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#9ca3af';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(t.label, tx + 20, ty + 30);
    ctx.fillStyle = t.col;
    ctx.font = '900 30px monospace';
    ctx.fillText(t.val, tx + 20, ty + 66);
  });

  // 5-Axis Japanese Skill Radar Chart
  const coreSkills = rankInfo?.coreSkills || [];
  const rCx = W / 2;
  const rCy = 850;
  const maxR = 122;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('五大 JLPT N4 實戰能力雷達', rCx, 656);

  if (coreSkills.length === 5) {
    const angles = coreSkills.map((_, i) => -Math.PI / 2 + (Math.PI * 2 * i) / 5);
    // Concentric pentagons
    [0.25, 0.5, 0.75, 1].forEach((scale) => {
      ctx.beginPath();
      angles.forEach((a, i) => {
        const px = rCx + Math.cos(a) * maxR * scale;
        const py = rCy + Math.sin(a) * maxR * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // Spokes + Labels
    angles.forEach((a, i) => {
      const px = rCx + Math.cos(a) * maxR;
      const py = rCy + Math.sin(a) * maxR;
      ctx.beginPath();
      ctx.moveTo(rCx, rCy);
      ctx.lineTo(px, py);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.stroke();

      const lx = rCx + Math.cos(a) * (maxR + 34);
      const ly = rCy + Math.sin(a) * (maxR + 28);
      ctx.fillStyle = '#e5e7eb';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(coreSkills[i].label, lx, ly);
      ctx.fillStyle = pal.primary;
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`${coreSkills[i].pct}%`, lx, ly + 20);
    });
    // Value polygon
    ctx.save();
    ctx.beginPath();
    angles.forEach((a, i) => {
      const val = Math.max(0.08, (coreSkills[i].pct || 0) / 100);
      const px = rCx + Math.cos(a) * maxR * val;
      const py = rCy + Math.sin(a) * maxR * val;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = pal.glow;
    ctx.fill();
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 3.5;
    ctx.shadowBlur = 12;
    ctx.shadowColor = pal.primary;
    ctx.stroke();
    ctx.restore();
  }

  // Footer
  ctx.fillStyle = '#6b7280';
  ctx.font = 'bold 16px monospace';
  const dateStr = new Date().toLocaleDateString('zh-TW');
  ctx.fillText(`NEON-GAME N4 PROTOCOL // ${dateStr}`, W / 2, H - 56);

  const summaryText = mode === 'report' && report
    ? `【N4 語譯駭客】${playerName} 戰報｜最高連擊 ${report.maxCombo || 0}x｜反應 ${avgSpd}｜本場賞金 +${report.earnedGold || 0}G`
    : `【N4 語譯駭客】${playerName}｜${rankTitle}｜世界淨化 ${purificationRate}%｜累計斬題 ${playerData.vocabKills || 0}`;

  return { dataUrl: canvas.toDataURL('image/png'), summaryText };
};
