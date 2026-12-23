import React from 'react';

export const PerplexityIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="xMidYMid"
  >
    <path d="M12 2V22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M3.35 7L20.65 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M20.65 7L3.35 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>
);
