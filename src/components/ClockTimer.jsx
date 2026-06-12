import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Maximize2, ShieldAlert } from 'lucide-react';

export default function ClockTimer({
  timerState,
  setTimerState,
  timeLeft,
  setTimeLeft,
  totalDuration,
  setTotalDuration,
  focusMinutes,
  breakMinutes,
  activeMode,
  setActiveMode,
  incrementSessions,
  toggleFullscreen
}) {
  const timerRef = useRef(null);

  // Play synthesized completion chime using Web Audio API
  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const now = ctx.currentTime;

      // Arpeggio chime: E5 -> G#5 -> B5 -> E6
      const freqs = [659.25, 830.61, 987.77, 1318.51];
      
      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.12);
        
        gain.gain.setValueAtTime(0, now + index * 0.12);
        gain.gain.linearRampToValueAtTime(0.2, now + index * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.12 + 0.6);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + index * 0.12);
        osc.stop(now + index * 0.12 + 0.7);
      });
    } catch (e) {
      console.log('Chime failed', e);
    }
  };

  // Timer Countdown Effect
  useEffect(() => {
    if (timerState === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimerState('idle');
            playChime();
            
            // Switch modes
            if (activeMode === 'focus') {
              incrementSessions(); // increment stats
              alert("Focus seansi tugadi! Yaxshi ishladingiz. Tanaffus vaqti.");
              setActiveMode('break');
              setTimeLeft(breakMinutes * 60);
              setTotalDuration(breakMinutes * 60);
            } else {
              alert("Tanaffus tugadi! Ishga qaytamiz.");
              setActiveMode('focus');
              setTimeLeft(focusMinutes * 60);
              setTotalDuration(focusMinutes * 60);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerState, activeMode, focusMinutes, breakMinutes]);

  // Handle Play / Pause
  const handleTogglePlay = () => {
    if (timerState === 'playing') {
      setTimerState('paused');
    } else {
      setTimerState('playing');
    }
  };

  // Handle Reset
  const handleReset = () => {
    setTimerState('idle');
    if (activeMode === 'focus') {
      setTimeLeft(focusMinutes * 60);
      setTotalDuration(focusMinutes * 60);
    } else if (activeMode === 'break') {
      setTimeLeft(breakMinutes * 60);
      setTotalDuration(breakMinutes * 60);
    } else {
      setTimeLeft(20 * 60); // Long Break default
      setTotalDuration(20 * 60);
    }
  };

  // Handle Skip
  const handleSkip = () => {
    setTimerState('idle');
    playChime();
    if (activeMode === 'focus') {
      incrementSessions();
      setActiveMode('break');
      setTimeLeft(breakMinutes * 60);
      setTotalDuration(breakMinutes * 60);
    } else {
      setActiveMode('focus');
      setTimeLeft(focusMinutes * 60);
      setTotalDuration(focusMinutes * 60);
    }
  };

  // Switch modes manually
  const handleModeChange = (mode) => {
    setTimerState('idle');
    setActiveMode(mode);
    if (mode === 'focus') {
      setTimeLeft(focusMinutes * 60);
      setTotalDuration(focusMinutes * 60);
    } else if (mode === 'break') {
      setTimeLeft(breakMinutes * 60);
      setTotalDuration(breakMinutes * 60);
    } else if (mode === 'long-break') {
      setTimeLeft(20 * 60);
      setTotalDuration(20 * 60);
    }
  };

  // Format Time representation
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circle progress calculations (Radius = 120, Circumference = 753.98)
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (timeLeft / totalDuration) * circumference;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
      <div className="timer-container">
        
        {/* Mode Buttons */}
        <div className="mode-selector">
          <button 
            className={`mode-btn ${activeMode === 'focus' ? 'active' : ''}`}
            onClick={() => handleModeChange('focus')}
          >
            Fokuslanish
          </button>
          <button 
            className={`mode-btn ${activeMode === 'break' ? 'active' : ''}`}
            onClick={() => handleModeChange('break')}
          >
            Qisqa Tanaffus
          </button>
          <button 
            className={`mode-btn ${activeMode === 'long-break' ? 'active' : ''}`}
            onClick={() => handleModeChange('long-break')}
          >
            Uzoq Tanaffus
          </button>
        </div>

        {/* Circular Clock Dial */}
        <div className="dial-wrapper">
          <svg className="dial-svg" viewBox="0 0 260 260">
            <circle cx="130" cy="130" r={radius} className="dial-bg" />
            <circle 
              cx="130" 
              cy="130" 
              r={radius} 
              className="dial-progress" 
              strokeDasharray={circumference}
              strokeDashoffset={isNaN(progressOffset) ? 0 : progressOffset}
            />
          </svg>

          {/* Time text centered */}
          <div className="time-display-container">
            <span className="time-val">{formatTime(timeLeft)}</span>
            <span className="time-lbl">
              {activeMode === 'focus' ? 'Fokusda' : 'Tanaffusda'}
            </span>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="controls-row">
          <button 
            className="control-btn" 
            title="Qayta boshlash"
            onClick={handleReset}
          >
            <RotateCcw size={18} />
          </button>
          
          <button 
            className="control-btn btn-primary"
            onClick={handleTogglePlay}
            title={timerState === 'playing' ? "To'xtatib turish" : "Boshlash"}
          >
            {timerState === 'playing' ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: '4px' }} />}
          </button>
          
          <button 
            className="control-btn"
            title="O'tkazib yuborish"
            onClick={handleSkip}
          >
            <SkipForward size={18} />
          </button>

          <button 
            className="control-btn"
            title="To'liq ekranda ko'rish"
            onClick={toggleFullscreen}
          >
            <Maximize2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
