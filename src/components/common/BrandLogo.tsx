import { cn } from '@/utils/cn';

interface BrandLogoProps {
  compact?: boolean;
  lightText?: boolean;
  monochrome?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LyraMark({
  monochrome = false,
  lightOnDark = false,
  className = 'h-9 w-9',
}: {
  monochrome?: boolean;
  lightOnDark?: boolean;
  className?: string;
}) {
  const bgFill = monochrome
    ? 'currentColor'
    : lightOnDark
      ? '#168C72'
      : '#12372A';
  const arcPrimary = monochrome ? '#ffffff' : '#168C72';
  const arcSecondary = monochrome ? '#ffffff' : '#F8F5EE';
  const spineStroke = monochrome ? '#ffffff' : '#DCCCB5';
  const beaconFill = monochrome ? '#ffffff' : '#F4B942';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <rect
        width="64"
        height="64"
        rx="16"
        fill={bgFill}
        fillOpacity={monochrome ? 0.14 : 1}
      />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        stroke={monochrome ? 'currentColor' : '#168C72'}
        strokeOpacity={monochrome ? 0.3 : 0.35}
        strokeWidth="1.5"
      />
      {/* Converging relief arc */}
      <path
        d="M17 45C17 31 23.8 20 32 20C40.2 20 47 31 47 45"
        stroke={lightOnDark && !monochrome ? '#A8BBA8' : arcPrimary}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Interconnected community cradle */}
      <path
        d="M13 27C19 35.5 25.2 40.5 32 42C38.8 40.5 45 35.5 51 27"
        stroke={arcSecondary}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Coordination axis */}
      <path
        d="M32 14V46"
        stroke={spineStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="2 4"
      />
      {/* Guiding beacon */}
      <circle cx="32" cy="17.5" r="4.4" fill={beaconFill} />
      {/* Community & field nodes */}
      <circle cx="17" cy="45" r="3.4" fill={arcSecondary} />
      <circle cx="47" cy="45" r="3.4" fill={arcSecondary} />
      <circle
        cx="32"
        cy="42"
        r="3.8"
        fill={monochrome ? 'currentColor' : '#168C72'}
        stroke={arcSecondary}
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  lightText = false,
  monochrome = false,
  showTagline = false,
  size = 'md',
  className,
}: BrandLogoProps) {
  const markSize =
    size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <LyraMark
        monochrome={monochrome}
        lightOnDark={lightText}
        className={cn(markSize, 'shadow-sm transition-transform duration-200')}
      />
      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-display font-extrabold tracking-[0.12em]',
                size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg',
                lightText
                  ? 'text-lyra-ivory'
                  : 'text-lyra-forest dark:text-lyra-ivory'
              )}
            >
              LYRA
            </span>
            <span
              className={cn(
                'inline-block h-1.5 w-1.5 rounded-full',
                monochrome ? 'bg-current' : 'bg-lyra-amber'
              )}
              aria-hidden="true"
            />
          </div>
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-[0.06em] uppercase',
              lightText
                ? 'text-lyra-sage'
                : 'text-muted-foreground'
            )}
          >
            {showTagline
              ? 'Connecting Resources. Restoring Lives.'
              : 'Humanitarian Coordination'}
          </span>
        </div>
      )}
    </div>
  );
}
