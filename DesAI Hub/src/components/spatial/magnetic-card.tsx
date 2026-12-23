'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { useMotion } from './motion-provider';

interface MagneticCardProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticCard({ children, strength = 40, className }: MagneticCardProps) {
  const { cursorPos, isEnabled } = useMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useSpring(0, { damping: 20, stiffness: 150 });
  const y = useSpring(0, { damping: 20, stiffness: 150 });
  const rotateX = useSpring(0, { damping: 20, stiffness: 150 });
  const rotateY = useSpring(0, { damping: 20, stiffness: 150 });
  const scale = useSpring(1, { damping: 20, stiffness: 150 });

  useEffect(() => {
    if (!isEnabled || !cardRef.current) {
        x.set(0);
        y.set(0);
        rotateX.set(0);
        rotateY.set(0);
        scale.set(1);
        return;
    }

    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const screenX = cursorPos.x * window.innerWidth;
    const screenY = cursorPos.y * window.innerHeight;

    const distanceX = screenX - centerX;
    const distanceY = screenY - centerY;
    const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2);

    // Magnetic zone: 300px
    if (distance < 300) {
        const factor = (300 - distance) / 300;
        x.set(distanceX * factor * (strength / 100));
        y.set(distanceY * factor * (strength / 100));
        rotateX.set(-distanceY * factor * 0.1);
        rotateY.set(distanceX * factor * 0.1);
        scale.set(1 + 0.05 * factor);
    } else {
        x.set(0);
        y.set(0);
        rotateX.set(0);
        rotateY.set(0);
        scale.set(1);
    }
  }, [cursorPos, isEnabled, x, y, rotateX, rotateY, scale, strength]);

  return (
    <motion.div
      ref={cardRef}
      style={{
        x,
        y,
        rotateX,
        rotateY,
        scale,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
