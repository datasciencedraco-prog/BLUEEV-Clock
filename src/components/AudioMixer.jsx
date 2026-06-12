import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, CloudRain, Wind, TreePine, Music4, Waves } from 'lucide-react';

export default function AudioMixer({ masterVolume, setMasterVolume }) {
  const [channels, setChannels] = useState({
    whiteNoise: { active: false, volume: 0.5, name: 'White Noise', icon: Wind },
    rain: { active: false, volume: 0.4, name: 'Cozy Rain', icon: CloudRain },
    ocean: { active: false, volume: 0.3, name: 'Ocean Waves', icon: Waves },
    birds: { active: false, volume: 0.3, name: 'Forest Birds', icon: TreePine },
    lofi: { active: false, volume: 0.2, name: 'Lo-Fi Beats', icon: Music4 }
  });

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const channelNodesRef = useRef({});
  const sequencerIntervalRef = useRef(null);
  const birdIntervalRef = useRef(null);
  const waveLFORef = useRef(null);

  // Initialize Audio Context on user interaction
  const initAudio = () => {
    if (audioCtxRef.current) return;
    
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(masterVolume, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    // Create gain nodes for each channel
    Object.keys(channels).forEach(ch => {
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime); // start silent
      gainNode.connect(masterGain);
      channelNodesRef.current[ch] = {
        gainNode: gainNode,
        sourceNodes: [] // keep track to stop
      };
    });
  };

  // Update master volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.linearRampToValueAtTime(
        masterVolume, 
        audioCtxRef.current.currentTime + 0.1
      );
    }
  }, [masterVolume]);

  // Noise buffers helper
  const createNoiseBuffer = (type) => {
    const ctx = audioCtxRef.current;
    const bufferSize = ctx.sampleRate * 2; // 2 seconds
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        data[i] = white;
      } else if (type === 'pink') {
        // Pink noise approximation
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // compensation
      } else if (type === 'brown') {
        // Brown noise: cumulative sum
        data[i] = (lastOut + (0.02 * white)) / 1.01;
        lastOut = data[i];
        data[i] *= 5.0; // compensation
      }
    }
    return buffer;
  };

  // Sound Synthesizers
  const startWhiteNoise = () => {
    const ctx = audioCtxRef.current;
    const gain = channelNodesRef.current.whiteNoise.gainNode;
    
    const buffer = createNoiseBuffer('white');
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    
    // Add low-pass filter to make white noise less harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    source.start();

    channelNodesRef.current.whiteNoise.sourceNodes.push(source);
    gain.gain.linearRampToValueAtTime(channels.whiteNoise.volume, ctx.currentTime + 0.5);
  };

  const startRain = () => {
    const ctx = audioCtxRef.current;
    const gain = channelNodesRef.current.rain.gainNode;

    // Rain rumble: brown noise through lowpass
    const brownBuffer = createNoiseBuffer('brown');
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = brownBuffer;
    rumbleSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);

    rumbleSource.connect(filter);
    filter.connect(gain);
    rumbleSource.start();
    channelNodesRef.current.rain.sourceNodes.push(rumbleSource);

    // Crackle generator: occasional tiny random ticks
    const crackleInterval = setInterval(() => {
      if (!channels.rain.active || ctx.state === 'suspended') return;
      if (Math.random() > 0.4) {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(Math.random() * 1000 + 1000, ctx.currentTime);
        
        oscGain.gain.setValueAtTime(0, ctx.currentTime);
        oscGain.gain.linearRampToValueAtTime(Math.random() * 0.04 + 0.01, ctx.currentTime + 0.002);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + Math.random() * 0.03 + 0.01);

        osc.connect(oscGain);
        oscGain.connect(gain);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    }, 80);

    // Save timer ID to clear later
    channelNodesRef.current.rain.timerId = crackleInterval;
    gain.gain.linearRampToValueAtTime(channels.rain.volume, ctx.currentTime + 0.5);
  };

  const startOcean = () => {
    const ctx = audioCtxRef.current;
    const gain = channelNodesRef.current.ocean.gainNode;

    const pinkBuffer = createNoiseBuffer('pink');
    const source = ctx.createBufferSource();
    source.buffer = pinkBuffer;
    source.loop = true;

    // Filter to shape waves
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, ctx.currentTime);

    // Gain node for wave modulation
    const waveModGain = ctx.createGain();
    waveModGain.gain.setValueAtTime(0.3, ctx.currentTime);

    source.connect(filter);
    filter.connect(waveModGain);
    waveModGain.connect(gain);
    source.start();
    channelNodesRef.current.ocean.sourceNodes.push(source);

    // Simulate LFO for wave swelling
    let waveTime = 0;
    const interval = setInterval(() => {
      if (!channels.ocean.active || ctx.state === 'suspended') return;
      waveTime += 0.1;
      // Oscillate waves every ~6 seconds
      const lfoVal = (Math.sin(waveTime * (Math.PI / 3)) + 1) / 2; // 0 to 1
      const currentVol = channels.ocean.volume * (0.2 + lfoVal * 0.8);
      gain.gain.linearRampToValueAtTime(currentVol, ctx.currentTime + 0.1);
      
      // Modulate filter frequency to make waves sound dynamic
      filter.frequency.linearRampToValueAtTime(250 + lfoVal * 250, ctx.currentTime + 0.1);
    }, 100);

    channelNodesRef.current.ocean.timerId = interval;
  };

  const triggerBirdChirp = () => {
    const ctx = audioCtxRef.current;
    const gain = channelNodesRef.current.birds.gainNode;
    if (ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const numChirps = Math.floor(Math.random() * 3) + 2;
    let startTime = now;

    for (let i = 0; i < numChirps; i++) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      
      osc.type = 'sine';
      
      // Chirping frequency sweep
      const startFreq = Math.random() * 800 + 1500;
      const endFreq = startFreq + Math.random() * 1000 + 500;
      const duration = Math.random() * 0.08 + 0.04;

      osc.frequency.setValueAtTime(startFreq, startTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

      oscGain.gain.setValueAtTime(0, startTime);
      oscGain.gain.linearRampToValueAtTime(0.04, startTime + 0.005);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(oscGain);
      oscGain.connect(gain);
      osc.start(startTime);
      osc.stop(startTime + duration);

      startTime += duration + Math.random() * 0.05 + 0.05;
    }
  };

  const startBirds = () => {
    const gain = channelNodesRef.current.birds.gainNode;
    gain.gain.linearRampToValueAtTime(channels.birds.volume, audioCtxRef.current.currentTime + 0.2);

    triggerBirdChirp();
    const interval = setInterval(() => {
      if (Math.random() > 0.4) {
        triggerBirdChirp();
      }
    }, 4500);

    birdIntervalRef.current = interval;
  };

  // Synthesized Lofi Beat Generator
  const playLofiSynthNotes = (ctx, gainNode, chord, time) => {
    // Rhodes piano simulation: triangle wave filtered
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      // Mellow rhodes frequency
      filter.frequency.setValueAtTime(500, time);

      noteGain.gain.setValueAtTime(0, time);
      noteGain.gain.linearRampToValueAtTime(0.06, time + 0.05);
      // Nice long release
      noteGain.gain.exponentialRampToValueAtTime(0.0001, time + 2.2);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(gainNode);

      osc.start(time);
      osc.stop(time + 2.5);
    });
  };

  const playLofiDrum = (ctx, gainNode, type, time) => {
    if (type === 'kick') {
      const osc = ctx.createOscillator();
      const drumGain = ctx.createGain();
      osc.frequency.setValueAtTime(120, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + 0.08);

      drumGain.gain.setValueAtTime(0.18, time);
      drumGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

      osc.connect(drumGain);
      drumGain.connect(gainNode);
      osc.start(time);
      osc.stop(time + 0.25);
    } 
    else if (type === 'snare') {
      // White noise burst
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, time);

      const drumGain = ctx.createGain();
      drumGain.gain.setValueAtTime(0.05, time);
      drumGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

      source.connect(filter);
      filter.connect(drumGain);
      drumGain.connect(gainNode);
      source.start(time);
      source.stop(time + 0.2);
    }
    else if (type === 'hat') {
      const bufferSize = ctx.sampleRate * 0.03;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7000, time);

      const drumGain = ctx.createGain();
      drumGain.gain.setValueAtTime(0.015, time);
      drumGain.gain.exponentialRampToValueAtTime(0.001, time + 0.025);

      source.connect(filter);
      filter.connect(drumGain);
      drumGain.connect(gainNode);
      source.start(time);
      source.stop(time + 0.05);
    }
  };

  const startLofi = () => {
    const ctx = audioCtxRef.current;
    const gain = channelNodesRef.current.lofi.gainNode;
    gain.gain.linearRampToValueAtTime(channels.lofi.volume, ctx.currentTime + 0.2);

    // 80 BPM -> 4 beats per measure -> 1 beat = 0.75 seconds -> 16th note = 0.1875 seconds
    const stepDuration = 0.375; // 8th note steps
    let stepCount = 0;
    
    // Jazz Chords: A minor 7, D dominant 9, G major 7, C major 7
    // Frequencies:
    const chords = [
      [110, 220, 261.63, 329.63, 392.00], // Am7 (A2, A3, C4, E4, G4)
      [116.54, 220, 277.18, 329.63, 392.00], // D9 (A#2, A3, C#4, E4, G4) approx
      [98, 196, 246.94, 293.66, 392.00],  // Gmaj7 (G2, G3, B3, D4, G4)
      [130.81, 261.63, 329.63, 392.00, 493.88] // Cmaj7 (C3, C4, E4, G4, B4)
    ];

    const scheduler = () => {
      const now = ctx.currentTime;
      
      // Hihat on every step (except random ones)
      if (stepCount % 2 === 0 || Math.random() > 0.5) {
        playLofiDrum(ctx, gain, 'hat', now);
      }

      // Kick drum on 1 and 3 (beat step 0 and 8 in 16 steps)
      if (stepCount === 0 || stepCount === 6) {
        playLofiDrum(ctx, gain, 'kick', now);
      }

      // Snare on 2 and 4 (beat step 4 and 12 in 16 steps)
      if (stepCount === 4 || stepCount === 12) {
        playLofiDrum(ctx, gain, 'snare', now);
      }

      // Play Rhodes chords at step 0 (chords cycle)
      if (stepCount === 0) {
        const chordIdx = Math.floor(stepCount / 16) % chords.length;
        playLofiSynthNotes(ctx, gain, chords[chordIdx], now);
      } else if (stepCount === 8) {
        const chordIdx = (Math.floor(stepCount / 16) + 1) % chords.length;
        playLofiSynthNotes(ctx, gain, chords[chordIdx], now);
      }

      stepCount = (stepCount + 1) % 16;
    };

    // run scheduler
    sequencerIntervalRef.current = setInterval(scheduler, stepDuration * 1000);
  };

  // Helper to stop a channel
  const stopChannel = (ch) => {
    const nodeData = channelNodesRef.current[ch];
    if (!nodeData) return;

    // Fade out volume
    if (audioCtxRef.current) {
      nodeData.gainNode.gain.linearRampToValueAtTime(0, audioCtxRef.current.currentTime + 0.3);
    }

    // Stop source nodes after fade-out
    setTimeout(() => {
      nodeData.sourceNodes.forEach(node => {
        try { node.stop(); } catch(e) {}
      });
      nodeData.sourceNodes = [];
    }, 400);

    // Clear timers
    if (ch === 'rain' && nodeData.timerId) {
      clearInterval(nodeData.timerId);
      nodeData.timerId = null;
    }
    if (ch === 'ocean' && nodeData.timerId) {
      clearInterval(nodeData.timerId);
      nodeData.timerId = null;
    }
    if (ch === 'birds' && birdIntervalRef.current) {
      clearInterval(birdIntervalRef.current);
      birdIntervalRef.current = null;
    }
    if (ch === 'lofi' && sequencerIntervalRef.current) {
      clearInterval(sequencerIntervalRef.current);
      sequencerIntervalRef.current = null;
    }
  };

  // Toggle channel
  const toggleChannel = (ch) => {
    initAudio();
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const nextActive = !channels[ch].active;
    
    setChannels(prev => ({
      ...prev,
      [ch]: { ...prev[ch], active: nextActive }
    }));

    if (nextActive) {
      if (ch === 'whiteNoise') startWhiteNoise();
      if (ch === 'rain') startRain();
      if (ch === 'ocean') startOcean();
      if (ch === 'birds') startBirds();
      if (ch === 'lofi') startLofi();
    } else {
      stopChannel(ch);
    }
  };

  // Change individual volume
  const handleVolumeChange = (ch, vol) => {
    setChannels(prev => ({
      ...prev,
      [ch]: { ...prev[ch], volume: vol }
    }));

    if (channels[ch].active && channelNodesRef.current[ch] && audioCtxRef.current) {
      channelNodesRef.current[ch].gainNode.gain.linearRampToValueAtTime(
        vol, 
        audioCtxRef.current.currentTime + 0.1
      );
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      Object.keys(channels).forEach(ch => {
        stopChannel(ch);
      });
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="glass-card">
      <div className="section-title">
        <Volume2 size={18} />
        Unumdorlik Audio Muhiti
      </div>
      
      <div className="audio-mixer">
        <div className="mixer-header">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Fonda Ambient Mikser</span>
          <div className="master-vol">
            {masterVolume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={masterVolume} 
              onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
            />
          </div>
        </div>

        <div className="audio-channels">
          {Object.entries(channels).map(([key, val]) => {
            const Icon = val.icon;
            return (
              <div 
                key={key} 
                className={`audio-channel-card ${val.active ? 'active' : ''}`}
              >
                <div className="channel-info">
                  <span className="channel-title">
                    <Icon size={16} />
                    {val.name}
                  </span>
                  <button 
                    className="sound-toggle-btn"
                    onClick={() => toggleChannel(key)}
                  >
                    {val.active ? (
                      <div className="visualizer-container">
                        <div className="vis-bar"></div>
                        <div className="vis-bar"></div>
                        <div className="vis-bar"></div>
                        <div className="vis-bar"></div>
                      </div>
                    ) : (
                      <VolumeX size={16} />
                    )}
                  </button>
                </div>
                
                <div className="channel-volume">
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.05"
                    value={val.volume} 
                    disabled={!val.active}
                    onChange={(e) => handleVolumeChange(key, parseFloat(e.target.value))}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
