import React from 'react';

export const SentryIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path 
      d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12" 
      stroke="#582A91" 
      strokeWidth="2.5" 
      strokeLinecap="round"
    />
    <path 
      d="M12 8L16 12L12 16" 
      stroke="#582A91" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
    <path d="M8 12H16" stroke="#582A91" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);
