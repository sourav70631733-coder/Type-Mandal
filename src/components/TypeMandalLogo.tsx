import React from 'react';
import type { RankTier } from '../types/typing';

interface LogoProps {
  size?: number;
  className?: string;
}

export const TypeMandalLogo: React.FC<LogoProps> = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="tm-logo-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1C2330" />
        <stop offset="100%" stopColor="#0E1219" />
      </linearGradient>
      <linearGradient id="tm-logo-gold" x1="30" y1="18" x2="48" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F6C860" />
        <stop offset="100%" stopColor="#D4922A" />
      </linearGradient>
    </defs>
    {/* Outer rounded frame */}
    <rect width="64" height="64" rx="14" fill="url(#tm-logo-bg)" />
    {/* Mechanical keycap bevel */}
    <rect x="8.5" y="8.5" width="47" height="47" rx="9" fill="#18202D" stroke="#2F3B4F" strokeWidth="1.5" />
    {/* Keycap inner dish */}
    <rect x="13" y="12" width="38" height="36" rx="5.5" fill="#0F141C" stroke="#232C3C" strokeWidth="1" />
    {/* Architectural T */}
    <path d="M18.5 21H31V24.6H26.6V39.5H22.9V24.6H18.5V21Z" fill="#F3F6FA" />
    {/* Architectural M */}
    <path
      d="M32.5 39.5V21H36.1L39.6 29.4L43.1 21H46.7V39.5H43.1V28.7L40.3 35H38.9L36.1 28.7V39.5H32.5Z"
      fill="url(#tm-logo-gold)"
    />
    {/* Tactile home-row homing bar */}
    <rect x="27" y="43.5" width="10" height="2" rx="1" fill="url(#tm-logo-gold)" />
  </svg>
);

interface RankMedalIconProps {
  tier: RankTier;
  size?: number;
  className?: string;
}

export const RankMedalIcon: React.FC<RankMedalIconProps> = ({
  tier,
  size = 18,
  className = '',
}) => {
  const palette: Record<
    RankTier,
    { outer: string; inner: string; stroke: string; star: string }
  > = {
    beginner: {
      outer: '#64748B',
      inner: '#334155',
      stroke: '#94A3B8',
      star: '#CBD5E1',
    },
    bronze: {
      outer: '#D98E4A',
      inner: '#7C3F16',
      stroke: '#F2B880',
      star: '#FDE6C4',
    },
    silver: {
      outer: '#CBD5E1',
      inner: '#475569',
      stroke: '#E2E8F0',
      star: '#F8FAFC',
    },
    gold: {
      outer: '#F5C443',
      inner: '#92600A',
      stroke: '#FDE08D',
      star: '#FFF8DB',
    },
    platinum: {
      outer: '#38BDF8',
      inner: '#0C4A6E',
      stroke: '#BAE6FD',
      star: '#F0F9FF',
    },
  };

  const c = palette[tier];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Clean geometric shield/medallion */}
      <path
        d="M12 2.2L19.5 5.6V11.8C19.5 16.5 16.3 20.1 12 21.8C7.7 20.1 4.5 16.5 4.5 11.8V5.6L12 2.2Z"
        fill={c.inner}
        stroke={c.outer}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 4.6L17.4 7.1V11.7C17.4 15.2 15 17.9 12 19.3C9 17.9 6.6 15.2 6.6 11.7V7.1L12 4.6Z"
        stroke={c.stroke}
        strokeWidth="0.9"
        strokeOpacity="0.6"
        strokeLinejoin="round"
      />
      {tier === 'beginner' ? (
        <circle cx="12" cy="11.5" r="2.2" fill={c.star} />
      ) : (
        <path
          d="M12 7.8L13.15 10.15L15.75 10.52L13.86 12.35L14.31 14.94L12 13.71L9.69 14.94L10.14 12.35L8.25 10.52L10.85 10.15L12 7.8Z"
          fill={c.star}
        />
      )}
    </svg>
  );
};
