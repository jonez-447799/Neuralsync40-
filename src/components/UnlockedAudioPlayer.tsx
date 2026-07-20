import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, ShieldCheck, Headphones, RotateCcw, Sliders, Music, Radio } from 'lucide-react';
import { motion } from 'motion/react';

export default function UnlockedAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [timerCount, setTimerCount] = useState(3600); // 60 minutes
  const [activePreset, setActivePreset] = useState<'brown' | 'rain' | 'space'>('brown');
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const leftOscRef = useRef<OscillatorNode | null>(null);
  const rightOscRef = useRef<OscillatorNode | null>(null);
  const leftGainRef = useRef<GainNode | null>(null);
  const rightGainRef = useRef<GainNode | null>(null);
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<any>(null);

  // Synthesize beautiful ambient layers
  const createAmbientBuffer = (ctx: AudioContext, type: 'brown' | 'rain' | 'space') => {
    const bufferSize = 4 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      
      if (type === 'brown') {
        // High fidelity brown noise filtration
        data[i] = (lastOut + (0.018 * white)) / 1.018;
        lastOut = data[i];
        data[i] *= 2.2;
      } else if (type === 'rain') {
        // High frequency filtered patter for rain texture
        data[i] = (lastOut + (0.025 * white)) / 1.025;
        lastOut = data[i];
        data[i] *= 1.5;
        if (Math.random() > 0.998) {
          data[i] += (Math.random() * 0.3); // Rain droplet spikes
        }
      } else {
        // Slow modulating deep space drone noise
        const mod = Math.sin(6 * Math.PI * i / bufferSize);
        data[i] = (lastOut + (0.01 * white)) / 1.01;
        lastOut = data[i];
        data[i] *= (2.0 + mod * 0.5);
      }
    }
    return buffer;
  };

  const startStream = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create Master Gain with initial volume
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // 40Hz Binaural Configuration (Left: 180Hz, Right: 220Hz)
      const leftOsc = ctx.createOscillator();
      leftOsc.type = 'sine';
      leftOsc.frequency.setValueAtTime(180, ctx.currentTime);

      const leftPanner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const leftGainNode = ctx.createGain();
      leftGainNode.gain.setValueAtTime(0.5, ctx.currentTime);

      if (leftPanner) {
        leftPanner.pan.setValueAtTime(-1, ctx.currentTime);
        leftOsc.connect(leftGainNode).connect(leftPanner).connect(masterGain);
      } else {
        leftOsc.connect(leftGainNode).connect(masterGain);
      }

      const rightOsc = ctx.createOscillator();
      rightOsc.type = 'sine';
      rightOsc.frequency.setValueAtTime(220, ctx.currentTime);

      const rightPanner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const rightGainNode = ctx.createGain();
      rightGainNode.gain.setValueAtTime(0.5, ctx.currentTime);

      if (rightPanner) {
        rightPanner.pan.setValueAtTime(1, ctx.currentTime);
        rightOsc.connect(rightGainNode).connect(rightPanner).connect(masterGain);
      } else {
        rightOsc.connect(rightGainNode).connect(masterGain);
      }

      // Layer custom procedural ambient soundscape
      const ambientBuffer = createAmbientBuffer(ctx, activePreset);
      const ambientSource = ctx.createBufferSource();
      ambientSource.buffer = ambientBuffer;
      ambientSource.loop = true;

      const ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(activePreset === 'space' ? 0.08 : 0.15, ctx.currentTime);
      ambientSource.connect(ambientGain).connect(masterGain);

      // Trigger playback
      leftOsc.start();
      rightOsc.start();
      ambientSource.start();

      leftOscRef.current = leftOsc;
      rightOscRef.current = rightOsc;
      leftGainRef.current = leftGainNode;
      rightGainRef.current = rightGainNode;
      ambientSourceRef.current = ambientSource;

      setIsPlaying(true);

      // Start duration countdown timer
      intervalRef.current = setInterval(() => {
        setTimerCount(prev => {
          if (prev <= 1) {
            stopStream();
            return 3600;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (e) {
      console.error('Unlocked player execution failure:', e);
    }
  };

  const stopStream = () => {
    try {
      if (leftOscRef.current) leftOscRef.current.stop();
      if (rightOscRef.current) rightOscRef.current.stop();
      if (ambientSourceRef.current) ambientSourceRef.current.stop();
      if (audioCtxRef.current) audioCtxRef.current.close();
    } catch (e) {
      console.log('Teardown streams log:', e);
    } finally {
      leftOscRef.current = null;
      rightOscRef.current = null;
      ambientSourceRef.current = null;
      audioCtxRef.current = null;
      setIsPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopStream();
    } else {
      startStream();
    }
  };

  const handleReset = () => {
    stopStream();
    setTimerCount(3600);
  };

  // Dynamically update context properties when state shifts
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      // Hot-swap ambient backgrounds dynamically
      stopStream();
      startStream();
    }
  }, [activePreset]);

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  const progressPercent = ((3600 - timerCount) / 3600) * 100;

  return (
    <div className="bg-gradient-to-b from-cyan-950/20 to-black/40 border border-[#00f3ff]/30 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_0_30px_rgba(0,243,255,0.05)]">
      
      {/* Header and Live indicator */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400">
            High-Fi Master Streaming Protocol Active
          </h4>
        </div>
        <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded border border-white/5">
          <Headphones className="w-3 h-3 text-[#00f3ff]" /> 24-bit PCM
        </span>
      </div>

      {/* Main Console Visualizer & Waveforms */}
      <div className="relative h-28 bg-black/50 rounded-xl border border-white/5 flex items-center justify-center overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-t from-[#00f3ff]/5 to-transparent opacity-50 pointer-events-none" />
        
        {/* Continuous Dynamic Vector Waveform Grid */}
        <div className="flex items-center gap-1.5 px-6">
          {[...Array(24)].map((_, i) => {
            const delay = i * 0.08;
            const duration = 0.8 + Math.random() * 0.8;
            return (
              <motion.div
                key={i}
                animate={isPlaying ? {
                  height: [12, 54 + Math.sin(i * 0.5) * 20, 12],
                } : {
                  height: [12, 16, 12],
                }}
                transition={{
                  duration: isPlaying ? duration : 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: isPlaying ? delay : 0,
                }}
                className={`w-1 rounded-full transition-colors duration-300 ${
                  isPlaying ? 'bg-[#00f3ff]' : 'bg-gray-700'
                }`}
                style={{ height: '12px' }}
              />
            );
          })}
        </div>

        {/* Central Display overlay */}
        <div className="absolute inset-0 flex items-center justify-between px-6 pointer-events-none">
          <span className="text-[10px] font-mono text-[#00f3ff]/50 tracking-widest uppercase">L_Carrier 180Hz</span>
          <span className="text-[10px] font-mono text-[#bd00ff]/50 tracking-widest uppercase">R_Carrier 220Hz</span>
        </div>
      </div>

      {/* Timer & Progress Control Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-[#00f3ff] font-bold">{formatTime(3600 - timerCount)}</span>
          <span className="text-gray-500">60:00 Master Length</span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div 
            className="h-full bg-gradient-to-r from-[#00f3ff] to-[#bd00ff] rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Primary Control Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Play/Pause & Reset group */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlayPause}
            className={`w-12 h-12 rounded-full flex items-center justify-center text-black hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-lg ${
              isPlaying 
                ? 'bg-[#00f3ff] hover:shadow-[0_0_15px_rgba(0,243,255,0.4)]' 
                : 'bg-white hover:bg-gray-100 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)]'
            }`}
            title={isPlaying ? "Pause Stream" : "Start Master Stream"}
          >
            {isPlaying ? <Pause className="w-5.5 h-5.5 fill-black" /> : <Play className="w-5.5 h-5.5 fill-black ml-0.5" />}
          </button>

          <button
            onClick={handleReset}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white hover:scale-105 transition-all cursor-pointer"
            title="Reset Session"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Ambient preset selectors */}
        <div className="flex items-center gap-2 bg-black/30 p-1.5 rounded-xl border border-white/5">
          <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest px-2">Layer:</span>
          {(['brown', 'rain', 'space'] as const).map((preset) => (
            <button
              key={preset}
              onClick={() => setActivePreset(preset)}
              className={`px-3 py-1 text-[9px] font-mono rounded-lg uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activePreset === preset
                  ? 'bg-[#bd00ff]/10 text-[#bd00ff] border border-[#bd00ff]/30 font-bold'
                  : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Live Volume Slider */}
        <div className="flex items-center gap-2 w-full sm:w-auto bg-black/20 p-2 rounded-xl border border-white/5">
          <Volume2 className="w-4 h-4 text-gray-500" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-24 sm:w-28 accent-[#00f3ff] cursor-pointer"
          />
          <span className="text-[10px] font-mono text-gray-400 w-6 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}
