import { useState, useCallback, useRef } from "react";

interface UseVoiceReturn {
  isListening: boolean;
  transcript: string;
  startListening: () => void;
  stopListening: () => void;
  speak: (text: string) => Promise<void>;
  isSpeaking: boolean;
  interruptSpeaking: () => void;
}

export function useVoice(): UseVoiceReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const interimRef = useRef("");
  const finalRef = useRef("");
  const speakResolveRef = useRef<(() => void) | null>(null);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const interruptSpeaking = useCallback(() => {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      if (speakResolveRef.current) {
        speakResolveRef.current();
        speakResolveRef.current = null;
      }
    }
  }, []);

  const commitTranscript = useCallback(() => {
    const text = (finalRef.current || interimRef.current).trim();
    if (text) {
      setTranscript(text);
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
  }, []);

  const startListening = useCallback(() => {
    // If AI is speaking and user wants to talk, interrupt AI gracefully
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      if (speakResolveRef.current) {
        speakResolveRef.current();
        speakResolveRef.current = null;
      }
    }

    if (isListening) return;

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    finalRef.current = "";
    interimRef.current = "";

    recognition.onresult = (event: any) => {
      clearSilenceTimer();

      let finalText = "";
      let interimText = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalText += result[0].transcript;
        } else {
          interimText += result[0].transcript;
        }
      }

      finalRef.current = finalText;
      interimRef.current = interimText;

      // Wait for 0.7s of silence after last speech — react fast
      silenceTimerRef.current = window.setTimeout(() => {
        commitTranscript();
      }, 700);
    };

    recognition.onend = () => {
      clearSilenceTimer();
      const pending = (finalRef.current || interimRef.current).trim();
      if (pending) {
        setTranscript(pending);
      }
      recognitionRef.current = null;
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      clearSilenceTimer();
      recognitionRef.current = null;
      if (event.error !== "no-speech" && event.error !== "aborted") {
        console.error("Voice recognition error:", event.error);
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setTranscript("");

    try {
      recognition.start();
      setIsListening(true);

      // Safety timeout: auto-stop after 20 seconds
      silenceTimerRef.current = window.setTimeout(() => {
        commitTranscript();
      }, 20000);
    } catch (error) {
      recognitionRef.current = null;
      console.error("Failed to start voice recognition:", error);
      setIsListening(false);
    }
  }, [isListening, commitTranscript]);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    recognitionRef.current = null;
    setIsListening(false);
  }, []);

  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      speakResolveRef.current = resolve;
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        speakResolveRef.current = null;
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        speakResolveRef.current = null;
        resolve();
      };
      window.speechSynthesis.speak(utterance);
    });
  }, []);

  return { isListening, transcript, startListening, stopListening, speak, isSpeaking, interruptSpeaking };
}
