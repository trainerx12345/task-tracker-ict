import React from 'react';
import { StatusType, PriorityType } from '../types';

// --- Badge Component ---
export const Badge: React.FC<{ type: StatusType | PriorityType; className?: string }> = ({ type, className = '' }) => {
  let colors = 'bg-notion-pill-gray text-notion-pill-grayText';

  switch (type) {
    case 'In Progress':
    case 'Medium':
      colors = 'bg-notion-pill-orange text-notion-pill-orangeText';
      break;
    case 'Maintenance':
    case 'High':
      colors = 'bg-notion-pill-purple text-notion-pill-purpleText'; // Matches screenshot "Maintenance" purple
      if (type === 'High') colors = 'bg-notion-pill-red text-notion-pill-redText';
      break;
    case 'Done':
      colors = 'bg-notion-pill-green text-notion-pill-greenText';
      break;
    default:
      colors = 'bg-notion-pill-gray text-notion-pill-grayText';
  }

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium whitespace-nowrap ${colors} ${className}`}>
      {type}
    </span>
  );
};

// --- Progress Bar Component ---
export const ProgressBar: React.FC<{ percentage: number }> = ({ percentage }) => {
  let barColor = 'bg-blue-500';
  if (percentage === 100) barColor = 'bg-green-500';
  
  return (
    <div className="flex items-center gap-2 w-full max-w-[140px]">
      <span className="text-xs text-notion-textDim w-9 text-right font-variant-numeric tabular-nums">
        {percentage.toFixed(0)}%
      </span>
      <div className="flex-1 h-1.5 bg-notion-border rounded-full overflow-hidden">
        <div 
          className={`h-full ${barColor} transition-all duration-500 ease-out`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

// --- Avatar Component ---
export const Avatar: React.FC<{ name: string; url?: string; size?: 'sm' | 'md' }> = ({ name, url, size = 'sm' }) => {
  const sizeClasses = size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-8 h-8 text-xs';
  
  return (
    <div className={`${sizeClasses} rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-purple-500 to-blue-500 text-white shrink-0 border border-notion-border`} title={name}>
      {url ? (
        <img src={url} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{name.charAt(0)}</span>
      )}
    </div>
  );
};

// --- Icon Wrapper ---
export const IconWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-notion-textDim w-5 h-5 flex items-center justify-center mr-1">
    {children}
  </span>
);

// --- Checkbox ---
export const Checkbox: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <div 
    onClick={onChange}
    className={`
      w-4 h-4 rounded-[3px] border cursor-pointer flex items-center justify-center transition-colors
      ${checked ? 'bg-blue-500 border-blue-500' : 'bg-transparent border-notion-textDim hover:bg-notion-hover'}
    `}
  >
    {checked && (
      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
      </svg>
    )}
  </div>
);
