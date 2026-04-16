import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      <g transform="translate(15, 15)">
        <rect 
          x="20" y="10" width="50" height="14" rx="7" 
          fill="currentColor" 
          transform="skewX(-25)"
        />
        <rect 
          x="10" y="32" width="50" height="14" rx="7" 
          fill="currentColor" 
          transform="skewX(-25)"
        />
        <rect 
          x="0" y="54" width="50" height="14" rx="7" 
          fill="currentColor" 
          transform="skewX(-25)"
        />
      </g>
    </svg>
  );
};
