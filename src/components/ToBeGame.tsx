import {
  Crosshair,
  Flame,
  Gamepad2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GAME_PROMPTS } from '../data/toBeData';
import { GameDifficulty, GamePromptItem, VerbForm } from '../types/grammar';
import { soundEngine } from '../utils/sound';
import { AudioButton } from './AudioButton';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface FallingTarget {
  uid: number;
  prompt: GamePromptItem;
  xPercent: number; // 18% to 82%
  yPercent: number; // 4% to 86%
  speedPerSec: number;
}

interface LaserEffect {
  id: number;
  fromX: number; // 17, 50, or 83
  toX: number;
  toY: number;
  verb: VerbForm;
}

interface FloatingFeedback {
  id: number;
  x: number;
  y: number;
  text: string;
  isPositive: boolean;
}

interface MissedRecord {
  prompt: GamePromptItem;
  reason: string;
}

interface ToBeGameProps {
  onAnswer: (isCorrect: boolean, xpAward: number) => void;
  bestGameScore: number;
  onUpdateBestGameScore: (score: number) => void;
}

const DIFFICULTY_CONFIG: Record<
  GameDifficulty,
  { label: string; desc: string; baseSpeed: number; spawnMs: number; maxConcurrent: number }
> = {
  relaxed: {
    label: 'Relajado',
    desc: 'Ritmo suave ideal para empezar',
    baseSpeed: 6.8,
    spawnMs: 2800,
    maxConcurrent: 3,
  },
  normal: {
    label: 'Normal',
    desc: 'Velocidad equilibrada por oleadas',
    baseSpeed: 9.6,
    spawnMs: 2250,
    maxConcurrent: 4,
  },
  turbo: {
    label: 'Turbo',
    desc: 'Reflejos rápidos para expertos',
    baseSpeed: 13.2,
    spawnMs: 1700,
    maxConcurrent: 5,
  },
};

const CANNON_X: Record<VerbForm, number> = {
  am: 17,
  is: 50,
  are: 83,
};

const MAX_LIVES = 3;
const SHIELD_LINE_Y = 85;

