import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Flag,
  Bomb,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Code2,
  Cpu,
  Globe,
  Layers,
  Terminal,
  Zap,
  Shield,
  Sparkles,
} from 'lucide-react';
import { GameId, OsSettings } from '../../types/os';
import { osSounds } from '../../utils/sound';

interface GamesAppProps {
  settings: OsSettings;
  initialGameId?: GameId;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
}

/* =========================================================
   1. MINESWEEPER CLASSIC
========================================================= */
interface Cell {
  isMine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

const MS_CONFIGS = {
  beginner: { label: 'Beginner 9×9', rows: 9, cols: 9, mines: 10 },
  intermediate: { label: 'Classic 12×12', rows: 12, cols: 12, mines: 22 },
};

const NUM_COLORS: Record<number, string> = {
  1: 'text-blue-600 dark:text-blue-400',
  2: 'text-emerald-600 dark:text-emerald-400',
  3: 'text-rose-600 dark:text-rose-400',
  4: 'text-indigo-700 dark:text-indigo-400',
  5: 'text-amber-700 dark:text-amber-400',
  6: 'text-cyan-700 dark:text-cyan-400',
  7: 'text-slate-800 dark:text-slate-200',
  8: 'text-slate-600 dark:text-slate-400',
};

function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
}

function populateMines(board: Cell[][], mines: number, safeR: number, safeC: number): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  const next = board.map((r) => r.map((c) => ({ ...c })));
  let placed = 0;

  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (next[r][c].isMine) continue;
    if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
    next[r][c].isMine = true;
    placed++;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].isMine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && next[nr][nc].isMine) count++;
        }
      }
      next[r][c].adjacent = count;
    }
  }
  return next;
}

