import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Square, Volume2, Music, Zap, Waves, Disc, Flame, Shuffle, Library, X, ChevronRight, Radio, Layers, Sparkles } from 'lucide-react';
import { SynthPatch, DrumState, DrumType, DEFAULT_DRUM_STATE, createDefaultDrumTrack } from './types';
import { PRESETS, PRESET_CATEGORIES, PRESET_CATEGORY_NAMES, getRandomPreset, getRandomPresetFromCategory } from './presets';
import { Knob } from './components/Knob';

// ============================================================================
// SYNTH ENGINE
// ============================================================================

class SynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private voices: Map<number, { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode; filter: BiquadFilterNode }> = new Map();
  private patch: SynthPatch = PRESETS[0];

  async init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);
  }

  setPatch(patch: SynthPatch) {
    this.patch = patch;
  }

  noteOn(note: number, velocity: number = 100) {
    if (!this.ctx || !this.masterGain) return;
    
    const freq = 440 * Math.pow(2, (note - 69) / 12);
    const now = this.ctx.currentTime;
    const vel = velocity / 127;
    
    // Create oscillators
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    
    osc1.type = this.patch.osc1.waveform;
    osc1.frequency.value = freq * Math.pow(2, this.patch.osc1.octave);
    osc1.detune.value = this.patch.osc1.detune;
    
    osc2.type = this.patch.osc2.waveform;
    osc2.frequency.value = freq * Math.pow(2, this.patch.osc2.octave);
    osc2.detune.value = this.patch.osc2.detune;
    
    filter.type = this.patch.filter.type;
    filter.frequency.value = this.patch.filter.cutoff;
    filter.Q.value = this.patch.filter.resonance;
    
    // Filter envelope
    filter.frequency.setValueAtTime(this.patch.filter.cutoff, now);
    filter.frequency.linearRampToValueAtTime(
      this.patch.filter.cutoff + this.patch.filter.envAmount,
      now + this.patch.filterEnv.attack
    );
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(20, this.patch.filter.cutoff + this.patch.filter.envAmount * this.patch.filterEnv.sustain),
      now + this.patch.filterEnv.attack + this.patch.filterEnv.decay
    );
    
    // Amp envelope
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(vel * 0.3, now + this.patch.ampEnv.attack);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, vel * 0.3 * this.patch.ampEnv.sustain),
      now + this.patch.ampEnv.attack + this.patch.ampEnv.decay
    );
    
    // Connect
    const mix1 = this.ctx.createGain();
    const mix2 = this.ctx.createGain();
    mix1.gain.value = this.patch.osc1.mix;
    mix2.gain.value = this.patch.osc2.mix;
    
    osc1.connect(mix1);
    osc2.connect(mix2);
    mix1.connect(filter);
    mix2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    osc1.start(now);
    osc2.start(now);
    
    this.voices.set(note, { osc1, osc2, gain, filter });
  }

  noteOff(note: number) {
    const voice = this.voices.get(note);
    if (!voice || !this.ctx) return;
    
    const now = this.ctx.currentTime;
    const releaseTime = this.patch.ampEnv.release;
    
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.exponentialRampToValueAtTime(0.001, now + releaseTime);
    
    setTimeout(() => {
      voice.osc1.stop();
      voice.osc2.stop();
      this.voices.delete(note);
    }, releaseTime * 1000 + 50);
  }

  setMasterVolume(vol: number) {
    if (this.masterGain) {
      this.masterGain.gain.value = vol;
    }
  }
}

// ============================================================================
// DRUM ENGINE
// ============================================================================

class DrumEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  async init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;
    this.masterGain.connect(this.ctx.destination);
  }

  trigger(type: DrumType, volume: number = 0.7) {
    if (!this.ctx || !this.masterGain) return;
    
    const now = this.ctx.currentTime;
    
    switch (type) {
      case 'KICK':
        this.triggerKick(now, volume);
        break;
      case 'SNARE':
        this.triggerSnare(now, volume);
        break;
      case 'HAT':
        this.triggerHat(now, volume);
        break;
      case 'CLAP':
        this.triggerClap(now, volume);
        break;
    }
  }

  private triggerKick(time: number, vol: number) {
    if (!this.ctx || !this.masterGain) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.08);
    
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  private triggerSnare(time: number, vol: number) {
    if (!this.ctx || !this.masterGain) return;
    
    // Body
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 180;
    oscGain.gain.setValueAtTime(vol * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.2);
    
    // Noise
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    const noiseGain = this.ctx.createGain();
    const hp = this.ctx.createBiquadFilter();
    
    noise.buffer = buffer;
    hp.type = 'highpass';
    hp.frequency.value = 2000;
    noiseGain.gain.setValueAtTime(vol * 0.6, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    
    noise.connect(hp);
    hp.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(time);
  }

  private triggerHat(time: number, vol: number) {
    if (!this.ctx || !this.masterGain) return;
    
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    const hp = this.ctx.createBiquadFilter();
    const bp = this.ctx.createBiquadFilter();
    
    noise.buffer = buffer;
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    bp.type = 'bandpass';
    bp.frequency.value = 10000;
    bp.Q.value = 1;
    
    gain.gain.setValueAtTime(vol * 0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    
    noise.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
  }

  private triggerClap(time: number, vol: number) {
    if (!this.ctx || !this.masterGain) return;
    
    for (let i = 0; i < 3; i++) {
      const bufferSize = this.ctx.sampleRate * 0.02;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) data[j] = Math.random() * 2 - 1;
      
      const noise = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      
      noise.buffer = buffer;
      bp.type = 'bandpass';
      bp.frequency.value = 1200;
      bp.Q.value = 2;
      
      const burstTime = time + i * 0.01;
      gain.gain.setValueAtTime(vol * 0.5, burstTime);
      gain.gain.exponentialRampToValueAtTime(0.001, burstTime + 0.02);
      
      noise.connect(bp);
      bp.connect(gain);
      gain.connect(this.masterGain);
      noise.start(burstTime);
    }
  }

  setMasterVolume(vol: number) {
    if (this.masterGain) this.masterGain.gain.value = vol;
  }
}

// ============================================================================
// CATEGORY CONFIG
// ============================================================================

