import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, AlertCircle, X } from 'lucide-react';
import { translations } from '../utils/translations';

export default function VoiceMicHero({
  currentLang,
  onSelectLang,
  isListening,
  onStartListening,
  onStopListening,
  interimText,
  recognizedText,
  liveTranscript,
  onSubmitCommand,
  isProcessing,
  recognitionError,
  onDismissError
}) {
  const [manualText, setManualText] = useState('');
  const t = translations[currentLang] || translations.te || translations.hi;

  // Real-time synchronization: as user speaks or once final speech arrives, populate input field
  useEffect(() => {
    const textToSet = recognizedText || liveTranscript || interimText;
    if (textToSet && textToSet.trim()) {
      setManualText(textToSet.trim());
    }
  }, [recognizedText, liveTranscript, interimText]);

  const handleMicClick = () => {
    if (isListening) {
      onStopListening();
    } else {
      if (onDismissError) onDismissError();
      onStartListening();
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualText.trim() || isProcessing) return;
    if (isListening) {
      onStopListening();
    }
    if (onDismissError) onDismissError();
    onSubmitCommand(manualText.trim());
    setManualText('');
  };

  const handleChipClick = (exampleText) => {
    if (isProcessing) return;
    if (isListening) {
      onStopListening();
    }
    if (onDismissError) onDismissError();
    setManualText(exampleText);
    onSubmitCommand(exampleText);
  };

  return (
    <section className="voice-hero-card">
      <div className="voice-hero-inner">
        {/* Language Quick Selector Pills */}
        {onSelectLang && (
          <div className="voice-hero-lang-bar">
            <button
              type="button"
              className={`hero-lang-btn ${currentLang === 'te' ? 'active' : ''}`}
              onClick={() => onSelectLang('te')}
            >
              తెలుగు
            </button>
            <button
              type="button"
              className={`hero-lang-btn ${currentLang === 'hi' ? 'active' : ''}`}
              onClick={() => onSelectLang('hi')}
            >
              हिन्दी
            </button>
            <button
              type="button"
              className={`hero-lang-btn ${currentLang === 'en' ? 'active' : ''}`}
              onClick={() => onSelectLang('en')}
            >
              English
            </button>
          </div>
        )}

        {/* Status Badge */}
        <div className="voice-status-pill">
          <span className={`status-dot ${isListening ? 'live' : ''}`}></span>
          <span className="status-text">
            {isListening
              ? `${t.listening || 'Listening...'} (${t.langName})`
              : isProcessing
              ? (t.processing || 'Processing...')
              : t.tapToSpeak}
          </span>
        </div>

        {/* Microsoft Edge Telugu Notice */}
        {typeof navigator !== 'undefined' && /Edg\//i.test(navigator.userAgent) && currentLang === 'te' && (
          <div className="edge-lang-notice">
            <span>💡 <strong>Microsoft Edge గమనిక:</strong> Edge లో తెలుగు వాయిస్ సపోర్ట్ పరిమితం. Google Chrome లో మాట్లాడండి, లేదా ఇంగ్లీష్/హిందీ ఎంచుకోండి, లేదా కింద ఉన్న బటన్లు క్లిక్ చేయండి!</span>
          </div>
        )}

        {/* Big Mic Button with Pulse Wave */}
        <div className="mic-interactive-area">
          <div className={`mic-ripple-container ${isListening ? 'pulsing' : ''}`}>
            <div className="ripple wave-1"></div>
            <div className="ripple wave-2"></div>
            <div className="ripple wave-3"></div>
            <button
              type="button"
              className={`big-mic-button ${isListening ? 'active-listening' : ''}`}
              onClick={handleMicClick}
              disabled={isProcessing}
              title={isListening ? (t.tapToStop || 'Stop Listening') : 'Start Voice Input'}
            >
              {isListening ? (
                <MicOff size={42} className="mic-icon animate-pulse" />
              ) : (
                <Mic size={42} className="mic-icon" />
              )}
            </button>
          </div>

          {/* Sound Wave Visualizer Bars when listening */}
          {isListening && (
            <div className="sound-visualizer-bars">
              <span className="bar bar-1"></span>
              <span className="bar bar-2"></span>
              <span className="bar bar-3"></span>
              <span className="bar bar-4"></span>
              <span className="bar bar-5"></span>
              <span className="bar bar-6"></span>
              <span className="bar bar-7"></span>
            </div>
          )}
        </div>

        {/* Error Notification Banner if any */}
        {recognitionError && (
          <div className="mic-error-banner">
            <div className="error-left">
              <AlertCircle size={18} className="error-icon" />
              <div className="error-text-content">
                <span className="error-title">Notice</span>
                <span className="error-message">{recognitionError}</span>
              </div>
            </div>
            {onDismissError && (
              <button
                type="button"
                className="dismiss-error-btn"
                onClick={onDismissError}
                title="Dismiss"
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}

        {/* Live Recognized Speech Box */}
        {(interimText || isListening) && (
          <div className="live-transcript-bubble">
            <Volume2 size={18} className="transcript-icon" />
            <span className="transcript-text">
              {interimText || '...'}
            </span>
          </div>
        )}

        {/* Quick Example Chips */}
        <div className="example-chips-section">
          <p className="chips-title">
            <Sparkles size={14} className="sparkle-icon" />
            <span>{t.micHelpTitle}</span>
          </p>
          <div className="chips-scroller">
            {t.exampleChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className="voice-example-chip"
                onClick={() => handleChipClick(chip.text)}
                disabled={isProcessing}
                title={`Click to test: "${chip.text}"`}
              >
                <span className="chip-label">{chip.label}</span>
                <span className="chip-voice">"{chip.text}"</span>
              </button>
            ))}
          </div>
        </div>

        {/* Manual Text Input & Execute Button */}
        <form className="manual-input-form" onSubmit={handleManualSubmit}>
          <div className="input-with-button">
            <input
              type="text"
              className="command-text-input"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={t.commandPlaceholder}
              disabled={isProcessing}
            />
            {/* Step 7: Execute button becomes enabled automatically when valid text is recognized or entered */}
            <button
              type="submit"
              className="submit-command-btn"
              disabled={!manualText.trim() || isProcessing}
              title={manualText.trim() ? 'Execute Command' : 'Speak or type command first'}
            >
              <Send size={18} />
              <span className="btn-text">{t.submitCommand || 'Execute'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
