import React, { useState } from 'react';
import { Sparkles, Radio } from 'lucide-react';

export default function SmartHomeSync({ timerState, timeLeft, isBreakMode }) {
  const [isConnected, setIsConnected] = useState(true);

  // Determine light colors based on state
  let lightColor = '#f97316'; // default idle (amber)
  let glowColor = 'rgba(249, 115, 22, 0.25)';
  let isPulsing = false;
  let statusText = 'Tizim Kutishda';

  if (isConnected) {
    if (timerState === 'playing') {
      if (isBreakMode) {
        lightColor = '#10b981'; // Green for break
        glowColor = 'rgba(16, 185, 129, 0.4)';
        statusText = 'Tanaffus Rejimi (Yashil Chiroq)';
      } else if (timeLeft <= 120) {
        lightColor = '#ef4444'; // Pulsing red for warning (last 2 mins)
        glowColor = 'rgba(239, 68, 68, 0.5)';
        isPulsing = true;
        statusText = 'Focus Tugash Arafasida (Qizil Chiroq)';
      } else {
        lightColor = '#3b82f6'; // Blue for focus
        glowColor = 'rgba(59, 130, 246, 0.45)';
        statusText = 'Chuqur Focus Rejimi (Ko\'k Chiroq)';
      }
    } else if (timerState === 'paused') {
      lightColor = '#f59e0b'; // Amber for paused
      glowColor = 'rgba(245, 158, 11, 0.3)';
      statusText = 'Vaqtincha To\'xtatilgan (Sariq Chiroq)';
    } else {
      lightColor = '#f97316'; // Amber/orange idle
      glowColor = 'rgba(249, 115, 22, 0.25)';
      statusText = 'Bridge Ulangan, Kutishda';
    }
  } else {
    lightColor = '#475569'; // Muted grey if disconnected
    glowColor = 'rgba(71, 85, 105, 0.1)';
    statusText = 'Bridge Uzilgan';
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-card">
      <div className="section-title" style={{ justifyContent: 'space-between', display: 'flex' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Radio size={18} />
          Smart Home Sync (Simulyatsiya)
        </div>
        <button 
          className="mode-btn"
          style={{ padding: '4px 12px', fontSize: '11px', margin: 0 }}
          onClick={() => setIsConnected(!isConnected)}
        >
          {isConnected ? "O'chirish" : "Ulash"}
        </button>
      </div>

      <div className="smart-home-panel">
        {/* SVG Virtual Room representation */}
        <div className="room-viewer-container">
          <svg className="room-svg" viewBox="0 0 400 225" xmlns="http://www.w3.org/2000/svg">
            <defs>
              {/* Backlight Glow Filter */}
              <filter id="backlight-blur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="22" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              
              {/* Lamp Cone Glow Filter */}
              <filter id="lamp-glow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="8" />
              </filter>

              {/* Dynamic Gradient for Wall LED Strip */}
              <linearGradient id="led-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={lightColor} stopOpacity="0.8" />
                <stop offset="50%" stopColor={lightColor} stopOpacity="0.4" />
                <stop offset="100%" stopColor={lightColor} stopOpacity="0.8" />
              </linearGradient>

              {/* Light beam gradient */}
              <linearGradient id="light-beam" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={lightColor} stopOpacity="0.6" />
                <stop offset="100%" stopColor={lightColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Room Wall (Darker shade) */}
            <rect width="400" height="225" fill="#040915" />

            {/* Simulated window with starry sky */}
            <rect x="20" y="20" width="70" height="90" rx="4" fill="#070c18" stroke="#101827" strokeWidth="2" />
            <line x1="55" y1="20" x2="55" y2="110" stroke="#101827" strokeWidth="2" />
            <line x1="20" y1="65" x2="90" y2="65" stroke="#101827" strokeWidth="2" />
            {/* Stars */}
            <circle cx="35" cy="35" r="0.7" fill="#fff" opacity="0.8" />
            <circle cx="75" cy="45" r="0.7" fill="#fff" opacity="0.5" />
            <circle cx="45" cy="85" r="0.7" fill="#fff" opacity="0.9" />
            <circle cx="80" cy="75" r="0.5" fill="#fff" opacity="0.4" />

            {/* Ambient LED strip behind monitor & desk */}
            <ellipse 
              cx="220" 
              cy="110" 
              rx="120" 
              ry="45" 
              fill={lightColor} 
              opacity={isConnected ? (isPulsing ? "0.35" : "0.22") : "0.03"} 
              filter="url(#backlight-blur)"
              className={isPulsing ? "smart-light-pulse" : ""}
              style={{
                animation: isPulsing ? "roomPulseRed 1s infinite alternate" : "none",
                transition: "fill 0.8s ease"
              }}
            />

            {/* Table Surface */}
            <polygon points="10,170 390,170 400,225 0,225" fill="#0c1222" />
            <rect x="0" y="170" width="400" height="3" fill="#1e293b" />

            {/* Monitor Stand */}
            <polygon points="215,160 225,160 230,172 210,172" fill="#1e293b" />
            <rect x="218" y="130" width="4" height="30" fill="#334155" />

            {/* Computer Monitor */}
            <rect x="150" y="80" width="140" height="80" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="3" />
            {/* Screen Content (Simulated Clock App) */}
            <rect x="154" y="84" width="132" height="72" rx="3" fill="#020612" />
            {/* Inner Clock dial mockup */}
            <circle cx="220" cy="120" r="24" fill="none" stroke="#111827" strokeWidth="2" />
            <circle 
              cx="220" 
              cy="120" 
              r="24" 
              fill="none" 
              stroke={isConnected ? lightColor : '#475569'} 
              strokeWidth="2" 
              strokeDasharray="150"
              strokeDashoffset={timerState === 'playing' ? (150 - (timeLeft / 3000) * 150) : 50}
              style={{ transition: "stroke 0.8s ease, stroke-dashoffset 1s linear" }}
            />
            <text 
              x="220" 
              y="124" 
              fill={isConnected ? lightColor : '#94a3b8'} 
              fontSize="9" 
              fontWeight="bold" 
              textAnchor="middle"
              style={{ fontFamily: 'Orbitron, monospace', transition: "fill 0.8s ease" }}
            >
              {timerState === 'playing' || timerState === 'paused' ? formatTime(timeLeft) : "CLOCK"}
            </text>

            {/* Desk Plant */}
            <rect x="120" y="155" width="15" height="17" rx="2" fill="#3f3f46" />
            <path d="M127,155 Q120,140 112,142 Q120,150 127,155 Z" fill="#10b981" />
            <path d="M127,155 Q135,138 140,144 Q132,148 127,155 Z" fill="#059669" />
            <path d="M127,155 Q127,133 126,138 Q127,146 127,155 Z" fill="#047857" />

            {/* Keyboard & Mouse */}
            <rect x="185" y="176" width="70" height="5" rx="1.5" fill="#334155" />
            <rect x="265" y="177" width="10" height="4" rx="2" fill="#334155" />

            {/* Smart Desk Lamp (Left of screen, pointing right-down) */}
            <path d="M320,170 L320,110 Q320,80 345,85 L350,86" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <rect x="305" y="166" width="30" height="5" rx="2" fill="#1e293b" />
            
            {/* Lamp Shade */}
            <polygon points="335,84 360,78 368,98 343,104" fill="#1e293b" />
            
            {/* Cone of Light from Lamp */}
            {isConnected && (
              <polygon 
                points="344,103 365,97 400,210 240,225" 
                fill="url(#light-beam)" 
                opacity="0.45"
                style={{ transition: "all 0.8s ease" }}
                className={isPulsing ? "smart-light-pulse" : ""}
              />
            )}
            {/* Lamp Bulb glow circle */}
            <circle 
              cx="353" 
              cy="100" 
              r="6" 
              fill={isConnected ? lightColor : '#475569'} 
              filter="url(#lamp-glow)" 
              opacity="0.8"
              style={{ transition: "fill 0.8s ease" }}
            />
          </svg>

          {/* Pulsing red CSS animation override in room */}
          {isPulsing && (
            <style>{`
              .smart-light-pulse {
                animation: smartLightGlowPulse 1.2s infinite alternate;
              }
              @keyframes smartLightGlowPulse {
                0% { opacity: 0.25; }
                100% { opacity: 0.65; }
              }
            `}</style>
          )}
        </div>

        <div className="bridge-status-row">
          <div className="status-indicator">
            <div className={`status-dot ${isConnected ? 'pulsing' : ''}`} style={{ backgroundColor: isConnected ? lightColor : '#475569', boxShadow: isConnected ? `0 0 10px ${lightColor}` : 'none' }}></div>
            <span>Smart Bridge: {statusText}</span>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Phillips Hue / Yeelight Sync</span>
        </div>
      </div>
    </div>
  );
}
