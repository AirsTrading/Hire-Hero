import React from 'react';

export default function Logo({ size = 'md', dark = false }) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-3xl', xl: 'text-4xl' };
  const iconSizes = { sm: 28, md: 36, lg: 44, xl: 56 };
  const s = iconSizes[size] || 36;

  return (
    <div className="flex items-center gap-2.5">
      {/* Bridge SVG icon */}
      <svg width={s} height={s} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="44" height="44" rx="10" fill="#0D1B2A" />
        {/* Bridge arc */}
        <path d="M6 30 Q22 10 38 30" stroke="#FFD60A" strokeWidth="3" fill="none" strokeLinecap="round"/>
        {/* Bridge road */}
        <line x1="4" y1="30" x2="40" y2="30" stroke="#FFD60A" strokeWidth="2.5" strokeLinecap="round"/>
        {/* Left pillar */}
        <line x1="13" y1="30" x2="13" y2="36" stroke="#FFD60A" strokeWidth="2.5" strokeLinecap="round"/>
        {/* Right pillar */}
        <line x1="31" y1="30" x2="31" y2="36" stroke="#FFD60A" strokeWidth="2.5" strokeLinecap="round"/>
        {/* Car symbol (left side) */}
        <rect x="5" y="20" width="10" height="6" rx="1.5" fill="#FFD60A" opacity="0.7"/>
        <circle cx="7.5" cy="27" r="1.5" fill="#FFD60A" opacity="0.7"/>
        <circle cx="12.5" cy="27" r="1.5" fill="#FFD60A" opacity="0.7"/>
        {/* Document symbol (right side) */}
        <rect x="29" y="18" width="10" height="12" rx="1.5" fill="#FFD60A" opacity="0.7"/>
        <line x1="31" y1="22" x2="37" y2="22" stroke="#0D1B2A" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="31" y1="25" x2="37" y2="25" stroke="#0D1B2A" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="31" y1="28" x2="34" y2="28" stroke="#0D1B2A" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
      <div>
        <div className={`font-bold tracking-tight leading-none ${sizes[size]} ${dark ? 'text-navy-900' : 'text-white'}`}>
          AutoClaim<span className="text-yellow-500">Bridge</span>
        </div>
        {(size === 'md' || size === 'lg' || size === 'xl') && (
          <div className={`text-xs font-medium tracking-wider leading-none mt-0.5 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
            CONNECTING TRADE TO CLAIMS
          </div>
        )}
      </div>
    </div>
  );
}
