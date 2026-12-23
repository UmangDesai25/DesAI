'use client';

import React, { useEffect, useRef } from 'react';
import { useMotion } from './motion-provider';

export function GestureManager() {
  const { lastGesture, cursorPos, isEnabled, isReady } = useMotion();
  const lastGestureRef = useRef<string | null>(null);
  const gestureTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isEnabled || !isReady) return;

    const screenX = cursorPos.x * window.innerWidth;
    const screenY = cursorPos.y * window.innerHeight;

    // 1. Dispatch Move Event
    const moveEvent = new MouseEvent('mousemove', {
      bubbles: true,
      cancelable: true,
      clientX: screenX,
      clientY: screenY,
    });
    window.dispatchEvent(moveEvent);

    // 2. Element Hover & Magnetism Detection
    const element = document.elementFromPoint(screenX, screenY);
    const isOverInteractive = element?.tagName === 'BUTTON' || element?.tagName === 'A' || element?.closest('button') || element?.closest('a');
    
    // 3. Gesture Actions
    if (lastGesture !== lastGestureRef.current) {
      // 3.1. Click Gesture (Single action on start)
      if (lastGesture === 'Thumb_Up') {
          const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            clientX: screenX,
            clientY: screenY,
          });
          element?.dispatchEvent(clickEvent);
      }

      // 3.2. Grab/Pinch Gesture (Start)
      if (lastGesture === 'Closed_Fist') {
          const grabEvent = new CustomEvent('desai:grab', { 
            detail: { x: screenX, y: screenY, element } 
          });
          window.dispatchEvent(grabEvent);
      }

      // 3.3. Grab/Pinch Gesture (End)
      if (lastGestureRef.current === 'Closed_Fist' && lastGesture !== 'Closed_Fist') {
          const releaseEvent = new CustomEvent('desai:release', { 
            detail: { x: screenX, y: screenY } 
          });
          window.dispatchEvent(releaseEvent);
      }

      // 3.4. Semantic Victory Gesture (Victory = Open Modes/Specialists)
      if (lastGesture === 'Victory') {
        const modelsEvent = new CustomEvent('desai:open-models');
        window.dispatchEvent(modelsEvent);
      }

      lastGestureRef.current = lastGesture;
      gestureTimeRef.current = Date.now();
    } else if (lastGesture === 'Thumb_Up') {
      // Hold Detection for 'Send'
      if (Date.now() - gestureTimeRef.current > 1000) {
        const sendEvent = new CustomEvent('desai:send-prompt');
        window.dispatchEvent(sendEvent);
        gestureTimeRef.current = Date.now() + 5000; // Debounce send
      }
    }

  }, [lastGesture, cursorPos, isEnabled, isReady]);

  return null;
}
