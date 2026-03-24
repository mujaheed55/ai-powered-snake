import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'DATA_STREAM_01', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'CORRUPT_SECTOR_8', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'VOID_RESONANCE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (isPlaying && audioRef.current) audioRef.current.play().catch(() => setIsPlaying(false));
  }, [trackIdx, isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.duration) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 flex flex-col sm:flex-row items-center gap-4 font-digital">
      <audio ref={audioRef} src={TRACKS[trackIdx].url} onTimeUpdate={handleTimeUpdate} onEnded={() => setTrackIdx((p) => (p + 1) % TRACKS.length)} />
      
      <div className="flex-1 flex flex-col jarring-border-alt p-2 bg-black w-full">
        <span className="text-[#ff00ff] text-[10px] sm:text-xs mb-1 glitch-text" data-text="AUDIO_DECODER_MODULE">AUDIO_DECODER_MODULE</span>
        <div className="flex justify-between items-center bg-[#050505] border border-[#00ffff] p-2">
          <span className="text-[#00ffff] text-xs sm:text-sm animate-pulse">{isPlaying ? '>> DECODING' : '|| HALTED'}</span>
          <span className="text-white text-xs sm:text-sm truncate ml-4 glitch-text" data-text={TRACKS[trackIdx].title}>{TRACKS[trackIdx].title}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto text-xs sm:text-sm">
        <button onClick={() => setTrackIdx((p) => (p - 1 + TRACKS.length) % TRACKS.length)} className="px-3 py-2 bg-black jarring-border text-[#00ffff] hover:bg-[#00ffff] hover:text-black glitch-block">PREV</button>
        <button onClick={togglePlay} className="px-4 py-2 bg-black jarring-border-alt text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black glitch-block">{isPlaying ? 'HALT' : 'EXEC'}</button>
        <button onClick={() => setTrackIdx((p) => (p + 1) % TRACKS.length)} className="px-3 py-2 bg-black jarring-border text-[#00ffff] hover:bg-[#00ffff] hover:text-black glitch-block">NEXT</button>
      </div>

      <div className="w-full sm:w-48 h-6 border-2 border-[#00ffff] bg-[#050505] relative overflow-hidden">
        <div className="absolute top-0 left-0 h-full bg-[#ff00ff] opacity-80 transition-all duration-100" style={{ width: `${progress}%` }} />
        <div className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs text-white mix-blend-difference font-mono text-lg">
          {progress.toFixed(2)}%
        </div>
      </div>
    </div>
  );
}