const CATEGORY_CONFIG: Record<string, { icon: React.ReactNode; color: string; description: string }> = {
  INIT: { icon: <Radio className="w-3 h-3" />, color: '#888888', description: 'Basic initialized patches' },
  LEADS: { icon: <Zap className="w-3 h-3" />, color: '#ff4400', description: 'Cutting lead sounds' },
  BASSES: { icon: <Volume2 className="w-3 h-3" />, color: '#ffcc00', description: 'Deep bass sounds' },
  PADS: { icon: <Waves className="w-3 h-3" />, color: '#66ccff', description: 'Lush evolving pads' },
  PLUCKS: { icon: <Sparkles className="w-3 h-3" />, color: '#ff66aa', description: 'Percussive pluck sounds' },
  ARPS: { icon: <Layers className="w-3 h-3" />, color: '#4ade80', description: 'Arpeggiator presets' },
  SEQUENCES: { icon: <Music className="w-3 h-3" />, color: '#a855f7', description: 'Sequencer-ready sounds' },
  FX: { icon: <Radio className="w-3 h-3" />, color: '#06b6d4', description: 'Effects & textures' },
};

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(139);
  const [currentStep, setCurrentStep] = useState(0);
  const [currentPatch, setCurrentPatch] = useState<SynthPatch>(PRESETS[0]);
  const [drumState, setDrumState] = useState<DrumState>(DEFAULT_DRUM_STATE);
  const [showBrowser, setShowBrowser] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof PRESET_CATEGORIES>('LEADS');
  const [masterVolume, setMasterVolume] = useState(0.7);
  const [audioInitialized, setAudioInitialized] = useState(false);

  const synthRef = useRef<SynthEngine | null>(null);
  const drumRef = useRef<DrumEngine | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Initialize audio on first interaction
  const initAudio = async () => {
    if (audioInitialized) return;
    
    if (!synthRef.current) {
      synthRef.current = new SynthEngine();
      await synthRef.current.init();
    }
    if (!drumRef.current) {
      drumRef.current = new DrumEngine();
      await drumRef.current.init();
    }
    setAudioInitialized(true);
  };

  // Update synth patch
  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.setPatch(currentPatch);
    }
  }, [currentPatch]);

  // Sequencer
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    const stepTime = (60 / bpm / 4) * 1000; // 16th notes
    
    intervalRef.current = window.setInterval(() => {
      setCurrentStep(prev => {
        const nextStep = (prev + 1) % 16;
        
        // Trigger drums
        if (drumRef.current && drumState.enabled) {
          const drums: DrumType[] = ['KICK', 'SNARE', 'HAT', 'CLAP'];
          drums.forEach(type => {
            if (drumState.tracks[type].steps[nextStep]) {
              drumRef.current!.trigger(type, drumState.tracks[type].vol);
            }
          });
        }
        
        return nextStep;
      });
    }, stepTime);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, bpm, drumState]);

  // Keyboard handler
  useEffect(() => {
    const keys = 'awsedftgyhujkolp;';
    const activeNotes = new Map<string, number>();
    
    const handleKeyDown = async (e: KeyboardEvent) => {
      if (e.repeat) return;
      await initAudio();
      
      const keyIndex = keys.indexOf(e.key.toLowerCase());
      if (keyIndex !== -1 && !activeNotes.has(e.key)) {
        const note = 48 + keyIndex; // C3
        activeNotes.set(e.key, note);
        synthRef.current?.noteOn(note);
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      const note = activeNotes.get(e.key);
      if (note !== undefined) {
        synthRef.current?.noteOff(note);
        activeNotes.delete(e.key);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handlePlay = async () => {
    await initAudio();
    setIsPlaying(!isPlaying);
    if (!isPlaying) setCurrentStep(0);
  };

  const toggleStep = (drum: DrumType, stepIndex: number) => {
    const newSteps = [...drumState.tracks[drum].steps];
    newSteps[stepIndex] = !newSteps[stepIndex];
    setDrumState({
      ...drumState,
      tracks: {
        ...drumState.tracks,
        [drum]: { ...drumState.tracks[drum], steps: newSteps }
      }
    });
  };

  const handlePresetSelect = (patch: SynthPatch) => {
    setCurrentPatch(patch);
    setShowBrowser(false);
  };

  const categoryConfig = CATEGORY_CONFIG[selectedCategory] || CATEGORY_CONFIG.INIT;
  const categoryPresets = PRESET_CATEGORIES[selectedCategory];

  const TRACK_CONFIG: Record<DrumType, { color: string; label: string }> = {
    KICK: { color: '#ff4400', label: 'BD' },
    SNARE: { color: '#ffcc00', label: 'SD' },
    HAT: { color: '#66ccff', label: 'HH' },
    CLAP: { color: '#ff66aa', label: 'CP' },
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#333] pb-4">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-[#ff4400] tracking-wider">
              TRIPLE V:RusT3
            </h1>
            <span className="text-[10px] text-[#666] border border-[#333] px-2 py-0.5 rounded">
              NO AI MODE
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* BPM */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[#666]">BPM</span>
              <input
                type="number"
                value={bpm}
                onChange={e => setBpm(Math.max(60, Math.min(200, parseInt(e.target.value) || 120)))}
                className="w-16 bg-[#1a1a1a] border border-[#333] rounded px-2 py-1 text-center text-sm"
              />
            </div>
            
            {/* Play/Stop */}
            <button
              onClick={handlePlay}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all
                ${isPlaying 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-[#ff4400] hover:bg-[#ff5500]'
                }
              `}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'STOP' : 'PLAY'}
            </button>
            
            {/* Master Volume */}
            <Knob
              label="MASTER"
              value={masterVolume}
              min={0}
              max={1}
              onChange={v => {
                setMasterVolume(v);
                synthRef.current?.setMasterVolume(v);
                drumRef.current?.setMasterVolume(v);
              }}
            />
          </div>
        </div>

        {/* Display */}
        <div className="w-full h-24 bg-gradient-to-b from-[#0a1520] to-[#112233] rounded-lg border-2 border-[#334455] shadow-[inset_0_0_30px_rgba(0,0,0,0.9)] p-2 flex flex-col justify-between relative overflow-hidden">
          
          {/* Scanline */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.15)_50%)] z-10 pointer-events-none bg-[length:100%_4px]"></div>
          
          {/* Header */}
          <div className="flex justify-between items-center z-20 text-[#66ccff] font-mono text-[10px] border-b border-[#66ccff]/20 pb-0.5">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#66ccff]/10 border border-[#66ccff]/30">
                <Music className="w-3 h-3" />
                <span className="font-bold">POLY SYNTH</span>
              </div>
            </div>

            <div className="flex gap-1">
              <button 
                onClick={() => setCurrentPatch(getRandomPreset())}
                className="hover:text-white flex items-center gap-1 border border-[#66ccff]/30 px-1.5 py-0.5 rounded hover:bg-[#66ccff]/10"
              >
                <Shuffle className="w-3 h-3" />
                <span>RND</span>
              </button>
              <button 
                onClick={() => setShowBrowser(!showBrowser)}
                className={`flex items-center gap-1 border px-1.5 py-0.5 rounded ${
                  showBrowser ? 'bg-[#66ccff]/20 border-[#66ccff] text-white' : 'border-[#66ccff]/30 hover:bg-[#66ccff]/10'
                }`}
              >
                <Library className="w-3 h-3" />
                <span>LIBRARY</span>
              </button>
            </div>
          </div>

          {/* Preset Browser */}
          {showBrowser && (
            <div className="absolute inset-0 bg-[#0a1218] z-40 flex flex-col">
              <div className="flex justify-between items-center px-2 py-1 border-b border-[#334455] bg-[#0d1a26]">
                <span className="text-[#66ccff] text-[10px] font-mono font-bold">PRESET LIBRARY</span>
                <button onClick={() => setShowBrowser(false)} className="text-[#666] hover:text-white p-1">
                  <X className="w-3 h-3" />
                </button>
              </div>
              
              <div className="flex flex-1 min-h-0">
                <div className="w-24 border-r border-[#334455] overflow-y-auto">
                  {PRESET_CATEGORY_NAMES.map(category => {
                    const config = CATEGORY_CONFIG[category];
                    const isSelected = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`w-full flex items-center gap-1 px-2 py-1.5 text-left text-[9px] font-mono border-l-2 ${
                          isSelected ? 'bg-[#1a2a3a]' : 'hover:bg-[#152030] border-transparent'
                        }`}
                        style={{ borderLeftColor: isSelected ? config.color : 'transparent', color: isSelected ? config.color : '#888' }}
                      >
                        {config.icon}
                        <span>{category}</span>
                      </button>
                    );
                  })}
                </div>
                
                <div className="flex-1 overflow-y-auto p-1">
                  <div className="grid grid-cols-2 gap-1">
                    {categoryPresets.map((preset, i) => (
                      <button 
                        key={i}
                        onClick={() => handlePresetSelect(preset)}
                        className="text-left text-[9px] font-mono text-[#99bbdd] hover:bg-[#66ccff]/10 hover:text-white px-1.5 py-1 rounded truncate border border-transparent hover:border-[#66ccff]/30"
                      >
                        <span className="text-[#555] mr-1">{String(i + 1).padStart(2, '0')}</span>
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="px-2 py-1 text-[8px] border-t border-[#334455] flex items-center gap-1" style={{ color: categoryConfig.color }}>
                <ChevronRight className="w-2 h-2" />
                {categoryConfig.description}
              </div>
            </div>
          )}

          {/* Patch Name */}
          <div className="z-20 flex-grow flex items-center justify-center">
            <h2 className="text-[#66ccff] font-mono text-xl font-bold uppercase tracking-widest drop-shadow-[0_0_8px_rgba(102,204,255,0.6)] animate-pulse-slow">
              {currentPatch.name}
            </h2>
          </div>
          
          {/* Status */}
          <div className="z-20 flex items-center justify-between text-[8px] text-[#555] border-t border-[#66ccff]/10 pt-0.5">
            <span>TRIPLE V:RusT3 | Press A-; for keyboard</span>
            <div className="flex items-center gap-1">
              <div className={`w-1.5 h-1.5 rounded-full ${audioInitialized ? 'bg-[#4ade80]' : 'bg-[#666]'} animate-pulse`}></div>
              <span>{audioInitialized ? 'READY' : 'CLICK TO START'}</span>
            </div>
          </div>
        </div>

        {/* Drum Machine */}
        <div className="bg-gradient-to-b from-[#1a1a1a] to-[#0d0d0d] p-4 rounded-lg border border-[#333]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <h3 className="text-[#ff4400] font-bold text-lg">РНТМ-909</h3>
              <button
                onClick={() => setDrumState({ ...drumState, kickMod: !drumState.kickMod })}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border ${
                  drumState.kickMod
                    ? 'bg-gradient-to-b from-red-600 to-red-800 border-red-500 text-white'
                    : 'bg-[#1a1a1a] border-[#444] text-[#666]'
                }`}
              >
                <Flame className={`w-3 h-3 ${drumState.kickMod ? 'animate-pulse' : ''}`} />
                KICK MOD
              </button>
            </div>
          </div>

          {/* Step Sequencer */}
          <div className="space-y-2">
            {/* Step numbers */}
            <div className="flex items-center">
              <div className="w-16 mr-2"></div>
              <div className="flex-1 grid grid-cols-16 gap-1">
                {Array(16).fill(0).map((_, i) => (
                  <div key={i} className={`text-center text-[8px] font-mono ${currentStep === i ? 'text-[#ff4400]' : i % 4 === 0 ? 'text-[#666]' : 'text-[#333]'}`}>
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>

            {/* Tracks */}
            {(['KICK', 'SNARE', 'HAT', 'CLAP'] as DrumType[]).map(type => {
              const config = TRACK_CONFIG[type];
              const track = drumState.tracks[type];
              
              return (
                <div key={type} className="flex items-center gap-2">
                  <div className="w-16 flex items-center gap-1 text-[10px] font-bold" style={{ color: config.color }}>
                    <Disc className="w-3 h-3" />
                    {config.label}
                  </div>
                  
                  <div className="flex-1 grid grid-cols-16 gap-1">
                    {track.steps.map((active, idx) => (
                      <button
                        key={idx}
                        onClick={async () => {
                          await initAudio();
                          toggleStep(type, idx);
                          if (!active) drumRef.current?.trigger(type, track.vol);
                        }}
                        className={`h-8 rounded border transition-all ${
                          active
                            ? 'border-transparent shadow-[0_0_8px_rgba(255,68,0,0.3)]'
                            : idx % 4 === 0 ? 'bg-[#2a2a2a] border-[#333]' : 'bg-[#1a1a1a] border-[#222]'
                        } ${currentStep === idx ? 'ring-1 ring-white/50' : ''}`}
                        style={{ backgroundColor: active ? config.color : undefined }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Step LEDs */}
            <div className="flex justify-center gap-1 mt-2">
              {Array(16).fill(0).map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-1 rounded-full transition-all ${
                    currentStep === i ? 'bg-[#ff4400] shadow-[0_0_6px_#ff4400]' : i % 4 === 0 ? 'bg-[#333]' : 'bg-[#222]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-[#444]">
          TRIPLE V:RusT3 | 100% Offline Synthesizer | No AI • No API • No Cost
        </div>
      </div>
    </div>
  );
}
