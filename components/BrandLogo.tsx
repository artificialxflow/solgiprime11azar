import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  collapsed?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  variant = 'dark',
  collapsed = false,
  size = 'md',
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 46 : 38;
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="solgiGoldStroke" x1="12" y1="9" x2="52" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E9C963" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#AA771C" />
          </linearGradient>
        </defs>
        <rect
          width="64"
          height="64"
          rx="16"
          fill={isDark ? '#1B1F27' : '#111318'}
          stroke="#D4AF37"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />
        <path
          d="M32 9L52 24.5L32 55L12 24.5L32 9Z"
          stroke="url(#solgiGoldStroke)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M32 9L42 24.5L32 45L22 24.5L32 9Z"
          fill="#D4AF37"
          fillOpacity="0.24"
        />
        <path d="M12 24.5H52" stroke="url(#solgiGoldStroke)" strokeWidth="2" />
        <path
          d="M25.5 21.5H38.5L34.5 28.5H27.5L35 39"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 17.5H40"
          stroke="#F3D97E"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-bold tracking-normal ${
              size === 'lg' ? 'text-xl' : 'text-[15px]'
            } ${isDark ? 'text-white' : 'text-[#111318]'}`}
          >
            سلگی پرایم
          </span>
          <span
            className={`text-[10px] font-bold tracking-wide ${
              isDark ? 'text-[#E5C35B]' : 'text-[#AA771C]'
            }`}
          >
            SOLGI PRIME · ۱۸K
          </span>
        </div>
      )}
    </div>
  );
}
