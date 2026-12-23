'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useMotion } from '@/components/spatial/motion-provider';
import { cn } from '@/lib/utils';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
}

export function TiltCard({ children, className, depth = 20 }: TiltCardProps) {
  const { cursorPos, isEnabled } = useMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  // Mouse/Hand position values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [depth, -depth]), { damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-depth, depth]), { damping: 20 });

  // Handle spatial tracking
  useEffect(() => {
    if (!isEnabled || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const cardCenterX = (rect.left + rect.right) / 2 / window.innerWidth;
    const cardCenterY = (rect.top + rect.bottom) / 2 / window.innerHeight;

    // Displacement from hand to card center
    const dx = cursorPos.x - cardCenterX;
    const dy = cursorPos.y - cardCenterY;

    // Only tilt if hand is relatively close (normalized space)
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 0.3) {
      x.set(dx * 4);
      y.set(dy * 4);
    } else {
      x.set(0);
      y.set(0);
    }
  }, [cursorPos, isEnabled]);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isEnabled) return; // Hand motion takes priority
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = (mouseX / width) - 0.5;
    const yPct = (mouseY / height) - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const onMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "relative transition-shadow duration-300",
        className
      )}
    >
      <div 
        style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}
        className={cn("w-full h-full", className)}
      >
        {children}
      </div>
      
      {/* 3D Glare Filter */}
      <motion.div
        style={{
          background: useTransform(
            [x, y],
            ([vx, vy]: any) => `radial-gradient(circle at ${50 + vx * 100}% ${50 + vy * 100}%, rgba(255,255,255,0.08) 0%, transparent 80%)`
          )
        }}
        className="absolute inset-0 pointer-events-none rounded-[inherit]"
      />
    </motion.div>
  );
}
