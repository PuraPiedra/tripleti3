/**
 * TRIPLE V:RusT3 - Preset Library
 * Inspired by Access Virus TI2 classic sounds.
 */

import { SynthPatch, Waveform, FilterType, ArpMode } from './types';

const createPatch = (partial: Partial<SynthPatch> & { name: string }): SynthPatch => ({
  name: partial.name,
  osc1: {
    waveform: Waveform.Sawtooth,
    detune: 0,
    octave: 0,
    mix: 0.5,
    ...partial.osc1,
  },
  osc2: {
    waveform: Waveform.Sawtooth,
    detune: 0,
    octave: 0,
    mix: 0.5,
    ...partial.osc2,
  },
  filter: {
    cutoff: 2000,
    resonance: 1,
    type: FilterType.Lowpass,
    envAmount: 1000,
    ...partial.filter,
  },
  ampEnv: {
    attack: 0.01,
    decay: 0.3,
    sustain: 0.5,
    release: 0.5,
    ...partial.ampEnv,
  },
  filterEnv: {
    attack: 0.01,
    decay: 0.5,
    sustain: 0.2,
    release: 0.5,
    ...partial.filterEnv,
  },
  arp: {
    mode: ArpMode.Off,
    speed: 8,
    octaveRange: 0,
    gate: 0.7,
    swing: 0,
    ...partial.arp,
  },
  effects: {
    distortion: 0,
    chorus: 0,
    delayTime: 0.3,
    delayFeedback: 0.3,
    reverbMix: 0.2,
    ...partial.effects,
  },
});

// LEADS
const LEADS: SynthPatch[] = [
  createPatch({
    name: "LD Cygnus",
    osc1: { waveform: Waveform.Sawtooth, detune: -12, octave: 0, mix: 0.6 },
    osc2: { waveform: Waveform.Sawtooth, detune: 12, octave: 0, mix: 0.6 },
    filter: { cutoff: 4500, resonance: 2, type: FilterType.Lowpass, envAmount: 2000 },
    effects: { distortion: 0.15, chorus: 0.5, delayTime: 0.35, delayFeedback: 0.35, reverbMix: 0.3 },
  }),
  createPatch({
    name: "LD Darkstar",
    osc1: { waveform: Waveform.Square, detune: -7, octave: 0, mix: 0.5 },
    osc2: { waveform: Waveform.Sawtooth, detune: 7, octave: 0, mix: 0.5 },
    filter: { cutoff: 2800, resonance: 8, type: FilterType.Bandpass, envAmount: 1500 },
    effects: { distortion: 0.5, chorus: 0.3, delayTime: 0.25, delayFeedback: 0.4, reverbMix: 0.25 },
  }),
  createPatch({
    name: "LD Hardwired",
    osc1: { waveform: Waveform.Square, detune: -5, octave: 0, mix: 0.6 },
    osc2: { waveform: Waveform.Square, detune: 5, octave: 1, mix: 0.4 },
    filter: { cutoff: 3500, resonance: 6, type: FilterType.Lowpass, envAmount: 2500 },
    effects: { distortion: 0.7, chorus: 0.2, delayTime: 0.18, delayFeedback: 0.3, reverbMix: 0.15 },
  }),
];

// BASSES
const BASSES: SynthPatch[] = [
  createPatch({
    name: "BA Oxygen",
    osc1: { waveform: Waveform.Sawtooth, detune: 0, octave: -1, mix: 0.7 },
    osc2: { waveform: Waveform.Square, detune: 5, octave: -2, mix: 0.5 },
    filter: { cutoff: 800, resonance: 4, type: FilterType.Lowpass, envAmount: 1500 },
    effects: { distortion: 0.3, chorus: 0.1, delayTime: 0, delayFeedback: 0, reverbMix: 0.05 },
  }),
  createPatch({
    name: "BA Toxic",
    osc1: { waveform: Waveform.Sawtooth, detune: 0, octave: -1, mix: 0.8 },
    osc2: { waveform: Waveform.Square, detune: 0, octave: -1, mix: 0.3 },
    filter: { cutoff: 400, resonance: 10, type: FilterType.Lowpass, envAmount: 3000 },
    effects: { distortion: 0.5, chorus: 0, delayTime: 0, delayFeedback: 0, reverbMix: 0 },
  }),
  createPatch({
    name: "BA Reese",
    osc1: { waveform: Waveform.Sawtooth, detune: -15, octave: -1, mix: 0.5 },
    osc2: { waveform: Waveform.Sawtooth, detune: 15, octave: -1, mix: 0.5 },
    filter: { cutoff: 600, resonance: 3, type: FilterType.Lowpass, envAmount: 800 },
    effects: { distortion: 0.4, chorus: 0.2, delayTime: 0, delayFeedback: 0, reverbMix: 0.1 },
  }),
];

