'use client';

import { useState, useEffect, useRef } from 'react';

interface UseNeuralStreamOptions {
  speed?: number; // Base delay in ms
  onComplete?: () => void;
  autoStart?: boolean;
}

export function useNeuralStream(
  fullText: string, 
  options: UseNeuralStreamOptions = {}
) {
  const { speed = 30, onComplete, autoStart = true } = options;
  const [displayedText, setDisplayedText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const wordsRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (fullText) {
      wordsRef.current = fullText.split(/(\s+)/); // Keep whitespace
      setDisplayedText('');
      indexRef.current = 0;
      if (autoStart) startStreaming();
    }
    return () => stopStreaming();
  }, [fullText, autoStart]);

  const startStreaming = () => {
    stopStreaming();
    setIsStreaming(true);
    
    const stream = () => {
      if (indexRef.current < wordsRef.current.length) {
        const nextWord = wordsRef.current[indexRef.current];
        setDisplayedText(prev => prev + nextWord);
        indexRef.current++;
        
        // Dynamic speed: small randomization for human feel
        const randomDelay = speed + Math.random() * 20;
        timerRef.current = setTimeout(stream, randomDelay);
      } else {
        setIsStreaming(false);
        onComplete?.();
      }
    };

    timerRef.current = setTimeout(stream, speed);
  };

  const stopStreaming = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsStreaming(false);
  };

  const skipStreaming = () => {
    stopStreaming();
    setDisplayedText(fullText);
    onComplete?.();
  };

  return { displayedText, isStreaming, startStreaming, stopStreaming, skipStreaming };
}
