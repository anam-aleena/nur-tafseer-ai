
import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32'
  };

  return (
    <div className={`relative group ${sizeClasses[size]} ${className}`}>
      {/* Outer Glow */}
      <div className="absolute inset-0 bg-emerald-500/30 blur-xl rounded-full scale-125 group-hover:scale-150 transition-transform duration-700 animate-pulse"></div>
      
      {/* The SVG Emblem */}
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-full h-full drop-shadow-2xl transition-transform duration-500 group-hover:rotate-12"
      >
        {/* Background Star Shape */}
        <path 
          d="M50 5L61.2 38.8H95L67.6 59.7L78.8 93.5L50 72.6L21.2 93.5L32.4 59.7L5 38.8H38.8L50 5Z" 
          fill="url(#logo-gradient)" 
          className="opacity-90"
        />
        
        {/* Geometric Overlays */}
        <circle cx="50" cy="50" r="22" stroke="white" strokeWidth="0.5" strokeOpacity="0.3" />
        <path 
          d="M50 20L58.6 41.4H81.4L63 54.8L71.6 76.2L50 62.8L28.4 76.2L37 54.8L18.6 41.4H41.4L50 20Z" 
          fill="white" 
          fillOpacity="0.2" 
        />
        
        {/* Core "Nur" Point */}
        <circle cx="50" cy="50" r="8" fill="white" className="animate-pulse">
          <animate attributeName="r" values="6;9;6" dur="3s" repeatCount="indefinite" />
        </circle>

        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#10b981" />
            <stop offset="0.5" stopColor="#059669" />
            <stop offset="1" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

export default Logo;
