'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { FilesetResolver, GestureRecognizer, GestureRecognizerResult } from '@mediapipe/tasks-vision';

interface MotionContextType {
  isEnabled: boolean;
  setIsEnabled: (enabled: boolean) => void;
  isReady: boolean;
  lastGesture: string | null;
  cursorPos: { x: number; y: number; z: number };
  isMagnetic: boolean;
  videoRef: React.RefObject<Webcam | null>;
}

const MotionContext = createContext<MotionContextType | undefined>(undefined);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [lastGesture, setLastGesture] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0.5, y: 0.5, z: 0 });
  const [isMagnetic, setIsMagnetic] = useState(false);
  const videoRef = useRef<Webcam>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    async function initRecognizer() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm"
        );
        recognizerRef.current = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO"
        });
        setIsReady(true);
      } catch (error) {
        console.error("Failed to initialize GestureRecognizer:", error);
      }
    }

    if (isEnabled && !recognizerRef.current) {
      initRecognizer();
    }
  }, [isEnabled]);

  const predict = () => {
    if (
      recognizerRef.current &&
      videoRef.current &&
      videoRef.current.video &&
      videoRef.current.video.readyState === 4
    ) {
      const startTimeMs = performance.now();
      const results = recognizerRef.current.recognizeForVideo(videoRef.current.video, startTimeMs);
      handleResults(results);
    }
    requestRef.current = requestAnimationFrame(predict);
  };

  const handleResults = (results: GestureRecognizerResult) => {
    if (results.gestures && results.gestures.length > 0) {
      const gesture = results.gestures[0][0].categoryName;
      setLastGesture(gesture);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];
        // Using Index Finger Tip (8) for cursor
        const tip = landmarks[8];
        // Invert X for mirror effect
        const x = 1 - tip.x;
        const y = tip.y;
        setCursorPos({ x, y, z: tip.z });

        // Simple hit test for magnetism
        const element = document.elementFromPoint(x * window.innerWidth, y * window.innerHeight);
        const isInteractive = !!(element?.tagName === 'BUTTON' || element?.tagName === 'A' || element?.closest('button') || element?.closest('a'));
        setIsMagnetic(isInteractive);
      }
    } else {
      setLastGesture(null);
      setIsMagnetic(false);
    }
  };

  useEffect(() => {
    if (isEnabled && isReady) {
      requestRef.current = requestAnimationFrame(predict);
    } else if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isEnabled, isReady]);

  return (
    <MotionContext.Provider value={{ isEnabled, setIsEnabled, isReady, lastGesture, cursorPos, isMagnetic, videoRef }}>
      {children}
      {isEnabled && (
        <div className="fixed bottom-4 right-4 w-32 h-24 rounded-xl border border-primary/20 bg-black/40 backdrop-blur-md overflow-hidden z-[9999] opacity-40 hover:opacity-100 transition-opacity">
           <Webcam
             ref={videoRef}
             audio={false}
             screenshotFormat="image/jpeg"
             videoConstraints={{ width: 128, height: 96, facingMode: "user" }}
             className="w-full h-full object-cover scale-x-[-1]"
           />
           <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-primary/20 text-[8px] font-black text-primary uppercase tracking-widest">
             Neural Link
           </div>
        </div>
      )}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  const context = useContext(MotionContext);
  if (!context) throw new Error("useMotion must be used within MotionProvider");
  return context;
}
