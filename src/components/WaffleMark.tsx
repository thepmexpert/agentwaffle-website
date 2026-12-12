import React from 'react';

interface WaffleMarkProps {
  className?: string;
  accent?: boolean;
}

export const WaffleMark: React.FC<WaffleMarkProps> = ({ className = 'w-5 h-5', accent = true }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect x="9.25" y="2" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect
        x="16.5"
        y="2"
        width="5.5"
        height="5.5"
        rx="1.25"
        fill={accent ? '#C97A10' : 'currentColor'}
      />
      <rect x="2" y="9.25" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect
        x="9.25"
        y="9.25"
        width="5.5"
        height="5.5"
        rx="1.25"
        fill={accent ? '#C97A10' : 'currentColor'}
      />
      <rect x="16.5" y="9.25" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect x="2" y="16.5" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect x="9.25" y="16.5" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
      <rect x="16.5" y="16.5" width="5.5" height="5.5" rx="1.25" fill="currentColor" />
    </svg>
  );
};