export function ToBeGame({
  onAnswer,
  bestGameScore,
  onUpdateBestGameScore,
}: ToBeGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('normal');
  const [targets, setTargets] = useState<FallingTarget[]>([]);
  const [lockedTargetUid, setLockedTargetUid] = useState<number | null>(null);
  const [lasers, setLasers] = useState<LaserEffect[]>([]);
  const [popups, setPopups] = useState<FloatingFeedback[]>([]);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [wave, setWave] = useState(1);
  const [xpEarnedSession, setXpEarnedSession] = useState(0);
  const [lastTip, setLastTip] = useState<string | null>(null);
  const [missedList, setMissedList] = useState<MissedRecord[]>([]);
  const [arenaShake, setArenaShake] = useState(false);

  // Refs for smooth animation loop without stale closures
  const uidCounter = useRef(1);
  const lastFrameRef = useRef<number | null>(null);
  const lastSpawnRef = useRef<number>(0);
  const targetsRef = useRef<FallingTarget[]>([]);
  const livesRef = useRef(MAX_LIVES);
  const scoreRef = useRef(0);
  const waveRef = useRef(1);
  const comboRef = useRef(0);
  const difficultyRef = useRef<GameDifficulty>(difficulty);

  targetsRef.current = targets;
  livesRef.current = lives;
  scoreRef.current = score;
  waveRef.current = wave;
  comboRef.current = combo;
  difficultyRef.current = difficulty;

  const pickPromptForWave = useCallback((currentWave: number): GamePromptItem => {
    const maxTier = currentWave >= 3 ? 3 : currentWave === 2 ? 2 : 1;
    const eligible = GAME_PROMPTS.filter((p) => p.tier <= maxTier);
    return eligible[Math.floor(Math.random() * eligible.length)];
  }, []);

  const spawnTarget = useCallback(
    (now: number) => {
      const cfg = DIFFICULTY_CONFIG[difficultyRef.current];
      if (targetsRef.current.length >= cfg.maxConcurrent) return;

      const prompt = pickPromptForWave(waveRef.current);
      const laneOptions = [22, 50, 78];
      // Avoid stacking directly on top of a recently spawned card at the top
      const topOccupied = targetsRef.current
        .filter((t) => t.yPercent < 24)
        .map((t) => t.xPercent);
      const freeLanes = laneOptions.filter(
        (lane) => !topOccupied.some((occ) => Math.abs(occ - lane) < 16)
      );
      const chosenX =
        freeLanes.length > 0
          ? freeLanes[Math.floor(Math.random() * freeLanes.length)]
          : laneOptions[Math.floor(Math.random() * laneOptions.length)];

      const waveMultiplier = 1 + (waveRef.current - 1) * 0.14;
      const newTarget: FallingTarget = {
        uid: uidCounter.current++,
        prompt,
        xPercent: chosenX,
        yPercent: 4,
        speedPerSec: cfg.baseSpeed * waveMultiplier,
      };

      targetsRef.current = [...targetsRef.current, newTarget];
      setTargets(targetsRef.current);
      lastSpawnRef.current = now;
    },
    [pickPromptForWave]
  );

  const endGame = useCallback(
    (finalScore: number) => {
      setGameState('GAME_OVER');
      onUpdateBestGameScore(finalScore);
    },
    [onUpdateBestGameScore]
  );

  const startGame = useCallback(() => {
    targetsRef.current = [];
    setTargets([]);
    setLockedTargetUid(null);
    setLasers([]);
    setPopups([]);
    setScore(0);
    scoreRef.current = 0;
    setLives(MAX_LIVES);
    livesRef.current = MAX_LIVES;
    setCombo(0);
    comboRef.current = 0;
    setBestCombo(0);
    setHits(0);
    setAttempts(0);
    setWave(1);
    waveRef.current = 1;
    setXpEarnedSession(0);
    setLastTip(null);
    setMissedList([]);
    setArenaShake(false);
    lastFrameRef.current = null;
    lastSpawnRef.current = 0;
    setGameState('PLAYING');

    // Spawn first target immediately so player never waits
    window.setTimeout(() => {
      spawnTarget(performance.now());
    }, 60);
  }, [spawnTarget]);

  const addPopup = useCallback((x: number, y: number, text: string, isPositive: boolean) => {
    const id = uidCounter.current++;
    setPopups((prev) => [...prev, { id, x, y, text, isPositive }]);
    window.setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id));
    }, 650);
  }, []);

  const triggerShieldDamage = useCallback(
    (breachedTargets: FallingTarget[]) => {
      const nextLives = Math.max(0, livesRef.current - breachedTargets.length);
      livesRef.current = nextLives;
      setLives(nextLives);
      setCombo(0);
      comboRef.current = 0;
      setAttempts((a) => a + breachedTargets.length);
      setArenaShake(true);
      window.setTimeout(() => setArenaShake(false), 300);
      soundEngine.playError();
      onAnswer(false, 0);

      const first = breachedTargets[0];
      if (first) {
        setLastTip(`Se escapó: "${first.prompt.tipEs}"`);
        setMissedList((prev) => [
          ...prev,
          ...breachedTargets.map((b) => ({
            prompt: b.prompt,
            reason: 'Llegó al escudo antes de responder',
          })),
        ]);
      }

      if (nextLives <= 0) {
        endGame(scoreRef.current);
      }
    },
    [endGame, onAnswer]
  );

  // Main requestAnimationFrame loop
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
        lastSpawnRef.current = now;
      }

      const dt = Math.min(0.08, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      const cfg = DIFFICULTY_CONFIG[difficultyRef.current];
      const spawnInterval = Math.max(1050, cfg.spawnMs - (waveRef.current - 1) * 140);

      if (now - lastSpawnRef.current >= spawnInterval || targetsRef.current.length === 0) {
        spawnTarget(now);
      }

      // Advance targets
      const moved: FallingTarget[] = [];
      const breached: FallingTarget[] = [];

      for (const t of targetsRef.current) {
        const nextY = t.yPercent + t.speedPerSec * dt;
        if (nextY >= SHIELD_LINE_Y) {
          breached.push(t);
        } else {
          moved.push({ ...t, yPercent: nextY });
        }
      }

      if (breached.length > 0 || moved.length !== targetsRef.current.length || dt > 0) {
        targetsRef.current = moved;
        setTargets(moved);
      }

      if (breached.length > 0) {
        triggerShieldDamage(breached);
      }

      if (livesRef.current > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, spawnTarget, triggerShieldDamage]);

  // Determine active locked target (manual lock if still present, else lowest target)
  const activeTarget =
    targets.find((t) => t.uid === lockedTargetUid) ||
    targets.reduce<FallingTarget | null>(
      (lowest, item) => (!lowest || item.yPercent > lowest.yPercent ? item : lowest),
      null
    );

  const fireVerb = useCallback(
    (verb: VerbForm) => {
      if (gameState !== 'PLAYING') return;

      const currentList = targetsRef.current;
      const target =
        currentList.find((t) => t.uid === lockedTargetUid) ||
        currentList.reduce<FallingTarget | null>(
          (lowest, item) => (!lowest || item.yPercent > lowest.yPercent ? item : lowest),
          null
        );

      if (!target) return;

      setAttempts((a) => a + 1);

      // Visual laser beam
      const laserId = uidCounter.current++;
      setLasers((prev) => [
        ...prev,
        {
          id: laserId,
          fromX: CANNON_X[verb],
          toX: target.xPercent,
          toY: target.yPercent + 4,
          verb,
        },
      ]);
      window.setTimeout(() => {
        setLasers((prev) => prev.filter((l) => l.id !== laserId));
      }, 180);

      if (verb === target.prompt.correctVerb) {
        // Hit!
        const nextCombo = comboRef.current + 1;
        comboRef.current = nextCombo;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));

        const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 4));
        const pts = 10 * multiplier;
        const nextScore = scoreRef.current + pts;
        scoreRef.current = nextScore;
        setScore(nextScore);

        const xpGain = nextCombo >= 5 ? 15 : 10;
        setXpEarnedSession((x) => x + xpGain);

        soundEngine.playLaserHit(nextCombo);
        onAnswer(true, xpGain);
        addPopup(target.xPercent, target.yPercent, `+${pts}`, true);
        setLastTip(`¡Bien! ${target.prompt.tipEs}`);

        // Remove hit target
        const remaining = currentList.filter((t) => t.uid !== target.uid);
        targetsRef.current = remaining;
        setTargets(remaining);
        if (lockedTargetUid === target.uid) {
          setLockedTargetUid(null);
        }

        // Check wave progression every 8 hits
        setHits((prevHits) => {
          const updated = prevHits + 1;
          const nextWave = 1 + Math.floor(updated / 8);
          if (nextWave > waveRef.current) {
            waveRef.current = nextWave;
            setWave(nextWave);
            soundEngine.playWaveUp();
          }
          return updated;
        });
      } else {
        // Misfire!
        const nextLives = Math.max(0, livesRef.current - 1);
        livesRef.current = nextLives;
        setLives(nextLives);
        setCombo(0);
        comboRef.current = 0;
        setArenaShake(true);
        window.setTimeout(() => setArenaShake(false), 300);

        soundEngine.playError();
        onAnswer(false, 0);
        addPopup(target.xPercent, target.yPercent, `No era "${verb.toUpperCase()}"`, false);
        setLastTip(`Error: Elegiste "${verb.toUpperCase()}". ${target.prompt.tipEs}`);
        setMissedList((prev) => [
          ...prev,
          {
            prompt: target.prompt,
            reason: `Disparaste "${verb.toUpperCase()}" en lugar de "${target.prompt.correctVerb.toUpperCase()}"`,
          },
        ]);

        if (nextLives <= 0) {
          endGame(scoreRef.current);
        }
      }
    },
    [addPopup, endGame, gameState, lockedTargetUid, onAnswer]
  );

  // Keyboard shortcuts (1/2/3 or A/S/D + P to pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING' && gameState !== 'PAUSED') return;
      const key = e.key.toLowerCase();
      if (key === 'p' || key === 'escape') {
        e.preventDefault();
        setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        return;
      }
      if (gameState !== 'PLAYING') return;
      if (key === '1' || key === 'a') {
        e.preventDefault();
        fireVerb('am');
      } else if (key === '2' || key === 's') {
        e.preventDefault();
        fireVerb('is');
      } else if (key === '3' || key === 'd') {
        e.preventDefault();
        fireVerb('are');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fireVerb, gameState]);

  const accuracy = attempts > 0 ? Math.round((hits / attempts) * 100) : 100;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Game Title + Live HUD */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Juego Arcade · To Be Defense</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Defiende el Escudo con To Be
          </h1>
        </div>

        {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {gameState === 'PAUSED' ? (
                <>
                  <Play className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Reanudar</span>
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pausar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={startGame}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          </div>
        ) : (
          bestGameScore > 0 && (
            <p className="font-mono text-xs font-semibold text-amber-700 tabular-nums sm:text-sm">
              Récord personal: {bestGameScore} pts
            </p>
          )
        )}
      </div>

      {/* Main Game Frame */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
        {/* In-Game HUD Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/70 px-4 py-3 text-slate-100 sm:px-6">
          {/* Lives with explicit text + icons */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: MAX_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    idx < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums sm:text-sm">
              Vidas: {lives}/{MAX_LIVES}
            </span>
          </div>

          {/* Score, Wave, Combo */}
          <div className="flex items-center gap-4 font-mono text-xs font-semibold tabular-nums sm:gap-6 sm:text-sm">
            <span className="text-sky-300">Oleada {wave}</span>
            <span className="flex items-center gap-1 text-amber-400">
              <Flame className="h-4 w-4" aria-hidden="true" />
              x{combo}
            </span>
            <span className="text-white">Puntos: {score}</span>
          </div>
        </div>

        {/* TITLE MENU */}
        {gameState === 'TITLE_MENU' && (
          <div className="px-5 py-10 text-center text-white sm:px-10 sm:py-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/40">
              <Shield className="h-7 w-7" aria-hidden="true" />
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
              To Be Defense
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Las frases incompletas caen desde arriba. Dispara el cañón correcto (
              <strong className="text-sky-300">AM</strong>,{' '}
              <strong className="text-emerald-300">IS</strong> o{' '}
              <strong className="text-indigo-300">ARE</strong>) antes de que alcancen el escudo.
            </p>

            {/* Difficulty selector */}
            <div className="mx-auto mt-6 max-w-lg">
              <p className="text-xs font-semibold text-slate-400">Elige la velocidad:</p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {(['relaxed', 'normal', 'turbo'] as GameDifficulty[]).map((mode) => {
                  const cfg = DIFFICULTY_CONFIG[mode];
                  const active = difficulty === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDifficulty(mode)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'border-blue-500 bg-blue-600/20 text-white'
                          : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{cfg.label}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{cfg.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Empezar partida</span>
              </button>
              <p className="text-xs text-slate-400">
                Atajos de teclado: <span className="font-mono text-slate-300">1 / A</span> (AM) ·{' '}
                <span className="font-mono text-slate-300">2 / S</span> (IS) ·{' '}
                <span className="font-mono text-slate-300">3 / D</span> (ARE)
              </p>
            </div>
          </div>
        )}

        {/* ACTIVE 2D ARENA (PLAYING OR PAUSED) */}
        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <div>
            {/* Arena Stage */}
            <div
              className={`relative h-[380px] w-full overflow-hidden bg-slate-900 sm:h-[430px] ${
                arenaShake ? 'animate-shake' : ''
              }`}
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            >
              {/* SVG Laser Beams Layer */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {lasers.map((laser) => {
                  const strokeColor =
                    laser.verb === 'am'
                      ? '#38BDF8'
                      : laser.verb === 'is'
                        ? '#34D399'
                        : '#818CF8';
                  return (
                    <line
                      key={laser.id}
                      x1={laser.fromX}
                      y1={96}
                      x2={laser.toX}
                      y2={laser.toY}
                      stroke={strokeColor}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>

              {/* Falling Subject Bubbles */}
              {targets.map((target) => {
                const isLocked = activeTarget?.uid === target.uid;
                const isDanger = target.yPercent > 66;
                return (
                  <button
                    key={target.uid}
                    type="button"
                    onClick={() => setLockedTargetUid(target.uid)}
                    style={{
                      left: `${target.xPercent}%`,
                      top: `${target.yPercent}%`,
                      transform: 'translate(-50%, 0)',
                    }}
                    className={`absolute z-10 min-w-[165px] max-w-[230px] rounded-xl border px-3.5 py-2.5 text-center shadow-md transition-colors sm:min-w-[195px] ${
                      isLocked
                        ? isDanger
                          ? 'border-rose-400 bg-white ring-2 ring-rose-500/70'
                          : 'border-amber-400 bg-white ring-2 ring-amber-400/70'
                        : 'border-slate-300 bg-white/95 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      {isLocked && (
                        <Crosshair
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isDanger ? 'text-rose-600' : 'text-amber-600'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <p className="font-display text-sm font-bold text-slate-900 sm:text-base">
                        {target.prompt.beforeBlank && <span>{target.prompt.beforeBlank} </span>}
                        <span className="inline-block rounded bg-slate-100 px-1.5 font-mono text-blue-700">
                          ___
                        </span>
                        <span> {target.prompt.afterBlank}</span>
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {target.prompt.translationEs}
                    </p>
                  </button>
                );
              })}

              {/* Floating Score Popups */}
              {popups.map((p) => (
                <div
                  key={p.id}
                  style={{
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`pointer-events-none absolute z-20 font-mono text-sm font-bold ${
                    p.isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {p.text}
                </div>
              ))}

              {/* Defense Shield Line */}
              <div
                style={{ top: `${SHIELD_LINE_Y}%` }}
                className="pointer-events-none absolute inset-x-0 flex items-center"
              >
                <div className="h-0.5 w-full bg-gradient-to-r from-sky-500/50 via-blue-400 to-indigo-500/50" />
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center">
                <span className="text-[11px] font-medium tracking-wide text-slate-400">
                  Línea del Escudo — responde antes de que lleguen aquí
                </span>
              </div>

              {/* Pause Overlay */}
              {gameState === 'PAUSED' && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center backdrop-blur-xs">
                  <p className="font-display text-2xl font-extrabold text-white">Juego en pausa</p>
                  <button
                    type="button"
                    onClick={() => setGameState('PLAYING')}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>Continuar</span>
                  </button>
                </div>
              )}
            </div>

            {/* 3 Verb Cannons / Launcher Buttons */}
            <div className="border-t border-slate-800 bg-slate-950 p-4 sm:px-6">
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => fireVerb('am')}
                  className="group flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 border-sky-500/60 bg-sky-600/20 px-3 py-2.5 text-white transition-all duration-100 hover:border-sky-400 hover:bg-sky-600/35 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <span className="font-display text-xl font-extrabold text-sky-300 sm:text-2xl">
                    AM
                  </span>
                  <span className="text-[11px] font-medium text-slate-300">
                    I · Tecla 1 / A
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fireVerb('is')}
                  className="group flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 border-emerald-500/60 bg-emerald-600/20 px-3 py-2.5 text-white transition-all duration-100 hover:border-emerald-400 hover:bg-emerald-600/35 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span className="font-display text-xl font-extrabold text-emerald-300 sm:text-2xl">
                    IS
                  </span>
                  <span className="text-[11px] font-medium text-slate-300">
                    He / She / It · 2 / S
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fireVerb('are')}
                  className="group flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 border-indigo-500/60 bg-indigo-600/20 px-3 py-2.5 text-white transition-all duration-100 hover:border-indigo-400 hover:bg-indigo-600/35 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span className="font-display text-xl font-extrabold text-indigo-300 sm:text-2xl">
                    ARE
                  </span>
                  <span className="text-[11px] font-medium text-slate-300">
                    You / We / They · 3 / D
                  </span>
                </button>
              </div>

              {/* Micro grammar tip bar */}
              <div className="mt-3 min-h-[20px] text-center text-xs text-slate-300">
                {lastTip ? (
                  <span>{lastTip}</span>
                ) : (
                  <span className="text-slate-400">
                    Consejo: Toca el cañón correcto para destruir la frase resaltada.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER SUMMARY */}
        {gameState === 'GAME_OVER' && (
          <div className="bg-white p-6 text-slate-900 sm:p-10">
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Trophy className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                ¡Partida terminada!
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Alcanzaste la <strong className="text-slate-900">Oleada {wave}</strong> y ganaste{' '}
                <strong className="font-mono text-blue-700">+{xpEarnedSession} XP</strong>.
              </p>

              <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono tabular-nums sm:grid-cols-4">
                <div>
                  <p className="text-2xl font-bold text-slate-900">{score}</p>
                  <p className="font-sans text-xs font-medium text-slate-500">Puntos</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-700">{hits}</p>
                  <p className="font-sans text-xs font-medium text-slate-500">Aciertos</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-amber-600">x{bestCombo}</p>
                  <p className="font-sans text-xs font-medium text-slate-500">Mejor combo</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-700">{accuracy}%</p>
                  <p className="font-sans text-xs font-medium text-slate-500">Precisión</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Jugar de nuevo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGameState('TITLE_MENU')}
                  className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cambiar dificultad
                </button>
              </div>
            </div>

            {missedList.length > 0 && (
              <div className="mx-auto mt-8 max-w-2xl border-t border-slate-200 pt-6">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Frases para repasar ({missedList.length})
                </h3>
                <div className="mt-3 space-y-2.5">
                  {missedList.slice(0, 6).map((item, idx) => {
                    const completed = `${
                      item.prompt.beforeBlank ? `${item.prompt.beforeBlank} ` : ''
                    }${item.prompt.correctVerb} ${item.prompt.afterBlank}`.trim();

                    return (
                      <div
                        key={`${item.prompt.id}-${idx}`}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{completed}</p>
                          <p className="text-xs text-slate-600">
                            {item.reason} · {item.prompt.tipEs}
                          </p>
                        </div>
                        <AudioButton text={completed} compact label="Escuchar frase correcta" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
