import React, { useState } from 'react';
import { 
  Mic, 
  Volume2, 
  VolumeX, 
  Languages, 
  RotateCcw, 
  BarChart3, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { translations } from '../utils/translations';
import { api } from '../api/api';

export default function Header({ 
  currentLang, 
  setCurrentLang, 
  isSoundboxEnabled, 
  toggleSoundbox, 
  onOpenSummary, 
  onOpenHelp,
  onDataRefresh 
}) {
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');
  const t = translations[currentLang] || translations.hi;

  const handleSeedDemo = async () => {
    try {
      setIsSeeding(true);
      await api.seedDemoData();
      setSeedNotice(t.seedSuccess);
      if (onDataRefresh) {
        await onDataRefresh();
      }
      setTimeout(() => setSeedNotice(''), 3000);
    } catch (err) {
      console.error('Seeding error:', err);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <header className="site-header">
      <div className="header-container">
        {/* Brand & Tagline */}
        <div className="brand-group">
          <div className="logo-badge">
            <Mic className="logo-icon" size={24} />
          </div>
          <div className="brand-titles">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.appName}</h1>
              <span className="brand-tag">Voice Ledger</span>
            </div>
            <p className="brand-tagline">{t.tagline}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="header-actions">
          {/* Soundbox Voice Feedback Toggle */}
          <button 
            type="button" 
            className={`action-pill ${isSoundboxEnabled ? 'active-sound' : 'muted-sound'}`}
            onClick={toggleSoundbox}
            title={isSoundboxEnabled ? t.soundboxActive : t.soundboxMuted}
          >
            {isSoundboxEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="action-pill-text">
              {isSoundboxEnabled ? t.soundboxActive : t.soundboxMuted}
            </span>
          </button>

          {/* Daily Summary Button */}
          <button 
            type="button" 
            className="action-pill"
            onClick={onOpenSummary}
            title="Daily Summary"
          >
            <BarChart3 size={18} />
            <span className="action-pill-text">Hisaab</span>
          </button>

          {/* Voice Help Guide */}
          <button 
            type="button" 
            className="action-pill icon-only"
            onClick={onOpenHelp}
            title="Voice Commands Guide"
          >
            <HelpCircle size={18} />
          </button>

          {/* Language Selector */}
          <div className="lang-switcher">
            <Languages size={16} className="lang-icon" />
            <div className="lang-buttons">
              <button
                type="button"
                className={`lang-btn ${currentLang === 'hi' ? 'selected' : ''}`}
                onClick={() => setCurrentLang('hi')}
              >
                हिन्दी
              </button>
              <button
                type="button"
                className={`lang-btn ${currentLang === 'te' ? 'selected' : ''}`}
                onClick={() => setCurrentLang('te')}
              >
                తెలుగు
              </button>
              <button
                type="button"
                className={`lang-btn ${currentLang === 'en' ? 'selected' : ''}`}
                onClick={() => setCurrentLang('en')}
              >
                English
              </button>
            </div>
          </div>

          {/* Seed Demo Button */}
          <button
            type="button"
            className="action-pill seed-pill"
            onClick={handleSeedDemo}
            disabled={isSeeding}
            title="Reset to sample demo ledger"
          >
            <RotateCcw size={16} className={isSeeding ? 'spin' : ''} />
            <span className="action-pill-text">
              {isSeeding ? t.seeding : t.seedDemo}
            </span>
          </button>
        </div>
      </div>

      {seedNotice && (
        <div className="seed-notification">
          <Sparkles size={16} />
          <span>{seedNotice}</span>
        </div>
      )}
    </header>
  );
}
