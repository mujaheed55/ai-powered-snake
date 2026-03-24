import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-mono overflow-hidden crt screen-tear relative">
      <div className="static-noise"></div>
      <div className="scanline"></div>
      
      <header className="relative z-10 w-full py-4 px-6 border-b-4 border-[#ff00ff] bg-black flex justify-between items-center jarring-border-alt m-2">
        <h1 className="text-sm sm:text-2xl font-digital text-[#00ffff] glitch-text uppercase tracking-widest" data-text="SYS.OP.SNAKE_PROTOCOL">
          SYS.OP.SNAKE_PROTOCOL
        </h1>
        <div className="text-[#ff00ff] font-digital text-xs sm:text-sm animate-pulse glitch-block">
          STATUS: ONLINE
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 w-full">
        <SnakeGame />
      </main>

      <div className="relative z-20 w-full bg-black jarring-border m-2">
        <MusicPlayer />
      </div>
    </div>
  );
}