// PADS
const PADS: SynthPatch[] = [
  createPatch({
    name: "PD Horizon",
    osc1: { waveform: Waveform.Sawtooth, detune: -7, octave: 0, mix: 0.5 },
    osc2: { waveform: Waveform.Sawtooth, detune: 7, octave: -1, mix: 0.5 },
    filter: { cutoff: 1500, resonance: 3, type: FilterType.Lowpass, envAmount: 800 },
    ampEnv: { attack: 0.8, decay: 1.5, sustain: 0.7, release: 2.0 },
    effects: { distortion: 0.05, chorus: 0.7, delayTime: 0.4, delayFeedback: 0.35, reverbMix: 0.6 },
  }),
  createPatch({
    name: "PD Cathedral",
    osc1: { waveform: Waveform.Sawtooth, detune: -10, octave: 0, mix: 0.4 },
    osc2: { waveform: Waveform.Triangle, detune: 10, octave: 1, mix: 0.4 },
    filter: { cutoff: 2000, resonance: 2, type: FilterType.Lowpass, envAmount: 500 },
    ampEnv: { attack: 1.5, decay: 2.0, sustain: 0.8, release: 3.0 },
    effects: { distortion: 0, chorus: 0.8, delayTime: 0.5, delayFeedback: 0.5, reverbMix: 0.8 },
  }),
];

// PLUCKS
const PLUCKS: SynthPatch[] = [
  createPatch({
    name: "PL Mercury",
    osc1: { waveform: Waveform.Sawtooth, detune: 5, octave: 0, mix: 0.6 },
    osc2: { waveform: Waveform.Sawtooth, detune: -5, octave: 1, mix: 0.4 },
    filter: { cutoff: 5000, resonance: 4, type: FilterType.Lowpass, envAmount: 4000 },
    ampEnv: { attack: 0.005, decay: 0.25, sustain: 0.0, release: 0.4 },
    effects: { distortion: 0.1, chorus: 0.4, delayTime: 0.375, delayFeedback: 0.5, reverbMix: 0.35 },
  }),
  createPatch({
    name: "PL Stab",
    osc1: { waveform: Waveform.Sawtooth, detune: -8, octave: 0, mix: 0.5 },
    osc2: { waveform: Waveform.Sawtooth, detune: 8, octave: 0, mix: 0.5 },
    filter: { cutoff: 3500, resonance: 3, type: FilterType.Lowpass, envAmount: 2500 },
    ampEnv: { attack: 0.003, decay: 0.15, sustain: 0.0, release: 0.2 },
    effects: { distortion: 0.15, chorus: 0.3, delayTime: 0.25, delayFeedback: 0.4, reverbMix: 0.3 },
  }),
];

// ARPS
const ARPS: SynthPatch[] = [
  createPatch({
    name: "ARP Matrix",
    osc1: { waveform: Waveform.Sawtooth, detune: 5, octave: 0, mix: 0.6 },
    osc2: { waveform: Waveform.Sawtooth, detune: -5, octave: 1, mix: 0.4 },
    filter: { cutoff: 3000, resonance: 4, type: FilterType.Lowpass, envAmount: 2500 },
    arp: { mode: ArpMode.Up, octaveRange: 2, gate: 0.5, swing: 0, speed: 8 },
    effects: { distortion: 0.1, chorus: 0.4, delayTime: 0.375, delayFeedback: 0.5, reverbMix: 0.35 },
  }),
  createPatch({
    name: "ARP Techno",
    osc1: { waveform: Waveform.Square, detune: -3, octave: 0, mix: 0.6 },
    osc2: { waveform: Waveform.Sawtooth, detune: 3, octave: 0, mix: 0.4 },
    filter: { cutoff: 2000, resonance: 7, type: FilterType.Lowpass, envAmount: 3000 },
    arp: { mode: ArpMode.UpDown, octaveRange: 1, gate: 0.4, swing: 0.1, speed: 8 },
    effects: { distortion: 0.5, chorus: 0.2, delayTime: 0.2, delayFeedback: 0.35, reverbMix: 0.2 },
  }),
];

