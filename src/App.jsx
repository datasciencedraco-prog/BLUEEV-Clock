import React, { useState, useEffect } from 'react';
import { 
  Tv, 
  Settings as SettingsIcon, 
  BarChart3, 
  BrainCircuit, 
  Clock, 
  Sparkles, 
  Award,
  Smartphone,
  Eye,
  EyeOff
} from 'lucide-react';
import LiveWallpaper from './components/LiveWallpaper';
import ClockTimer from './components/ClockTimer';
import AudioMixer from './components/AudioMixer';
import SmartHomeSync from './components/SmartHomeSync';
import AIFocusCoach from './components/AIFocusCoach';
import StatsDashboard from './components/StatsDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState('desktop'); // 'desktop', 'stats', 'coach', 'settings'
  const [activeTheme, setActiveTheme] = useState('classic-blueev');
  const [isAdaptive, setIsAdaptive] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hideWallpaper, setHideWallpaper] = useState(false);

  // Timer States
  const [focusMinutes, setFocusMinutes] = useState(50);
  const [breakMinutes, setBreakMinutes] = useState(10);
  const [timeLeft, setTimeLeft] = useState(50 * 60);
  const [totalDuration, setTotalDuration] = useState(50 * 60);
  const [timerState, setTimerState] = useState('idle'); // 'idle', 'playing', 'paused'
  const [activeMode, setActiveMode] = useState('focus'); // 'focus', 'break', 'long-break'

  // Stats States
  const [totalSessions, setTotalSessions] = useState(0);

  // Audio Mixer state
  const [masterVolume, setMasterVolume] = useState(0.5);

  // Adaptive Theme Logic: Automatically update theme based on current time
  useEffect(() => {
    if (!isAdaptive) return;

    const updateThemeByTime = () => {
      const hours = new Date().getHours();
      if (hours >= 6 && hours < 12) {
        setActiveTheme('morning');
      } else if (hours >= 12 && hours < 18) {
        setActiveTheme('afternoon');
      } else if (hours >= 18 && hours < 22) {
        setActiveTheme('evening');
      } else {
        setActiveTheme('night');
      }
    };

    updateThemeByTime();
    const interval = setInterval(updateThemeByTime, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [isAdaptive]);

  // Sync timeLeft when focusMinutes or breakMinutes changes if idle
  useEffect(() => {
    if (timerState === 'idle') {
      if (activeMode === 'focus') {
        setTimeLeft(focusMinutes * 60);
        setTotalDuration(focusMinutes * 60);
      } else if (activeMode === 'break') {
        setTimeLeft(breakMinutes * 60);
        setTotalDuration(breakMinutes * 60);
      }
    }
  }, [focusMinutes, breakMinutes, activeMode, timerState]);

  const handleSetFocusMinutes = (mins) => {
    setFocusMinutes(mins);
    if (timerState === 'idle' && activeMode === 'focus') {
      setTimeLeft(mins * 60);
      setTotalDuration(mins * 60);
    }
  };

  const handleSetBreakMinutes = (mins) => {
    setBreakMinutes(mins);
    if (timerState === 'idle' && activeMode === 'break') {
      setTimeLeft(mins * 60);
      setTotalDuration(mins * 60);
    }
  };

  const incrementSessions = () => {
    setTotalSessions(prev => prev + 1);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !isFullscreen);
  };

  return (
    <div className="app-wrapper" data-theme={activeTheme}>
      
      {/* Live wallpaper canvas */}
      {!hideWallpaper && (
        <LiveWallpaper activeTheme={activeTheme} isBreakMode={activeMode !== 'focus'} />
      )}

      {/* Radial Background Gradients (CSS backup) */}
      <div className="bg-radial-glow" />

      {/* --- Fullscreen overlay mode --- */}
      {isFullscreen && (
        <div className="fullscreen-overlay">
          {!hideWallpaper && (
            <LiveWallpaper activeTheme={activeTheme} isBreakMode={activeMode !== 'focus'} />
          )}
          <button className="exit-focus-btn" onClick={toggleFullscreen}>
            Ish stoliga qaytish
          </button>
          
          <ClockTimer 
            timerState={timerState}
            setTimerState={setTimerState}
            timeLeft={timeLeft}
            setTimeLeft={setTimeLeft}
            totalDuration={totalDuration}
            setTotalDuration={setTotalDuration}
            focusMinutes={focusMinutes}
            breakMinutes={breakMinutes}
            activeMode={activeMode}
            setActiveMode={setActiveMode}
            incrementSessions={incrementSessions}
            toggleFullscreen={toggleFullscreen}
          />
          
          <div className="fullscreen-tip">
            "Chuqur diqqat seansida chalg'imang. Har bir soniya unumdorligingiz uchun muhim."
          </div>
        </div>
      )}

      {/* --- Header / Navigation --- */}
      <header className="app-header">
        <div className="logo">
          <Clock className="logo-icon" />
          <span className="logo-text">Blueev Clock</span>
          <span className="logo-badge">V1.0</span>
        </div>

        <nav className="nav-tabs">
          <button 
            className={`nav-tab-btn ${activeTab === 'desktop' ? 'active' : ''}`}
            onClick={() => setActiveTab('desktop')}
          >
            <Tv className="tab-icon" size={16} />
            Ish Stoli
          </button>
          
          <button 
            className={`nav-tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <BarChart3 className="tab-icon" size={16} />
            Tahlil
          </button>

          <button 
            className={`nav-tab-btn ${activeTab === 'coach' ? 'active' : ''}`}
            onClick={() => setActiveTab('coach')}
          >
            <BrainCircuit className="tab-icon" size={16} />
            AI Coach
          </button>

          <button 
            className={`nav-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon className="tab-icon" size={16} />
            Sozlamalar
          </button>
        </nav>

        <div className="header-right">
          <button 
            className="control-btn"
            style={{ width: '38px', height: '38px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}
            onClick={() => setHideWallpaper(!hideWallpaper)}
            title={hideWallpaper ? "Animatsiyani yoqish" : "Animatsiyani o'chirish"}
          >
            {hideWallpaper ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Tursunpo'lat A.</span>
            <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>Premium a'zo</span>
          </div>
        </div>
      </header>

      {/* --- Main Dashboard Grid --- */}
      <main className="dashboard-grid">
        
        {/* VIEW: DESKTOP DASHBOARD */}
        {activeTab === 'desktop' && (
          <>
            <div className="left-column">
              <ClockTimer 
                timerState={timerState}
                setTimerState={setTimerState}
                timeLeft={timeLeft}
                setTimeLeft={setTimeLeft}
                totalDuration={totalDuration}
                setTotalDuration={setTotalDuration}
                focusMinutes={focusMinutes}
                breakMinutes={breakMinutes}
                activeMode={activeMode}
                setActiveMode={setActiveMode}
                incrementSessions={incrementSessions}
                toggleFullscreen={toggleFullscreen}
              />
            </div>

            <div className="right-column">
              <AudioMixer 
                masterVolume={masterVolume} 
                setMasterVolume={setMasterVolume} 
              />
              
              <SmartHomeSync 
                timerState={timerState} 
                timeLeft={timeLeft} 
                isBreakMode={activeMode !== 'focus'} 
              />
            </div>
          </>
        )}

        {/* VIEW: STATISTICS */}
        {activeTab === 'stats' && (
          <div className="left-column" style={{ gridColumn: 'span 2' }}>
            <StatsDashboard 
              focusHistory={[]} 
              totalSessions={totalSessions} 
            />
          </div>
        )}

        {/* VIEW: AI COACH */}
        {activeTab === 'coach' && (
          <div className="left-column" style={{ gridColumn: 'span 2' }}>
            <AIFocusCoach 
              setFocusMinutes={handleSetFocusMinutes}
              setBreakMinutes={handleSetBreakMinutes}
              currentFocusTime={focusMinutes}
              currentBreakTime={breakMinutes}
            />
          </div>
        )}

        {/* VIEW: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="left-column" style={{ gridColumn: 'span 2' }}>
            <div className="glass-card">
              <div className="section-title">
                <SettingsIcon size={18} />
                Ilova Sozlamalari
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '10px 0' }}>
                
                {/* Time configurations */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <div className="fatigue-assessment">
                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Focus Vaqti (daqiqa)</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px' }}>
                      <input 
                        type="range" 
                        min="5" 
                        max="120" 
                        step="5"
                        value={focusMinutes}
                        onChange={(e) => handleSetFocusMinutes(parseInt(e.target.value))}
                        className="fatigue-slider"
                      />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-color)' }}>{focusMinutes}m</span>
                    </div>
                  </div>

                  <div className="fatigue-assessment">
                    <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Tanaffus Vaqti (daqiqa)</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '10px' }}>
                      <input 
                        type="range" 
                        min="1" 
                        max="30" 
                        step="1"
                        value={breakMinutes}
                        onChange={(e) => handleSetBreakMinutes(parseInt(e.target.value))}
                        className="fatigue-slider"
                      />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 'bold', color: 'var(--accent-color)' }}>{breakMinutes}m</span>
                    </div>
                  </div>
                </div>

                {/* Adaptive Theme Settings */}
                <div className="audio-channel-card" style={{ padding: '20px', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Adaptiv Ranglar Palitrasi (Smart Dynamics)</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Palitraning kun vaqtiga mos ravishda avtomatik o'zgarishi (tongda yorqin, tunda yumshoq ranglar)</span>
                  </div>
                  <button 
                    className="mode-btn"
                    style={{ background: isAdaptive ? 'var(--accent-color)' : 'rgba(255,255,255,0.03)', color: isAdaptive ? 'var(--bg-primary)' : 'var(--text-secondary)', fontWeight: 'bold', border: 'none' }}
                    onClick={() => {
                      setIsAdaptive(!isAdaptive);
                      if (!isAdaptive) {
                        alert("Adaptiv ranglar yoqildi! Palitra kun vaqtiga qarab avtomatik moslashadi.");
                      }
                    }}
                  >
                    {isAdaptive ? "Yoqilgan" : "O'chirilgan"}
                  </button>
                </div>

                {/* Theme Selector Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '14px' }}>Mavzular & Palitralar</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    {isAdaptive ? "Quyida qo'lda tanlash adaptiv rejimni o'chirib qo'yadi." : "Tizim uchun mavzular palitrasi:"}
                  </span>
                  
                  <div className="themes-grid">
                    <div 
                      className={`theme-card ${activeTheme === 'classic-blueev' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('classic-blueev'); }}
                    >
                      <div className="theme-dot dot-classic" />
                      <span className="theme-name">Classic Blueev</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'morning' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('morning'); }}
                    >
                      <div className="theme-dot dot-morning" />
                      <span className="theme-name">Tong (Morning)</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'afternoon' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('afternoon'); }}
                    >
                      <div className="theme-dot dot-afternoon" />
                      <span className="theme-name">Kun (Afternoon)</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'evening' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('evening'); }}
                    >
                      <div className="theme-dot dot-evening" />
                      <span className="theme-name">Oqshom (Evening)</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'night' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('night'); }}
                    >
                      <div className="theme-dot dot-night" />
                      <span className="theme-name">Tun (Night)</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'zen-garden' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('zen-garden'); }}
                    >
                      <div className="theme-dot dot-zen" />
                      <span className="theme-name">Zen Garden</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'sunset-chill' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('sunset-chill'); }}
                    >
                      <div className="theme-dot dot-sunset" />
                      <span className="theme-name">Sunset Chill</span>
                    </div>

                    <div 
                      className={`theme-card ${activeTheme === 'cyberpunk-deep' ? 'active' : ''}`}
                      onClick={() => { setIsAdaptive(false); setActiveTheme('cyberpunk-deep'); }}
                    >
                      <div className="theme-dot dot-cyberpunk" />
                      <span className="theme-name">Cyberpunk</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
