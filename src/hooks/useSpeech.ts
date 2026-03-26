import { useState, useEffect, useCallback, useRef } from 'react';

export function useSpeech(onFinalResult?: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      setPartialTranscript('');
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow mic in browser settings.');
      } else if (event.error === 'no-speech') {
        // Ignore briefly
      } else {
        setError(`Error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognitionRef.current.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      setPartialTranscript(interimTranscript);
      if (finalTranscript && onFinalResult) {
        onFinalResult(finalTranscript.trim());
      }
    };
  }, [onFinalResult]);

  const startListening = useCallback(async (lang: 'English' | 'Hindi' = 'English') => {
    if (!recognitionRef.current) return;

    try {
      // Request microphone permission explicitly
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      recognitionRef.current.lang = lang === 'Hindi' ? 'hi-IN' : 'en-US';
      setTranscript('');
      setPartialTranscript('');
      recognitionRef.current.start();
    } catch (e: any) {
      console.error('Mic permission error', e);
      setError('Microphone access denied. Please allow mic in browser settings.');
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const speak = useCallback((text: string, lang: 'English' | 'Hindi' = 'English', onStart?: () => void, onEnd?: () => void) => {
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'Hindi' ? 'hi-IN' : 'en-US';
    
    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;

    window.speechSynthesis.speak(utterance);
    return utterance;
  }, []);

  return {
    isListening,
    transcript,
    partialTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    speak
  };
}
