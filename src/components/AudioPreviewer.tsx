import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, ShieldCheck, Headphones, Activity } from 'lucide-react';
import { motion } from 'motion/react';

export default function AudioPreviewer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const leftOscRef = useRef<OscillatorNode | null>(null);
  const rightOscRef = useRef<OscillatorNode | null>(null);
  const leftGainRef = useRef<GainNode | null>(null);
  const rightGainRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const startPreview = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // Left Ear Carrier: 200Hz
      const leftOsc = ctx.createOscillator();
      leftOsc.type = 'sine';
      leftOsc.frequency.setValueAtTime(200, ctx.currentTime);

      const leftPanner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const leftGainNode = ctx.createGain();
      leftGainNode.gain.setValueAtTime(0.45, ctx.currentTime);

      if (leftPanner) {
        leftPanner.pan.setValueAtTime(-1, ctx.currentTime);
        leftOsc.connect(leftGainNode).connect(leftPanner).connect(masterGain);
      } else {
        leftOsc.connect(leftGainNode).connect(masterGain);
      }

      // Right Ear Carrier: 240Hz (Creates the exact 40Hz Gamma entrainment differential)
      const rightOsc = ctx.createOscillator();
      rightOsc.type = 'sine';
      rightOsc.frequency.setValueAtTime(240, ctx.currentTime);

      const rightPanner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const rightGainNode = ctx.createGain();
      rightGainNode.gain.setValueAtTime(0.45, ctx.currentTime);

      if (rightPanner) {
        rightPanner.pan.setValueAtTime(1, ctx.currentTime);
        rightOsc.connect(rightGainNode).connect(rightPanner).connect(masterGain);
      } else {
        rightOsc.connect(rightGainNode).connect(masterGain);
      }

      // Layer warm brown noise for comfortable listening
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.015 * white)) / 1.015;
        lastOut = output[i];
        output[i] *= 1.8; 
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.12, ctx.currentTime);
      noiseSource.connect(noiseGain).connect(masterGain);

      // Start all streams
      leftOsc.start();
      rightOsc.start();
      noiseSource.start();

      leftOscRef.current = leftOsc;
      rightOscRef.current = rightOsc;
      leftGainRef.current = leftGainNode;
      rightGainRef.current = rightGainNode;
      noiseSourceRef.current = noiseSource;

      setIsPlaying(true);
    } catch (e) {
      console.error('Audio preview launch failed:', e);
    }
  };

  const stopPreview = () => {
    try {
      if (leftOscRef.current) leftOscRef.current.stop();
      if (rightOscRef.current) rightOscRef.current.stop();
      if (noiseSourceRef.current) noiseSourceRef.current.stop();
      if (audioCtxRef.current) audioCtxRef.current.close();
    } catch (e) {
      console.log('Audio teardown logs cleared:', e);
    } finally {
      leftOscRef.current = null;
      rightOscRef.current = null;
      noiseSourceRef.current = null;
      audioCtxRef.current = null;
      setIsPlaying(false);
    }
  };

  const handleToggle = () => {
    if (isPlaying) {
      stopPreview();
    } else {
      startPreview();
    }
  };

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Teardown on unmount
  useEffect(() => {
    return () => {
      try {
        if (leftOscRef.current) leftOscRef.current.stop();
        if (rightOscRef.current) rightOscRef.current.stop();
        if (noiseSourceRef.current) noiseSourceRef.current.stop();
        if (audioCtxRef.current) audioCtxRef.current.close();
      } catch (_) {}
    };
  }, []);

  return (
    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#00f3ff] animate-pulse" />
          <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-white">Live Auditory Sample</h4>
        </div>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded flex items-center gap-1">
          <Headphones className="w-3 h-3" /> Use Headphones
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/40 p-3.5 rounded-lg border border-white/5">
        <button
          type="button"
          onClick={handleToggle}
          className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all ${
            isPlaying 
              ? 'bg-[#bd00ff] text-white shadow-[0_0_15px_rgba(189,0,255,0.4)] hover:scale-105' 
              : 'bg-[#00f3ff] text-black hover:bg-[#8553ff] hover:text-white hover:scale-105 shadow-[0_0_15px_rgba(0,243,255,0.2)]'
          }`}
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>

        <div className="flex-grow w-full space-y-2">
          <div className="flex justify-between text-[10px] font-mono text-gray-400">
            <span>COGNITIVE HARMONY DEMO (40Hz)</span>
            <span className={isPlaying ? 'text-[#00f3ff]' : 'text-gray-600'}>
              {isPlaying ? 'ACTIVE SYNC ENTRAINMENT' : 'MUTED'}
            </span>
          </div>

          {/* Animated Waveform Blocks */}
          <div className="h-6 flex items-center gap-1 justify-between select-none">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                animate={isPlaying ? {
                  height: [8, Math.sin(i * 0.5) * 16 + 12, 8]
                } : { height: 4 }}
                transition={{
                  duration: 0.8 + (i % 3) * 0.2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className={`w-[3px] rounded-full ${
                  isPlaying 
                    ? i % 2 === 0 ? 'bg-[#00f3ff]' : 'bg-[#bd00ff]' 
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <Volume2 className="w-3.5 h-3.5 text-gray-500" />
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full h-1 accent-[#00f3ff] bg-white/10 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Cyberpunk HUD Stats */}
      <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-mono border-t border-white/5 pt-3">
        <div className="bg-black/20 p-1.5 rounded border border-white/5">
          <div className="text-gray-500">CARRIER</div>
          <div className="text-[#00f3ff] font-bold">200 Hz / 240 Hz</div>
        </div>
        <div className="bg-black/20 p-1.5 rounded border border-white/5">
          <div className="text-gray-500">DIFFERENTIAL</div>
          <div className="text-[#bd00ff] font-bold">40 Hz (Gamma)</div>
        </div>
        <div className="bg-black/20 p-1.5 rounded border border-white/5">
          <div className="text-gray-500">WAVE SHAPE</div>
          <div className="text-white font-bold">Pure Sine + Dust</div>
        </div>
      </div>
    </div>
  );
}
