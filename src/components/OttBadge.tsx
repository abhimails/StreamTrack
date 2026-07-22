import React from 'react';
import { OttPlatform } from '../types';

interface OttBadgeProps {
  platform: OttPlatform;
  size?: 'sm' | 'md' | 'lg';
}

export const OTT_COLORS: Record<OttPlatform, { bg: string; text: string; border: string }> = {
  'Netflix': { bg: 'bg-red-950/80', text: 'text-red-400', border: 'border-red-600/40' },
  'Prime Video': { bg: 'bg-sky-950/80', text: 'text-sky-400', border: 'border-sky-500/40' },
  'Disney+ Hotstar': { bg: 'bg-blue-950/80', text: 'text-blue-300', border: 'border-blue-500/40' },
  'JioCinema': { bg: 'bg-pink-950/80', text: 'text-pink-400', border: 'border-pink-500/40' },
  'Zee5': { bg: 'bg-purple-950/80', text: 'text-purple-300', border: 'border-purple-500/40' },
  'SonyLIV': { bg: 'bg-amber-950/80', text: 'text-amber-400', border: 'border-amber-500/40' },
};

export const OttBadge: React.FC<OttBadgeProps> = ({ platform, size = 'md' }) => {
  const style = OTT_COLORS[platform] || { bg: 'bg-zinc-800', text: 'text-zinc-300', border: 'border-zinc-700' };

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 font-medium tracking-wide',
    md: 'text-xs px-2.5 py-1 font-semibold tracking-wide',
    lg: 'text-sm px-3 py-1.5 font-bold tracking-wide',
  }[size];

  return (
    <span
      id={`ott-badge-${platform.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
      className={`inline-flex items-center gap-1 rounded-md border backdrop-blur-md shadow-sm transition-all hover:scale-105 ${style.bg} ${style.text} ${style.border} ${sizeClasses}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
      {platform}
    </span>
  );
};
