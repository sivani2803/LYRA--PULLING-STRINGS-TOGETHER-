import { cn } from '@/utils/cn';

/**
 * Custom editorial & humanitarian network graphics for LYRA 2.0.
 * Built as pure vector motifs to reinforce brand identity without generic stock icons.
 */

export function ConstellationDivider({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 24"
      fill="none"
      className={cn('h-6 w-80 max-w-full', className)}
      aria-hidden="true"
    >
      <path
        d="M8 12C56 4 104 20 160 12C216 4 264 20 312 12"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.25"
        strokeDasharray="3 4"
      />
      <circle cx="8" cy="12" r="3" fill="#168C72" />
      <circle cx="84" cy="11" r="2.5" fill="#DCCCB5" />
      <circle cx="160" cy="12" r="4" fill="#F4B942" />
      <circle cx="236" cy="13" r="2.5" fill="#DCCCB5" />
      <circle cx="312" cy="12" r="3" fill="#168C72" />
    </svg>
  );
}

export function TopographicBackdrop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      className={cn('pointer-events-none select-none', className)}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.1">
        <path d="M-40 120C90 60 190 190 320 140C450 90 520 190 640 130" />
        <path d="M-40 165C95 105 195 235 325 185C455 135 525 235 645 175" />
        <path d="M-40 210C100 150 200 280 330 230C460 180 530 280 650 220" />
        <path d="M-40 255C105 195 205 325 335 275C465 225 535 325 655 265" />
        <path d="M-40 75C85 15 185 145 315 95C445 45 515 145 635 85" />
      </g>
      <circle cx="185" cy="145" r="4" fill="#168C72" fillOpacity="0.3" />
      <circle cx="325" cy="185" r="5" fill="#F4B942" fillOpacity="0.4" />
      <circle cx="468" cy="136" r="4" fill="#168C72" fillOpacity="0.3" />
      <path
        d="M185 145Q255 120 325 185T468 136"
        stroke="#168C72"
        strokeOpacity="0.22"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
    </svg>
  );
}

export function AssistantNetworkArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 120"
      fill="none"
      className={cn('w-full max-w-[220px]', className)}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="224" height="104" rx="18" fill="#12372A" fillOpacity="0.06" />
      <path
        d="M42 78C72 34 114 34 120 60C126 86 168 86 198 42"
        stroke="#168C72"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M42 44C82 64 102 88 120 60C138 32 160 54 198 76"
        stroke="#DCCCB5"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="42" cy="44" r="6" fill="#12372A" />
      <circle cx="42" cy="78" r="6" fill="#168C72" />
      <circle cx="198" cy="42" r="6" fill="#168C72" />
      <circle cx="198" cy="76" r="6" fill="#12372A" />
      <circle cx="120" cy="60" r="14" fill="#12372A" />
      <circle cx="120" cy="60" r="20" stroke="#F4B942" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="120" cy="60" r="6" fill="#F4B942" />
    </svg>
  );
}
