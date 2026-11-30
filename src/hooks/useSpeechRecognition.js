import { useState, useEffect, useRef, useCallback } from 'react';
import { playMicListeningChime } from '../utils/audioChime';

export function useSpeechRecognition({ onTranscript, onError } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [recognizedText, setRecognizedText] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [recognitionError, setRecognitionError] = useState(null);

  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);
  const isManuallyStoppedRef = useRef(false);
  const langRef = useRef('hi');
  const restartTimeoutRef = useRef(null);
  const hasCapturedTranscriptRef = useRef(false);
  const noSpeechRetriesRef = useRef(0);

  // Check Web Speech API availability
  useEffect(() => {
    const SpeechRecognition = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;

    if (!SpeechRecognition) {
      setIsSupported(false);
    }

    return () => {
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
      if (recognitionRef.current) {
        isManuallyStoppedRef.current = true;
        isListeningRef.current = false;
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    isListeningRef.current = false;
    setIsListening(false);

    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping speech recognition:', err);
      }
    }
  }, []);

  const startListening = useCallback((lang = 'hi') => {
    const SpeechRecognition = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;

    if (!SpeechRecognition) {
      setIsSupported(false);
      const msg = 'Web Speech API is not supported in this browser. Please use Google Chrome or Microsoft Edge, or use text input.';
      setRecognitionError(msg);
      if (onError) onError(msg);
      return;
    }

    // Clean up any existing instance to avoid duplicate listeners
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    langRef.current = lang;
    isManuallyStoppedRef.current = false;
    isListeningRef.current = true;
    hasCapturedTranscriptRef.current = false;
    noSpeechRetriesRef.current = 0;
    setRecognitionError(null);
    setInterimText('');
    setRecognizedText('');

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      // Map language code to BCP 47
      let langCode = 'hi-IN';
      if (lang === 'te') langCode = 'te-IN';
      else if (lang === 'en') langCode = 'en-IN';

      recognition.lang = langCode;
      // Single-utterance mode is the most stable for voice commands and prevents socket network drops
      recognition.continuous = false;
      // InterimResults = true allows live text updates in the input box as the user speaks
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
        console.log(`🎙️ [SpeechRecognition onstart] Language: ${recognition.lang}, Listening started`);
        playMicListeningChime();
      };

      recognition.onresult = (event) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = 0; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item && item[0]) {
            if (item.isFinal) {
              finalStr += item[0].transcript + ' ';
            } else {
              interimStr += item[0].transcript;
            }
          }
        }

        const fullTranscript = (finalStr + interimStr).trim();
        console.log('🎤 [SpeechRecognition onresult]:', { fullTranscript, isFinal: event.results[0]?.isFinal });
        if (fullTranscript) {
          hasCapturedTranscriptRef.current = true;
          setInterimText(fullTranscript);
          setRecognizedText(fullTranscript);
          if (onTranscript) {
            onTranscript(fullTranscript);
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn('❌ [SpeechRecognition onerror] Event error:', event.error);

        // 'aborted' is triggered when stopListening is invoked; not an error
        if (event.error === 'aborted') {
          return;
        }

        // 'no-speech' is expected if user pauses before speaking
        if (event.error === 'no-speech') {
          if (!hasCapturedTranscriptRef.current && noSpeechRetriesRef.current < 2 && !isManuallyStoppedRef.current) {
            noSpeechRetriesRef.current += 1;
            return; // Let onend restart for the user
          }
          isListeningRef.current = false;
          setIsListening(false);
          return;
        }

        // Fatal errors: Immediately stop listening and prevent any 150ms restart loop!
        isManuallyStoppedRef.current = true;
        isListeningRef.current = false;
        setIsListening(false);

        if (restartTimeoutRef.current) {
          clearTimeout(restartTimeoutRef.current);
          restartTimeoutRef.current = null;
        }

        if (event.error === 'language-not-supported') {
          const msg = 'Language not supported by this browser. Microsoft Edge does not support Telugu speech recognition. Please use Google Chrome for Telugu voice input, or speak in English/Hindi.';
          setRecognitionError(msg);
          if (onError) onError(msg);
          return;
        }

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          const msg = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
          setRecognitionError(msg);
          if (onError) onError(msg);
          return;
        }

        if (event.error === 'network') {
          console.warn('Web Speech API network notice.');
          const msg = 'Speech recognition network notice. Browser speech service could not connect. If using Brave Browser, please open in Google Chrome or Microsoft Edge. You can also click any sample command below.';
          setRecognitionError(msg);
          if (onError) onError(msg);
          return;
        }

        setRecognitionError(`Speech recognition event: ${event.error}`);
        if (onError) onError(event.error);
      };

      recognition.onend = () => {
        // If a transcript was successfully captured, we are done!
        if (hasCapturedTranscriptRef.current) {
          isListeningRef.current = false;
          setIsListening(false);
          return;
        }

        // If no speech yet, and user did not manually stop, and retries remain:
        if (!isManuallyStoppedRef.current && isListeningRef.current && noSpeechRetriesRef.current <= 2) {
          restartTimeoutRef.current = setTimeout(() => {
            if (!isManuallyStoppedRef.current && isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (err) {
                console.warn('Auto-restart notice:', err);
                isListeningRef.current = false;
                setIsListening(false);
              }
            }
          }, 200);
        } else {
          isListeningRef.current = false;
          setIsListening(false);
          console.log(`⏹️ [SpeechRecognition onend] Stopped listening. Captured: ${hasCapturedTranscriptRef.current}`);

          if (!hasCapturedTranscriptRef.current && !isManuallyStoppedRef.current) {
            const isEdge = typeof navigator !== 'undefined' && /Edg\//i.test(navigator.userAgent);
            if (isEdge && langRef.current === 'te') {
              const msg = 'Microsoft Edge లో తెలుగు స్పీచ్ సపోర్ట్ లేదు. దయచేసి Google Chrome వాడండి, లేదా English / Hindi మాట్లాడండి, లేదా కింద ఉన్న బటన్లు క్లిక్ చేయండి.';
              setRecognitionError(msg);
              if (onError) onError(msg);
            }
          }
        }
      };

      recognition.start();
    } catch (err) {
      console.error('Error starting SpeechRecognition:', err);
      setIsListening(false);
      isListeningRef.current = false;
      setRecognitionError(`Could not start microphone: ${err.message}`);
      if (onError) onError(err.message);
    }
  }, [onTranscript, onError]);

  const resetTranscript = useCallback(() => {
    setInterimText('');
    setRecognizedText('');
    hasCapturedTranscriptRef.current = false;
  }, []);

  return {
    isListening,
    interimText,
    recognizedText,
    isSupported,
    recognitionError,
    setRecognitionError,
    startListening,
    stopListening,
    resetTranscript,
    setInterimText
  };
}
