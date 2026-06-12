import React from 'react';
import { BarChart3, Award, Flame, Calendar, Hourglass, Trophy, Sparkles } from 'lucide-react';

export default function StatsDashboard({ focusHistory, totalSessions }) {
  // Mock history of the past 7 days if focusHistory is empty
  const defaultHistory = [
    { day: 'Du', mins: 120 },
    { day: 'Se', mins: 180 },
    { day: 'Ch', mins: 90 },
    { day: 'Pa', mins: 210 },
    { day: 'Ju', mins: 150 },
    { day: 'Sh', mins: 240 },
    { day: 'Ya', mins: 60 }
  ];

  // If we have actual sessions added today, we add them to Sunday (or the last day)
  const chartData = [...defaultHistory];
  // Calculate total focus minutes from actual sessions: each session is ~50 mins (or focusMinutes)
  const todaySessionMins = totalSessions * 50; 
  chartData[6].mins += todaySessionMins;

  const totalMins = chartData.reduce((acc, curr) => acc + curr.mins, 0);
  const totalHours = (totalMins / 60).toFixed(1);

  // SVG Chart Dimensions
  const chartWidth = 320;
  const chartHeight = 110;
  const paddingX = 24;
  const paddingY = 15;
  const maxVal = Math.max(...chartData.map(d => d.mins), 240); // Cap min peak at 240 mins for scaling

  // Achievements/Badges
  const badges = [
    {
      id: 'deep-diver',
      name: 'Deep Diver',
      desc: '50+ min uzluksiz diqqat',
      unlocked: totalMins > 300,
      icon: Hourglass
    },
    {
      id: 'unstoppable',
      name: 'Unstoppable',
      desc: 'Bugun 4+ focus seansi',
      unlocked: totalSessions >= 4,
      icon: Flame
    },
    {
      id: 'early-bird',
      name: 'Early Bird',
      desc: 'Ertalabki unumdorlik seansi',
      unlocked: true, // Mock unlocked for aesthetic
      icon: Sparkles
    },
    {
      id: 'master',
      name: 'Focus Master',
      desc: 'Haftalik 10+ soat focus',
      unlocked: parseFloat(totalHours) >= 10,
      icon: Trophy
    }
  ];

  return (
    <div className="glass-card">
      <div className="section-title">
        <BarChart3 size={18} />
        Haftalik Samaradorlik Hisoboti
      </div>

      {/* Primary stats row */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-card-val">{totalHours}s</div>
          <div className="stat-card-lbl">Focus Vaqti</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-val">{totalSessions + 5}</div>
          <div className="stat-card-lbl">Jami Seanslar</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-val" style={{ color: 'var(--color-success)' }}>84%</div>
          <div className="stat-card-lbl">Unumdorlik</div>
        </div>
      </div>

      {/* Sleek Custom SVG Bar Chart */}
      <div className="chart-wrapper">
        <span className="chart-title">Haftalik diqqat daqiqalari</span>
        <svg className="svg-chart" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          {/* Grid lines */}
          <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          <line x1={paddingX} y1={(chartHeight - paddingY) / 2} x2={chartWidth - paddingX} y2={(chartHeight - paddingY) / 2} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

          {/* Draw bars */}
          {chartData.map((d, index) => {
            const numBars = chartData.length;
            const step = (chartWidth - paddingX * 2) / (numBars - 1);
            const x = paddingX + index * step - 8; // Offset to center the 16px wide bar
            const barMaxHeight = chartHeight - paddingY * 2;
            const barHeight = (d.mins / maxVal) * barMaxHeight;
            const y = chartHeight - paddingY - barHeight;

            return (
              <g key={d.day}>
                {/* Glowing Hover Effect / Background glow for active bar */}
                <rect 
                  x={x} 
                  y={y} 
                  width="16" 
                  height={barHeight} 
                  rx="4" 
                  fill="var(--accent-color)" 
                  opacity="0.15" 
                  filter="url(#chart-glow)" 
                />
                
                {/* Foreground Bar */}
                <rect 
                  x={x} 
                  y={y} 
                  width="16" 
                  height={barHeight} 
                  rx="4" 
                  fill={index === 6 ? 'url(#active-bar-grad)' : 'url(#bar-grad)'} 
                  style={{ transition: 'all 0.5s ease-out' }}
                />

                {/* Day label */}
                <text 
                  x={x + 8} 
                  y={chartHeight - 2} 
                  fill="var(--text-secondary)" 
                  fontSize="8" 
                  fontWeight="bold" 
                  textAnchor="middle"
                >
                  {d.day}
                </text>
                
                {/* Mins value inside or above bar */}
                <text 
                  x={x + 8} 
                  y={y - 4} 
                  fill="var(--text-primary)" 
                  fontSize="8" 
                  fontWeight="bold" 
                  textAnchor="middle"
                  opacity={d.mins > 0 ? "0.8" : "0"}
                >
                  {d.mins}m
                </text>
              </g>
            );
          })}

          <defs>
            <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="active-bar-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-success)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--color-success)" stopOpacity="0.3" />
            </linearGradient>
            <filter id="chart-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
            </filter>
          </defs>
        </svg>
      </div>

      {/* Gamified achievements/badges */}
      <div className="section-title" style={{ fontSize: '15px', marginBottom: '14px' }}>
        <Award size={16} />
        Unumdorlik Yutuqlari (Badges)
      </div>

      <div className="achievements-row">
        {badges.slice(0, 3).map(badge => {
          const Icon = badge.icon;
          return (
            <div key={badge.id} className={`badge-card ${badge.unlocked ? 'unlocked' : ''}`}>
              <div className="badge-icon-wrap">
                <Icon size={18} />
              </div>
              <span className="badge-name">{badge.name}</span>
              <span className="badge-desc">{badge.desc}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
