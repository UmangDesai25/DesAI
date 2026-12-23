'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function NeuralPulse() {
  const nodes = [
    { x: 50, y: 50, delay: 0 },
    { x: 30, y: 80, delay: 0.2 },
    { x: 70, y: 80, delay: 0.4 },
    { x: 50, y: 110, delay: 0.6 },
  ];

  const connections = [
    { from: 0, to: 1 },
    { from: 0, to: 2 },
    { from: 1, to: 3 },
    { from: 2, to: 3 },
  ];

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-6">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 160" className="w-full h-full drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]">
          {/* Animated Connections */}
          {connections.map((conn, i) => (
            <motion.line
              key={i}
              x1={nodes[conn.from].x}
              y1={nodes[conn.from].y}
              x2={nodes[conn.to].x}
              y2={nodes[conn.to].y}
              stroke="currentColor"
              className="text-primary/20"
              strokeWidth="1.5"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ 
                pathLength: [0, 1, 1],
                opacity: [0, 1, 0.2],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: nodes[conn.from].delay,
                ease: "easeInOut"
              }}
            />
          ))}

          {/* Glowing Nodes */}
          {nodes.map((node, i) => (
            <React.Fragment key={i}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="4"
                  fill="currentColor"
                  className="text-primary"
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5],
                    filter: ["blur(0px)", "blur(2px)", "blur(0px)"]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    delay: node.delay 
                  }}
                />
                <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r="8"
                    stroke="currentColor"
                    className="text-primary/30"
                    strokeWidth="1"
                    fill="none"
                    animate={{ 
                        scale: [1, 2, 1],
                        opacity: [0, 0.5, 0],
                    }}
                    transition={{ 
                        duration: 3, 
                        repeat: Infinity, 
                        delay: node.delay 
                    }}
                />
            </React.Fragment>
          ))}
        </svg>
      </div>
      
      <div className="space-y-2 text-center">
        <motion.p 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-xs font-black uppercase tracking-[0.4em] text-primary"
        >
          Neural Logic Chain Active
        </motion.p>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Synergizing community models...
        </p>
      </div>
    </div>
  );
}
