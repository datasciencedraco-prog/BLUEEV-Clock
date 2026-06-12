import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, Heart, AlertTriangle } from 'lucide-react';

export default function AIFocusCoach({ setFocusMinutes, setBreakMinutes, currentFocusTime, currentBreakTime }) {
  const [fatigue, setFatigue] = useState(3);
  const [hasWater, setHasWater] = useState(false);
  const [hasRested, setHasRested] = useState(true);
  const [hasEyeStrain, setHasEyeStrain] = useState(false);
  const [coachMsg, setCoachMsg] = useState('');
  const [recommendation, setRecommendation] = useState({ focus: 50, breakTime: 10 });

  // Generate dynamic recommendation based on fatigue and checkboxes
  useEffect(() => {
    let recFocus = 50;
    let recBreak = 10;
    let message = '';

    if (fatigue <= 3) {
      recFocus = 50;
      recBreak = 10;
      if (hasRested && !hasEyeStrain) {
        recFocus = 60;
        recBreak = 12;
        message = "Sizda energiya darajasi yuqori! Bugun 60 daqiqalik chuqur diqqat (deep focus) seansini tavsiya qilaman. Lo-Fi Beats yoqib ishni boshlang.";
      } else {
        message = "Ahvolingiz yaxshi. Standart 50/10 daqiqalik unumdorlik ritmi diqqatni saqlash uchun ideal.";
      }
    } else if (fatigue > 3 && fatigue <= 6) {
      recFocus = 40;
      recBreak = 8;
      if (!hasWater) {
        message = "Biroz charchoq sezilyapti. Suv ichish vaqti keldi! Diqqatni 40 daqiqaga qisqartirib, miyani haddan tashqari yuklamaslikni maslahat beraman.";
      } else {
        message = "O'rtacha charchoq darajasi. 40 daqiqalik ish va 8 daqiqalik tanaffus sizga kuchni to'g'ri taqsimlashga yordam beradi.";
      }
    } else {
      recFocus = 25;
      recBreak = 5;
      if (hasEyeStrain) {
        recFocus = 20;
        recBreak = 10;
        message = "Ko'zda charchoq yuqori. 20-20-20 qoidasiga amal qiling. 20 daqiqalik ish seansidan keyin 10 daqiqa ko'zlarga dam bering va uzoqqa qarang.";
      } else {
        message = "Charchoq darajasi yuqori! Miyani dam oldirish uchun 25/5 Pomodoro rejimini yoqing va fonda 'Cozy Rain' yoki 'White Noise' yoqing.";
      }
    }

    setRecommendation({ focus: recFocus, breakTime: recBreak });
    setCoachMsg(message);
  }, [fatigue, hasWater, hasRested, hasEyeStrain]);

  const applyRecommendation = () => {
    setFocusMinutes(recommendation.focus);
    setBreakMinutes(recommendation.breakTime);
    alert(`AI Coach tavsiyasi tatbiq etildi: Focus ${recommendation.focus} min, Tanaffus ${recommendation.breakTime} min!`);
  };

  return (
    <div className="glass-card">
      <div className="section-title">
        <BrainCircuit size={18} />
        AI-Focus Assistant
      </div>

      <div className="coach-panel">
        {/* Coach Profile header */}
        <div className="coach-profile-row">
          <div className="coach-avatar">
            <Sparkles size={22} />
          </div>
          <div className="coach-info">
            <span className="coach-name">Tursunpo'lat Abdiyev</span>
            <span className="coach-title">Raqamli Coach & Unumdorlik Bo'yicha AI</span>
          </div>
        </div>

        {/* Chat Bubble Message */}
        <div className="coach-chat-bubble">
          <strong>Tavsiya:</strong> {coachMsg}
        </div>

        {/* Fatigue Scale Slider */}
        <div className="fatigue-assessment">
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
            Hozirgi charchoq darajangiz: <span style={{ color: 'var(--accent-color)', fontFamily: 'var(--font-mono)' }}>{fatigue}/10</span>
          </span>
          <input 
            type="range" 
            min="1" 
            max="10" 
            value={fatigue} 
            onChange={(e) => setFatigue(parseInt(e.target.value))}
            className="fatigue-slider"
          />
          <div className="fatigue-labels">
            <span>Tetikkor (1)</span>
            <span>O'rtacha (5)</span>
            <span>Charchagan (10)</span>
          </div>
        </div>

        {/* Dynamic Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={hasWater} 
              onChange={(e) => setHasWater(e.target.checked)}
              style={{ accentColor: 'var(--accent-color)' }}
            />
            <span>Bugun yetarli suv ichdingizmi?</span>
          </label>
          
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={hasRested} 
              onChange={(e) => setHasRested(e.target.checked)}
              style={{ accentColor: 'var(--accent-color)' }}
            />
            <span>Kechasi to'yib uxladingizmi?</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={hasEyeStrain} 
              onChange={(e) => setHasEyeStrain(e.target.checked)}
              style={{ accentColor: 'var(--accent-color)' }}
            />
            <span>Ko'zlaringizda achishish yoki og'riq bormi?</span>
          </label>
        </div>

        {/* Action Recommendation Box */}
        <div className="ai-recommendation-box">
          <span className="ai-rec-title">
            <Heart size={14} style={{ color: 'var(--color-danger)' }} />
            Moslashtirilgan Ish Rejimi
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }}>
                {recommendation.focus} daqiqa focus / {recommendation.breakTime} daqiqa dam
              </p>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Hozirgi sozlamangiz: {currentFocusTime}m / {currentBreakTime}m
              </span>
            </div>
            <button 
              className="apply-rec-btn"
              onClick={applyRecommendation}
            >
              Qabul Qilish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
