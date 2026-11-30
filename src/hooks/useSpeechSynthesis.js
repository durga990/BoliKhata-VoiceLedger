import { useState, useEffect, useCallback, useRef } from 'react';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSoundboxEnabled, setIsSoundboxEnabled] = useState(true);
  const [voices, setVoices] = useState([]);
  const synthRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;

      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, []);

  const speak = useCallback((text, lang = 'hi') => {
    if (!isSoundboxEnabled) return;
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);

      // Select appropriate voice based on language
      let targetLang = 'hi-IN';
      if (lang === 'te') targetLang = 'te-IN';
      else if (lang === 'en') targetLang = 'en-IN';

      utterance.lang = targetLang;
      utterance.rate = 0.95; // Slightly slower, clear cadence for shopkeepers
      utterance.pitch = 1.0;

      // Try finding the best voice match
      const matchingVoice = voices.find(v => v.lang === targetLang || v.lang.startsWith(lang)) ||
        voices.find(v => v.lang.includes('IN') || v.lang.includes('hi') || v.lang.includes('te'));

      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis call failed:', err);
      setIsSpeaking(false);
    }
  }, [isSoundboxEnabled, voices]);

  const cancel = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const toggleSoundbox = useCallback(() => {
    setIsSoundboxEnabled(prev => !prev);
    if (isSpeaking) {
      cancel();
    }
  }, [isSpeaking, cancel]);

  return {
    isSpeaking,
    isSoundboxEnabled,
    speak,
    cancel,
    toggleSoundbox
  };
}