const MinesweeperGame: React.FC<{ soundOn: boolean; volume: number }> = ({ soundOn, volume }) => {
  const [difficulty, setDifficulty] = useState<keyof typeof MS_CONFIGS>('beginner');
  const cfg = MS_CONFIGS[difficulty];
  const [board, setBoard] = useState<Cell[][]>(() => createEmptyBoard(cfg.rows, cfg.cols));
  const [status, setStatus] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [bestTime, setBestTime] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(`harshit_os_ms_best_${difficulty}`);
      return saved ? Number(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [status]);

  const reset = useCallback(
    (nextDiff: keyof typeof MS_CONFIGS = difficulty) => {
      const c = MS_CONFIGS[nextDiff];
      setDifficulty(nextDiff);
      setBoard(createEmptyBoard(c.rows, c.cols));
      setStatus('ready');
      setSeconds(0);
      try {
        const saved = localStorage.getItem(`harshit_os_ms_best_${nextDiff}`);
        setBestTime(saved ? Number(saved) : null);
      } catch {
        setBestTime(null);
      }
    },
    [difficulty]
  );

  const flagsUsed = board.flat().filter((c) => c.flagged).length;

  const revealCell = (r: number, c: number) => {
    if (status === 'won' || status === 'lost') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    if (board[r][c].revealed || board[r][c].flagged) return;

    let working = board;
    if (status === 'ready') {
      working = populateMines(board, cfg.mines, r, c);
      setStatus('playing');
    } else {
      working = board.map((row) => row.map((cell) => ({ ...cell })));
    }

    if (working[r][c].isMine) {
      // Reveal all mines
      working.forEach((row) =>
        row.forEach((cell) => {
          if (cell.isMine) cell.revealed = true;
        })
      );
      setBoard(working);
      setStatus('lost');
      osSounds.error(soundOn, volume);
      return;
    }

    // Flood fill zeros
    const stack: [number, number][] = [[r, c]];
    while (stack.length) {
      const [cr, cc] = stack.pop()!;
      if (working[cr][cc].revealed || working[cr][cc].flagged) continue;
      working[cr][cc].revealed = true;
      if (working[cr][cc].adjacent === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (
              nr >= 0 &&
              nr < cfg.rows &&
              nc >= 0 &&
              nc < cfg.cols &&
              !working[nr][nc].revealed &&
              !working[nr][nc].isMine
            ) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }

    osSounds.click(soundOn, volume);
    setBoard(working);

    const hiddenSafe = working.flat().filter((cell) => !cell.isMine && !cell.revealed).length;
    if (hiddenSafe === 0) {
      setStatus('won');
      osSounds.win(soundOn, volume);
      const finishTime = Math.max(1, seconds);
      if (bestTime === null || finishTime < bestTime) {
        setBestTime(finishTime);
        try {
          localStorage.setItem(`harshit_os_ms_best_${difficulty}`, String(finishTime));
        } catch {}
      }
    }
  };

  const toggleFlag = (r: number, c: number) => {
    if (status === 'won' || status === 'lost' || board[r][c].revealed) return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    next[r][c].flagged = !next[r][c].flagged;
    setBoard(next);
    osSounds.point(soundOn, volume * 0.5);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(Object.keys(MS_CONFIGS) as (keyof typeof MS_CONFIGS)[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => reset(key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              difficulty === key
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-white/15'
            }`}
          >
            {MS_CONFIGS[key].label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            flagMode
              ? 'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300'
              : 'border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10'
          }`}
        >
          <Flag size={13} />
          <span>{flagMode ? 'Flag mode ON' : 'Flag mode'}</span>
        </button>
      </div>

      {/* HUD */}
      <div className="flex items-center justify-between gap-6 w-full max-w-md px-4 py-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
        <div className="flex items-center gap-1.5 font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400">
          <Bomb size={14} />
          <span>{String(Math.max(0, cfg.mines - flagsUsed)).padStart(2, '0')}</span>
        </div>

        <button
          type="button"
          onClick={() => reset(difficulty)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          <RotateCcw size={12} />
          <span>
            {status === 'won' ? 'You won! Play again' : status === 'lost' ? 'Boom! Retry' : 'Reset'}
          </span>
        </button>

        <div className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
          {String(seconds).padStart(3, '0')}s
          {bestTime !== null && (
            <span className="text-[10px] text-slate-500 dark:text-slate-400 ml-1.5">
              best {bestTime}s
            </span>
          )}
        </div>
      </div>

      {/* Board */}
      <div
        className="grid gap-1 p-2 rounded-xl bg-slate-200/80 dark:bg-slate-900/90 border border-slate-300 dark:border-white/10 shadow-inner"
        style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))` }}
      >
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => revealCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleFlag(r, c);
              }}
              aria-label={`Cell ${r + 1}, ${c + 1}`}
              className={`flex items-center justify-center font-mono font-bold text-xs rounded select-none transition-colors ${
                cfg.cols === 9 ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-6 h-6 sm:w-7 sm:h-7'
              } ${
                cell.revealed
                  ? cell.isMine
                    ? 'bg-rose-500/25 text-rose-600 dark:text-rose-400 border border-rose-500/40'
                    : 'bg-slate-100/90 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/5'
                  : 'bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 border border-slate-300/90 dark:border-slate-500/50 shadow-sm'
              }`}
            >
              {cell.revealed ? (
                cell.isMine ? (
                  <Bomb size={14} />
                ) : cell.adjacent > 0 ? (
                  <span className={NUM_COLORS[cell.adjacent]}>{cell.adjacent}</span>
                ) : null
              ) : cell.flagged ? (
                <Flag size={13} className="text-amber-500 fill-amber-500" />
              ) : null}
            </button>
          ))
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Left-click to reveal · Right-click (or toggle Flag mode) to mark mines
      </p>
    </div>
  );
};

/* =========================================================
   2. GRID SNAKE ARCADE
========================================================= */
const GRID = 18;
const TILE = 18;

const SnakeGame: React.FC<{ soundOn: boolean; volume: number }> = ({ soundOn, volume }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('harshit_os_snake_high') || 0);
    } catch {
      return 0;
    }
  });

  const snakeRef = useRef<{ x: number; y: number }[]>([{ x: 9, y: 9 }, { x: 8, y: 9 }]);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const pendingDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const foodRef = useRef<{ x: number; y: number }>({ x: 13, y: 9 });
  const scoreRef = useRef(0);

  const spawnFood = () => {
    const occupied = new Set(snakeRef.current.map((s) => `${s.x},${s.y}`));
    let fx = 0;
    let fy = 0;
    let tries = 0;
    do {
      fx = Math.floor(Math.random() * GRID);
      fy = Math.floor(Math.random() * GRID);
      tries++;
    } while (occupied.has(`${fx},${fy}`) && tries < 200);
    foodRef.current = { x: fx, y: fy };
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = GRID * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, w);

    // Subtle grid dots
    ctx.fillStyle = 'rgba(148,163,184,0.14)';
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        ctx.fillRect(x * TILE + TILE / 2 - 1, y * TILE + TILE / 2 - 1, 2, 2);
      }
    }

    // Food
    const f = foodRef.current;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(f.x * TILE + TILE / 2, f.y * TILE + TILE / 2, TILE * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    snakeRef.current.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#60a5fa' : '#2563eb';
      const pad = idx === 0 ? 1.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(seg.x * TILE + pad, seg.y * TILE + pad, TILE - pad * 2, TILE - pad * 2, 4);
      ctx.fill();
    });
  }, []);

  const startGame = () => {
    snakeRef.current = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
    dirRef.current = { x: 1, y: 0 };
    pendingDirRef.current = { x: 1, y: 0 };
    scoreRef.current = 0;
    setScore(0);
    spawnFood();
    setPhase('playing');
    draw();
  };

  const setDir = useCallback((nx: number, ny: number) => {
    if (dirRef.current.x === -nx && dirRef.current.y === -ny) return;
    pendingDirRef.current = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setDir(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setDir(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setDir(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setDir(1, 0);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPhase('paused');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, setDir]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const speed = Math.max(78, 132 - Math.floor(score / 40) * 8);
    const id = window.setInterval(() => {
      dirRef.current = pendingDirRef.current;
      const head = snakeRef.current[0];
      const next = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

      const hitWall = next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID;
      const hitSelf = snakeRef.current.some((s) => s.x === next.x && s.y === next.y);

      if (hitWall || hitSelf) {
        setPhase('gameover');
        osSounds.error(soundOn, volume);
        if (scoreRef.current > highScore) {
          setHighScore(scoreRef.current);
          try {
            localStorage.setItem('harshit_os_snake_high', String(scoreRef.current));
          } catch {}
        }
        return;
      }

      const nextSnake = [next, ...snakeRef.current];
      if (next.x === foodRef.current.x && next.y === foodRef.current.y) {
        scoreRef.current += 10;
        setScore(scoreRef.current);
        osSounds.point(soundOn, volume);
        spawnFood();
      } else {
        nextSnake.pop();
      }
      snakeRef.current = nextSnake;
      draw();
    }, speed);
    return () => window.clearInterval(id);
  }, [phase, score, highScore, soundOn, volume, draw]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-[324px] px-3 py-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
        <span className="font-mono tabular-nums font-semibold">Score {score}</span>
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">Best {highScore}</span>
        {phase === 'playing' || phase === 'paused' ? (
          <button
            type="button"
            onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/15 font-medium"
          >
            {phase === 'playing' ? <Pause size={12} /> : <Play size={12} />}
            <span>{phase === 'playing' ? 'Pause' : 'Resume'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={startGame}
            className="px-3 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] font-medium"
          >
            {phase === 'gameover' ? 'Play Again' : 'Start Game'}
          </button>
        )}
      </div>

      <div className="relative rounded-xl overflow-hidden border border-slate-300 dark:border-white/15 shadow-lg">
        <canvas ref={canvasRef} width={GRID * TILE} height={GRID * TILE} className="block" />
        {(phase === 'title' || phase === 'gameover' || phase === 'paused') && (
          <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4 text-white">
            <h3 className="text-lg font-semibold mb-1">
              {phase === 'gameover'
                ? 'Game Over'
                : phase === 'paused'
                ? 'Paused'
                : 'Grid Snake'}
            </h3>
            <p className="text-xs text-slate-300 mb-4">
              {phase === 'gameover'
                ? `Final score: ${score}`
                : 'Use Arrow keys or WASD to guide the snake.'}
            </p>
            <button
              type="button"
              onClick={() => (phase === 'paused' ? setPhase('playing') : startGame())}
              className="px-5 py-2 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              {phase === 'gameover' ? 'Play Again' : phase === 'paused' ? 'Resume' : 'Start Game'}
            </button>
          </div>
        )}
      </div>

      {/* Touch / Click D-pad */}
      <div className="grid grid-cols-3 gap-1.5 w-32">
        <div />
        <button
          type="button"
          aria-label="Up"
          onClick={() => setDir(0, -1)}
          className="h-9 flex items-center justify-center rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
        >
          <ArrowUp size={15} />
        </button>
        <div />
        <button
          type="button"
          aria-label="Left"
          onClick={() => setDir(-1, 0)}
          className="h-9 flex items-center justify-center rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
        >
          <ArrowLeft size={15} />
        </button>
        <button
          type="button"
          aria-label="Down"
          onClick={() => setDir(0, 1)}
          className="h-9 flex items-center justify-center rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
        >
          <ArrowDown size={15} />
        </button>
        <button
          type="button"
          aria-label="Right"
          onClick={() => setDir(1, 0)}
          className="h-9 flex items-center justify-center rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
        >
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};

/* =========================================================
   3. MEMORY MATCH PUZZLE
========================================================= */
const PAIR_ICONS = [
  { id: 'code', icon: Code2, color: 'text-blue-500' },
  { id: 'cpu', icon: Cpu, color: 'text-indigo-500' },
  { id: 'globe', icon: Globe, color: 'text-emerald-500' },
  { id: 'layers', icon: Layers, color: 'text-amber-500' },
  { id: 'terminal', icon: Terminal, color: 'text-cyan-500' },
  { id: 'zap', icon: Zap, color: 'text-rose-500' },
  { id: 'shield', icon: Shield, color: 'text-teal-500' },
  { id: 'spark', icon: Sparkles, color: 'text-violet-500' },
];

interface MemoryCard {
  uid: number;
  pairId: string;
  matched: boolean;
}

function makeShuffledDeck(): MemoryCard[] {
  const doubled = [...PAIR_ICONS, ...PAIR_ICONS].map((item, i) => ({
    uid: i,
    pairId: item.id,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

const MemoryGame: React.FC<{ soundOn: boolean; volume: number }> = ({ soundOn, volume }) => {
  const [deck, setDeck] = useState<MemoryCard[]>(() => makeShuffledDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const matchedCount = deck.filter((c) => c.matched).length / 2;
  const allMatched = matchedCount === PAIR_ICONS.length;

  const restart = () => {
    setDeck(makeShuffledDeck());
    setFlipped([]);
    setMoves(0);
    setLocked(false);
  };

  const handleFlip = (index: number) => {
    if (locked || flipped.includes(index) || deck[index].matched) return;
    osSounds.click(soundOn, volume);
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (deck[a].pairId === deck[b].pairId) {
        const nextDeck = deck.map((c, idx) =>
          idx === a || idx === b ? { ...c, matched: true } : c
        );
        setDeck(nextDeck);
        setFlipped([]);
        const done = nextDeck.every((c) => c.matched);
        if (done) osSounds.win(soundOn, volume);
        else osSounds.point(soundOn, volume);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-xs px-4 py-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
        <span className="font-mono tabular-nums">Pairs {matchedCount}/8</span>
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">Moves {moves}</span>
        <button
          type="button"
          onClick={restart}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/15 font-medium"
        >
          <RotateCcw size={12} />
          <span>{allMatched ? 'Play Again' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300 dark:border-white/10">
        {deck.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          const meta = PAIR_ICONS.find((p) => p.id === card.pairId)!;
          const Icon = meta.icon;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`w-16 h-16 rounded-lg flex items-center justify-center border transition-all duration-150 ${
                isOpen
                  ? card.matched
                    ? 'bg-emerald-500/15 border-emerald-500/40'
                    : 'bg-white dark:bg-slate-800 border-[var(--accent)]/50'
                  : 'bg-slate-300/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 border-slate-400/40 dark:border-white/10'
              }`}
            >
              {isOpen ? (
                <Icon size={24} className={meta.color} />
              ) : (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">?</span>
              )}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          Cleared in {moves} moves!
        </p>
      )}
    </div>
  );
};

/* =========================================================
   ARCADE GAMES HUB SHELL
========================================================= */
export const GamesApp: React.FC<GamesAppProps> = ({
  settings,
  initialGameId = 'minesweeper',
  onUpdateSettings,
}) => {
  const [activeGame, setActiveGame] = useState<GameId>(initialGameId);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5">
          {[
            { id: 'minesweeper' as GameId, label: 'Minesweeper' },
            { id: 'snake' as GameId, label: 'Grid Snake' },
            { id: 'memory' as GameId, label: 'Memory Match' },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                activeGame === g.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
        >
          {settings.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>{settings.soundEnabled ? 'Sound on' : 'Muted'}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto win-scroll p-6 flex items-start justify-center">
        {activeGame === 'minesweeper' && (
          <MinesweeperGame soundOn={settings.soundEnabled} volume={settings.volume} />
        )}
        {activeGame === 'snake' && (
          <SnakeGame soundOn={settings.soundEnabled} volume={settings.volume} />
        )}
        {activeGame === 'memory' && (
          <MemoryGame soundOn={settings.soundEnabled} volume={settings.volume} />
        )}
      </div>
    </div>
  );
};
