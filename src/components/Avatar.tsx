import React from 'react';
import { cn } from '../lib/utils';

interface Props {
  displayName?: string;
  senderId: string;
  email?: string;
  className?: string;
}

// Muted, earthy tints with dark initials; readable in both themes.
const TINTS = [
  'bg-[#E9C9B5] text-[#7A2E12]', // clay
  'bg-[#CFDCC8] text-[#2E5032]', // sage
  'bg-[#C9D4E3] text-[#24406B]', // slate blue
  'bg-[#EBD9A8] text-[#6B4E0E]', // ochre
  'bg-[#DCCBDD] text-[#5B2E5E]', // plum
  'bg-[#D6D3CB] text-[#3D3932]', // stone
];

const initialsFor = (displayName?: string, email?: string) => {
  const source = displayName?.trim() || email?.trim() || '';
  if (!source) return 'U';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return source[0].toUpperCase();
};

const tintFor = (senderId: string) => {
  if (!senderId) return TINTS[0];
  let hash = 0;
  for (let i = 0; i < senderId.length; i++) hash = (hash * 31 + senderId.charCodeAt(i)) | 0;
  return TINTS[Math.abs(hash) % TINTS.length];
};

export const Avatar: React.FC<Props> = ({ displayName, senderId, email, className }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-[9px] flex items-center justify-center font-semibold select-none shrink-0',
      tintFor(senderId),
      className
    )}
  >
    {initialsFor(displayName, email)}
  </div>
);
