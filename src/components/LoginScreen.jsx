import { useState, useEffect, useRef } from 'react';
import { Mail, Smartphone, LogIn, Hexagon, AlertCircle } from 'lucide-react';
import { sfx } from '../utils/soundFX';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CLEAN_REGEX = /[\s\-().]/g;
const PHONE_VALID_REGEX = /^\+?\d{8,15}$/;
const MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン語譯駭客閃斬魂雷桜神01';

export const LoginScreen = ({ onLogin }) => {
  const [loginMode, setLoginMode] = useState(() => {
    try {
      const raw = localStorage.getItem('neon_game_last_account');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.mode === 'phone' || parsed?.mode === 'email') return parsed.mode;
      }
    } catch { /* ignore storage errors */ }
    return 'email';
  });

  const [emailInput, setEmailInput] = useState(() => {
    try {
      const raw = localStorage.getItem('neon_game_last_account');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.mode === 'email' && parsed?.value) return parsed.value;
      }
    } catch { /* ignore storage errors */ }
    return '';
  });

  const [phoneInput, setPhoneInput] = useState(() => {
    try {
      const raw = localStorage.getItem('neon_game_last_account');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.mode === 'phone' && parsed?.value) return parsed.value;
      }
    } catch { /* ignore storage errors */ }
    return '';
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [bootText, setBootText] = useState('');
  const [isBooting, setIsBooting] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const loginTimerRef = useRef(null);
  const matrixCanvasRef = useRef(null);

  const fullBootSequence = "INITIATING SYSTEM...\nCONNECTING TO MAINFRAME...\nVERIFYING AUTH CHANNEL...\nREADY FOR CREDENTIALS.";
  const bootIntervalRef = useRef(null);
  const bootDoneTimerRef = useRef(null);

  const skipBoot = () => {
    if (!isBooting) return;
    if (bootIntervalRef.current) clearInterval(bootIntervalRef.current);
    if (bootDoneTimerRef.current) clearTimeout(bootDoneTimerRef.current);
    setBootText(fullBootSequence);
    setIsBooting(false);
  };

  // Cyberpunk Japanese Kana Matrix Digital Rain Canvas
  useEffect(() => {
    const canvas = matrixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;
    let drops = [];
    const fontSize = 14;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 400;
      const h = parent.clientHeight || 750;
      canvas.width = w;
      canvas.height = h;
      const cols = Math.ceil(w / fontSize);
      drops = Array.from({ length: cols }, () => Math.random() * -30);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let lastTime = 0;
    const draw = (now) => {
      if (now - lastTime > 52) {
        lastTime = now;
        ctx.fillStyle = 'rgba(3, 7, 18, 0.16)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = `bold ${fontSize}px "Noto Sans JP", monospace`;
        for (let i = 0; i < drops.length; i++) {
          const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;
          const isHead = Math.random() > 0.85;
          ctx.fillStyle = isHead ? '#e0f2fe' : (i % 5 === 0 ? 'rgba(52, 211, 153, 0.55)' : 'rgba(34, 211, 238, 0.42)');
          ctx.fillText(ch, x, y);

          if (y > canvas.height && Math.random() > 0.96) {
            drops[i] = 0;
          } else {
            drops[i] += 0.85;
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    let currentLength = 0;
    bootIntervalRef.current = setInterval(() => {
      currentLength += 2;
      setBootText(fullBootSequence.substring(0, currentLength));
      if (currentLength >= fullBootSequence.length) {
        clearInterval(bootIntervalRef.current);
        bootIntervalRef.current = null;
        bootDoneTimerRef.current = setTimeout(() => setIsBooting(false), 180);
      }
    }, 14);

    sfx.init();

    return () => {
      if (bootIntervalRef.current) clearInterval(bootIntervalRef.current);
      if (bootDoneTimerRef.current) clearTimeout(bootDoneTimerRef.current);
      if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
    };
  }, []);

  const currentValue = loginMode === 'email' ? emailInput : phoneInput;

  const handleModeSwitch = (mode) => {
    if (isLoggingIn) return;
    setLoginMode(mode);
    setErrorMsg('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (isLoggingIn || isBooting) return;

    const normalizedValue = loginMode === 'email'
      ? emailInput.trim().toLowerCase()
      : phoneInput.trim().replace(PHONE_CLEAN_REGEX, '');

    if (loginMode === 'email') {
      if (!EMAIL_REGEX.test(normalizedValue)) {
        setErrorMsg('請輸入有效的電子信箱格式（例：player@example.com）');
        return;
      }
    } else if (!PHONE_VALID_REGEX.test(normalizedValue)) {
      setErrorMsg('請輸入有效的手機號碼（8～15 碼數字，例：0912345678）');
      return;
    }

    setErrorMsg('');
    const account = {
      mode: loginMode,
      value: normalizedValue,
      key: `${loginMode}_${normalizedValue}`
    };

    try {
      localStorage.setItem('neon_game_last_account', JSON.stringify({ mode: loginMode, value: normalizedValue }));
    } catch { /* ignore storage errors */ }

    setIsLoggingIn(true);
    sfx.playCharge(0.55);
    sfx.haptic([20, 20, 35]);

    loginTimerRef.current = setTimeout(() => {
      loginTimerRef.current = null;
      onLogin(account);
    }, 550);
  };

  return (
    <div
      onClick={isBooting ? skipBoot : undefined}
      className={`flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden transition-all duration-500 ${isLoggingIn ? 'scale-125 brightness-150 opacity-0' : 'opacity-100'}`}
    >
      {/* Live Japanese Kana Matrix Digital Rain */}
      <canvas
        ref={matrixCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-65"
        aria-hidden="true"
      />

      {/* Hyperspace Warp Flash on Login */}
      {isLoggingIn && (
        <div className="absolute inset-0 z-30 pointer-events-none bg-gradient-to-b from-cyan-400/40 via-white/30 to-emerald-400/40 animate-pulse" />
      )}

      {/* Background decoration */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
        <div className="absolute top-10 left-6 text-cyan-400 font-mono text-xs animate-pulse">sys.status: STANDBY</div>
        <div className="absolute bottom-10 right-6 text-cyan-400 font-mono text-xs">protocol: N4_HACKER_V2</div>
      </div>

      <div className="z-10 w-full max-w-sm flex flex-col gap-6">

        {/* Title area */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-24 h-24 rounded-full bg-cyan-500/20 blur-xl animate-pulse" />
            <Hexagon size={66} className="text-cyan-400 mb-1 animate-[ring-spin-right_10s_linear_infinite] drop-shadow-[0_0_16px_rgba(34,211,238,0.85)]" strokeWidth={1.3} />
            <span className="absolute font-cyber font-black text-cyan-200 text-sm tracking-widest">N4</span>
          </div>
          <h1 className="text-4xl font-black tracking-[0.2em] text-white drop-shadow-[0_0_18px_rgba(6,182,212,0.9)]">語譯駭客</h1>
          <h2 className="text-xs font-cyber text-cyan-400 tracking-[0.45em] font-bold">NEON CYBER PROTOCOL</h2>
        </div>

        {/* Terminal Boot Sequence Area */}
        <div className="bg-gray-950/85 backdrop-blur-md p-4 rounded-xl border border-cyan-500/40 min-h-[100px] text-xs font-mono text-cyan-300 whitespace-pre-wrap flex flex-col justify-end shadow-[0_0_25px_rgba(6,182,212,0.18)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent animate-pulse" />
          {bootText}
          {isBooting && (
            <div className="flex items-center justify-between mt-1">
              <span className="animate-ping inline-block w-2 h-4 bg-cyan-400" />
              <span className="text-[10px] text-cyan-400/90 font-sans font-bold">點擊任意處略過</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleLogin} className={`flex flex-col gap-3.5 transition-all duration-500 transform ${isBooting ? 'translate-y-6 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>

          {/* Login Mode Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-gray-950/85 backdrop-blur-md p-1 rounded-xl border border-cyan-800/70">
            <button
              type="button"
              onClick={() => handleModeSwitch('email')}
              className={`py-2.5 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                loginMode === 'email'
                  ? 'bg-cyan-900/85 text-cyan-200 border border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.3)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Mail size={14} /> 電子信箱登入
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('phone')}
              className={`py-2.5 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                loginMode === 'phone'
                  ? 'bg-cyan-900/85 text-cyan-200 border border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.3)]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Smartphone size={14} /> 手機號碼登入
            </button>
          </div>

          <div className="relative">
            {loginMode === 'email' ? (
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" size={18} />
            ) : (
              <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-500" size={18} />
            )}
            <input
              type={loginMode === 'email' ? 'email' : 'tel'}
              inputMode={loginMode === 'email' ? 'email' : 'tel'}
              autoComplete={loginMode === 'email' ? 'email' : 'tel'}
              value={currentValue}
              onChange={(e) => {
                setErrorMsg('');
                if (loginMode === 'email') setEmailInput(e.target.value);
                else setPhoneInput(e.target.value);
              }}
              placeholder={loginMode === 'email' ? '輸入電子信箱 (name@example.com)...' : '輸入手機號碼 (例：0912345678)...'}
              className="w-full bg-gray-950/90 backdrop-blur-md border-2 border-cyan-800 focus:border-cyan-400 text-cyan-100 pl-10 pr-4 py-4 font-mono font-bold text-sm tracking-wide focus:outline-none focus:shadow-[0_0_24px_rgba(6,182,212,0.35)] transition-all placeholder:text-gray-600 skew-x-[-2deg]"
              autoFocus
            />
          </div>

          {errorMsg && (
            <div className="text-xs font-bold text-rose-300 bg-rose-950/80 border border-rose-700/60 px-3 py-2 rounded-lg flex items-center gap-1.5">
              <AlertCircle size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!currentValue.trim() || isLoggingIn}
            className="relative group overflow-hidden w-full py-4 bg-gradient-to-r from-cyan-900/90 to-blue-900/90 border-2 border-cyan-400 text-white font-black tracking-widest transition-all hover:from-cyan-700 hover:to-blue-700 hover:shadow-[0_0_28px_rgba(6,182,212,0.65)] skew-x-[-2deg] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            <LogIn size={18} />
            {isLoggingIn ? 'HYPERSPACE SYNCING...' : '登入並潛入終端'}
          </button>

          <p className="text-[11px] text-center text-gray-400 bg-black/40 py-1 rounded-full">
            以{loginMode === 'email' ? '電子信箱' : '手機號碼'}作為雲端存檔識別帳號
          </p>
        </form>

      </div>
    </div>
  );
};
