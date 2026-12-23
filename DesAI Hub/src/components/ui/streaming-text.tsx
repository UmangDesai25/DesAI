'use client';

import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { useNeuralStream } from '@/hooks/use-neural-stream';
import { cn } from '@/lib/utils';

interface StreamingTextProps {
  content: string;
  speed?: number;
  className?: string;
  onComplete?: () => void;
}

export function StreamingText({ content, speed = 30, className, onComplete }: StreamingTextProps) {
  const { displayedText, isStreaming } = useNeuralStream(content, { speed, onComplete });

  return (
    <div className={cn("relative leading-relaxed", className)}>
      <ReactMarkdown 
        components={{
          p: ({ children }) => <span className="mb-4 last:mb-0 inline">{children}</span>,
        }}
      >
        {displayedText}
      </ReactMarkdown>
      
      {isStreaming && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          className="inline-block align-middle ml-1 bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]"
          style={{ 
            width: '12px', // Very thick block as requested
            height: '1.2em',
            marginTop: '-0.2em'
          }}
        />
      )}
    </div>
  );
}