// SEQUENCES
const SEQUENCES: SynthPatch[] = [
  createPatch({
    name: "SQ Berlin",
    osc1: { waveform: Waveform.Sawtooth, detune: 0, octave: 0, mix: 0.7 },
    osc2: { waveform: Waveform.Square, detune: 0, octave: -1, mix: 0.3 },
    filter: { cutoff: 1500, resonance: 6, type: FilterType.Lowpass, envAmount: 2000 },
    effects: { distortion: 0.2, chorus: 0.3, delayTime: 0.375, delayFeedback: 0.45, reverbMix: 0.25 },
  }),
  createPatch({
    name: "SQ Acid",
    osc1: { waveform: Waveform.Sawtooth, detune: 0, octave: -1, mix: 0.8 },
    osc2: { waveform: Waveform.Square, detune: 0, octave: -1, mix: 0.2 },
    filter: { cutoff: 500, resonance: 12, type: FilterType.Lowpass, envAmount: 3500 },
    effects: { distortion: 0.4, chorus: 0, delayTime: 0.2, delayFeedback: 0.3, reverbMix: 0.1 },
  }),
];

// FX
const FX: SynthPatch[] = [
  createPatch({
    name: "FX Riser",
    osc1: { waveform: Waveform.Sawtooth, detune: -20, octave: 0, mix: 0.5 },
    osc2: { waveform: Waveform.Sawtooth, detune: 20, octave: 1, mix: 0.5 },
    filter: { cutoff: 200, resonance: 8, type: FilterType.Lowpass, envAmount: 5000 },
    ampEnv: { attack: 3.0, decay: 0.5, sustain: 0.8, release: 1.0 },
    effects: { distortion: 0.2, chorus: 0.6, delayTime: 0.3, delayFeedback: 0.4, reverbMix: 0.5 },
  }),
  createPatch({
    name: "FX Drone",
    osc1: { waveform: Waveform.Sawtooth, detune: -3, octave: -2, mix: 0.5 },
    osc2: { waveform: Waveform.Square, detune: 3, octave: -1, mix: 0.4 },
    filter: { cutoff: 400, resonance: 5, type: FilterType.Lowpass, envAmount: 200 },
    ampEnv: { attack: 2.0, decay: 3.0, sustain: 0.8, release: 4.0 },
    effects: { distortion: 0.3, chorus: 0.4, delayTime: 0.6, delayFeedback: 0.5, reverbMix: 0.7 },
  }),
];

// INIT
const INIT: SynthPatch[] = [
  createPatch({ name: "INIT Saw" }),
  createPatch({
    name: "INIT Square",
    osc1: { waveform: Waveform.Square, detune: 0, octave: 0, mix: 0.5 },
    osc2: { waveform: Waveform.Square, detune: 0, octave: 0, mix: 0.5 },
  }),
];

export const PRESET_CATEGORIES = {
  INIT,
  LEADS,
  BASSES,
  PADS,
  PLUCKS,
  ARPS,
  SEQUENCES,
  FX,
} as const;

export const PRESETS: SynthPatch[] = [
  ...INIT,
  ...LEADS,
  ...BASSES,
  ...PADS,
  ...PLUCKS,
  ...ARPS,
  ...SEQUENCES,
  ...FX,
];

export const PRESET_CATEGORY_NAMES = Object.keys(PRESET_CATEGORIES) as (keyof typeof PRESET_CATEGORIES)[];

export function getPresetsByCategory(category: keyof typeof PRESET_CATEGORIES): SynthPatch[] {
  return PRESET_CATEGORIES[category];
}

export function getRandomPreset(): SynthPatch {
  return PRESETS[Math.floor(Math.random() * PRESETS.length)];
}

export function getRandomPresetFromCategory(category: keyof typeof PRESET_CATEGORIES): SynthPatch {
  const presets = PRESET_CATEGORIES[category];
  return presets[Math.floor(Math.random() * presets.length)];
}

export default PRESETS;
