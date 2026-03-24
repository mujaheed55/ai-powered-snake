import React, { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const SPEED = 80;

type Point = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAME_OVER'>('IDLE');
  
  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  const dirRef = useRef<Point>({ x: 0, y: -1 });
  const nextDirRef = useRef<Point>({ x: 0, y: -1 });
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const particlesRef = useRef<Particle[]>([]);
  const shakeRef = useRef<number>(0);
  const lastMoveRef = useRef<number>(0);
  const reqRef = useRef<number>(0);

  const spawnFood = (snake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = { x: Math.floor(Math.random() * GRID_SIZE), y: Math.floor(Math.random() * GRID_SIZE) };
      if (!snake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
    }
    foodRef.current = newFood;
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < 20; i++) {
      particlesRef.current.push({
        x: x * CELL_SIZE + CELL_SIZE / 2,
        y: y * CELL_SIZE + CELL_SIZE / 2,
        vx: (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 15,
        life: 1,
        maxLife: Math.random() * 30 + 20,
        color
      });
    }
  };

  const resetGame = () => {
    snakeRef.current = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
    dirRef.current = { x: 0, y: -1 };
    nextDirRef.current = { x: 0, y: -1 };
    spawnFood(snakeRef.current);
    setScore(0);
    particlesRef.current = [];
    shakeRef.current = 0;
    setGameState('PLAYING');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') {
        if (e.key === ' ' || e.key === 'Enter') resetGame();
        return;
      }
      const dir = dirRef.current;
      if (['ArrowUp', 'w'].includes(e.key) && dir.y !== 1) nextDirRef.current = { x: 0, y: -1 };
      if (['ArrowDown', 's'].includes(e.key) && dir.y !== -1) nextDirRef.current = { x: 0, y: 1 };
      if (['ArrowLeft', 'a'].includes(e.key) && dir.x !== 1) nextDirRef.current = { x: -1, y: 0 };
      if (['ArrowRight', 'd'].includes(e.key) && dir.x !== -1) nextDirRef.current = { x: 1, y: 0 };
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = (time: number) => {
      reqRef.current = requestAnimationFrame(loop);
      
      // Update Logic
      if (gameState === 'PLAYING' && time - lastMoveRef.current > SPEED) {
        lastMoveRef.current = time;
        dirRef.current = nextDirRef.current;
        const head = snakeRef.current[0];
        const newHead = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

        // Collision
        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE || 
          newHead.y < 0 || newHead.y >= GRID_SIZE ||
          snakeRef.current.some(s => s.x === newHead.x && s.y === newHead.y)
        ) {
          setGameState('GAME_OVER');
          shakeRef.current = 30;
          spawnParticles(head.x, head.y, '#ff00ff');
          setScore(s => {
            if (s > highScore) setHighScore(s);
            return s;
          });
        } else {
          snakeRef.current.unshift(newHead);
          if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
            setScore(s => s + 10);
            shakeRef.current = 8;
            spawnParticles(newHead.x, newHead.y, '#00ffff');
            spawnFood(snakeRef.current);
          } else {
            snakeRef.current.pop();
          }
        }
      }

      // Draw Logic
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.save();
      if (shakeRef.current > 0) {
        const dx = (Math.random() - 0.5) * shakeRef.current;
        const dy = (Math.random() - 0.5) * shakeRef.current;
        ctx.translate(dx, dy);
        shakeRef.current *= 0.85;
        if (shakeRef.current < 0.5) shakeRef.current = 0;
      }

      // Grid
      ctx.strokeStyle = '#1a1a1a';
      for (let i = 0; i <= CANVAS_SIZE; i += CELL_SIZE) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, CANVAS_SIZE); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(CANVAS_SIZE, i); ctx.stroke();
      }

      // Food
      ctx.fillStyle = Math.random() > 0.1 ? '#ff00ff' : '#00ffff';
      ctx.shadowColor = '#ff00ff';
      ctx.shadowBlur = 20;
      ctx.fillRect(foodRef.current.x * CELL_SIZE + 2, foodRef.current.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);

      // Snake
      snakeRef.current.forEach((segment, i) => {
        ctx.fillStyle = i === 0 ? '#ffffff' : (i % 2 === 0 ? '#00ffff' : '#00cccc');
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = i === 0 ? 25 : 10;
        ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      });

      // Particles
      ctx.shadowBlur = 0;
      particlesRef.current.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.fillRect(p.x, p.y, Math.random() * 6, Math.random() * 6);
        if (p.life >= p.maxLife) particlesRef.current.splice(i, 1);
      });
      ctx.globalAlpha = 1;

      // Glitch overlay on game over
      if (gameState === 'GAME_OVER' && Math.random() > 0.8) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 255, 255, 0.2)' : 'rgba(255, 0, 255, 0.2)';
        ctx.fillRect(0, Math.random() * CANVAS_SIZE, CANVAS_SIZE, Math.random() * 50);
      }

      ctx.restore();
    };

    reqRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(reqRef.current);
  }, [gameState, highScore]);

  return (
    <div className="flex flex-col items-center w-full max-w-lg">
      <div className="flex justify-between w-full mb-6 px-4 font-digital text-sm sm:text-xl">
        <div className="flex flex-col">
          <span className="text-[#ff00ff] glitch-text" data-text="DATA_YIELD:">DATA_YIELD:</span>
          <span className="text-[#00ffff] glitch-text text-2xl" data-text={score}>{score}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[#ff00ff] glitch-text" data-text="MAX_YIELD:">MAX_YIELD:</span>
          <span className="text-[#00ffff] glitch-text text-2xl" data-text={highScore}>{highScore}</span>
        </div>
      </div>

      <div className="relative jarring-border bg-black p-1">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="w-full max-w-[400px] aspect-square bg-[#050505] block"
        />
        
        {gameState !== 'PLAYING' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-10 p-4">
            <h2 className="text-xl sm:text-3xl font-digital text-[#ff00ff] mb-6 glitch-text text-center leading-relaxed" data-text={gameState === 'IDLE' ? 'AWAITING_INPUT' : 'FATAL_EXCEPTION'}>
              {gameState === 'IDLE' ? 'AWAITING_INPUT' : 'FATAL_EXCEPTION'}
            </h2>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-transparent jarring-border-alt text-[#00ffff] font-digital text-sm sm:text-xl hover:bg-[#ff00ff] hover:text-black transition-colors uppercase glitch-block"
            >
              {gameState === 'IDLE' ? 'INIT_SEQUENCE' : 'REBOOT_SYSTEM'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-8 w-full max-w-[200px] sm:hidden">
        <div />
        <button className="jarring-border bg-black p-4 active:bg-[#00ffff] active:text-black text-[#00ffff] font-digital text-xs" onClick={() => dirRef.current.y !== 1 && (nextDirRef.current = { x: 0, y: -1 })}>UP</button>
        <div />
        <button className="jarring-border bg-black p-4 active:bg-[#00ffff] active:text-black text-[#00ffff] font-digital text-xs" onClick={() => dirRef.current.x !== 1 && (nextDirRef.current = { x: -1, y: 0 })}>LT</button>
        <button className="jarring-border bg-black p-4 active:bg-[#00ffff] active:text-black text-[#00ffff] font-digital text-xs" onClick={() => dirRef.current.y !== -1 && (nextDirRef.current = { x: 0, y: 1 })}>DN</button>
        <button className="jarring-border bg-black p-4 active:bg-[#00ffff] active:text-black text-[#00ffff] font-digital text-xs" onClick={() => dirRef.current.x !== -1 && (nextDirRef.current = { x: 1, y: 0 })}>RT</button>
      </div>
    </div>
  );
}
