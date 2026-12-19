import { cn } from '@/utils/cn';

/**
 * Hand-authored editorial vector artworks used for slots where image-generation quota
 * was exhausted, and as supporting architectural/cartographic storytelling plates.
 * Every artwork strictly shares LYRA's forest (#12372A), midnight (#101C24),
 * emerald (#168C72), ivory (#F8F5EE), sand (#DCCCB5), and amber (#F4B942) palette.
 */

export function HeroAtmosphereIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 820"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heroSky" x1="0" y1="0" x2="1440" y2="820" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#101C24" />
          <stop offset="52%" stopColor="#12372A" />
          <stop offset="100%" stopColor="#184C3B" />
        </linearGradient>
        <radialGradient id="heroSun" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1060 220) rotate(130) scale(520 420)">
          <stop offset="0%" stopColor="#F4B942" stopOpacity="0.42" />
          <stop offset="48%" stopColor="#168C72" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#101C24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ridge1" x1="0" y1="420" x2="0" y2="820" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#164234" />
          <stop offset="100%" stopColor="#0E251D" />
        </linearGradient>
        <linearGradient id="ridge2" x1="0" y1="540" x2="0" y2="820" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F2D23" />
          <stop offset="100%" stopColor="#0A1916" />
        </linearGradient>
      </defs>

      <rect width="1440" height="820" fill="url(#heroSky)" />
      <rect width="1440" height="820" fill="url(#heroSun)" />

      {/* Distant Western Ghats / Himalayan Contour Ridges */}
      <path
        d="M0 440C180 370 360 475 560 410C760 345 940 310 1140 365C1280 403 1370 370 1440 340V820H0V440Z"
        fill="#153E30"
        fillOpacity="0.65"
      />
      <path
        d="M0 515C220 460 430 560 660 490C890 420 1090 455 1290 505C1360 522 1410 512 1440 500V820H0V515Z"
        fill="url(#ridge1)"
      />
      <path
        d="M0 610C260 565 490 650 760 590C1020 535 1230 595 1440 570V820H0V610Z"
        fill="url(#ridge2)"
      />

      {/* Topographic telemetry arcs & humanitarian supply corridors */}
      <g stroke="#DCCCB5" strokeOpacity="0.14" strokeWidth="1.2">
        <path d="M560 320C740 240 940 230 1160 280" strokeDasharray="5 7" />
        <path d="M620 470C810 380 1010 330 1230 410" strokeDasharray="4 6" />
        <path d="M740 600C920 510 1060 420 1270 460" />
      </g>

      {/* River bend reflecting golden recovery light */}
      <path
        d="M520 820C620 715 730 695 850 645C970 595 1040 535 1170 510C1255 494 1345 505 1440 528"
        stroke="#168C72"
        strokeOpacity="0.35"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M520 820C620 715 730 695 850 645C970 595 1040 535 1170 510"
        stroke="#F4B942"
        strokeOpacity="0.22"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Right-side network nodes representing connected relief camps & hubs */}
      <g>
        <circle cx="980" cy="295" r="24" stroke="#F4B942" strokeOpacity="0.3" strokeWidth="1.5" />
        <circle cx="980" cy="295" r="6" fill="#F4B942" />
        <circle cx="1175" cy="395" r="18" stroke="#168C72" strokeOpacity="0.45" strokeWidth="1.5" />
        <circle cx="1175" cy="395" r="5" fill="#168C72" />
        <circle cx="845" cy="465" r="16" stroke="#F8F5EE" strokeOpacity="0.35" strokeWidth="1.5" />
        <circle cx="845" cy="465" r="4.5" fill="#F8F5EE" />
        <circle cx="1075" cy="535" r="20" stroke="#F4B942" strokeOpacity="0.32" strokeWidth="1.5" />
        <circle cx="1075" cy="535" r="5.5" fill="#F4B942" />
      </g>
    </svg>
  );
}

export function GeographicContextArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 520"
      fill="none"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
    >
      <rect width="1200" height="520" fill="#12372A" />
      <path
        d="M0 160C180 120 320 220 520 175C720 130 890 65 1200 125V520H0V160Z"
        fill="#154434"
      />
      <path
        d="M0 290C240 245 430 330 670 280C890 235 1040 275 1200 245V520H0V290Z"
        fill="#102C22"
      />
      {/* Winding river basin */}
      <path
        d="M-30 410C180 350 320 390 480 320C640 250 790 270 960 200C1080 150 1160 175 1230 160"
        stroke="#168C72"
        strokeWidth="28"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M-30 410C180 350 320 390 480 320C640 250 790 270 960 200C1080 150 1160 175 1230 160"
        stroke="#A8BBA8"
        strokeWidth="2"
        strokeDasharray="8 10"
        strokeOpacity="0.55"
      />
      {/* Topographic elevation lines */}
      <g stroke="#DCCCB5" strokeOpacity="0.16" strokeWidth="1.2">
        <path d="M80 95C210 60 320 140 460 105C600 70 720 130 880 85" />
        <path d="M160 465C320 420 480 480 650 430C820 380 960 435 1130 395" />
      </g>
      {/* Logistics route corridors */}
      <path
        d="M220 365L445 270L735 280L975 185"
        stroke="#F4B942"
        strokeWidth="2.5"
        strokeDasharray="6 6"
      />
      {/* Sector markers */}
      {[
        { x: 220, y: 365, r: 9, c: '#F4B942' },
        { x: 445, y: 270, r: 10, c: '#F8F5EE' },
        { x: 735, y: 280, r: 9, c: '#168C72' },
        { x: 975, y: 185, r: 11, c: '#F4B942' },
      ].map((pt, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r={pt.r * 2} fill={pt.c} fillOpacity="0.18" />
          <circle cx={pt.x} cy={pt.y} r={pt.r} fill={pt.c} />
        </g>
      ))}
    </svg>
  );
}

export function VolunteerDeliveryArtwork({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 600" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
      <rect width="480" height="600" fill="#EAE1D1" />
      <circle cx="360" cy="120" r="85" fill="#F4B942" fillOpacity="0.35" />
      <path d="M0 390C110 345 240 420 360 365C420 340 455 355 480 365V600H0V390Z" fill="#A8BBA8" fillOpacity="0.55" />
      <path d="M0 465C140 430 280 495 480 440V600H0V465Z" fill="#12372A" />
      {/* Rural community shelter silhouette */}
      <path d="M70 435L160 365L250 435V520H70V435Z" fill="#F8F5EE" stroke="#12372A" strokeWidth="3" />
      <path d="M54 440L160 356L266 440" stroke="#12372A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="135" y="455" width="44" height="65" rx="4" fill="#DCCCB5" />
      {/* Stacked supply crates */}
      <rect x="290" y="440" width="66" height="54" rx="6" fill="#DCCCB5" stroke="#12372A" strokeWidth="3" />
      <rect x="305" y="394" width="52" height="46" rx="6" fill="#F4B942" stroke="#12372A" strokeWidth="3" />
      <path d="M290 465H356" stroke="#12372A" strokeWidth="2.5" />
      <circle cx="290" cy="300" r="24" fill="#168C72" fillOpacity="0.2" />
      <path d="M240 310C268 292 292 292 325 310" stroke="#168C72" strokeWidth="3" strokeDasharray="4 4" />
    </svg>
  );
}

export function CategoryIllustration({
  code,
  className,
}: {
  code: 'FOOD' | 'MEDICAL' | 'SHELTER' | 'CLOTHING' | 'HYGIENE' | 'WATER';
  className?: string;
}) {
  if (code === 'FOOD') {
    return (
      <svg viewBox="0 0 400 300" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
        <rect width="400" height="300" fill="#EFE7D8" />
        <circle cx="310" cy="70" r="56" fill="#F4B942" fillOpacity="0.28" />
        <rect x="52" y="132" width="136" height="114" rx="14" fill="#DCCCB5" stroke="#12372A" strokeWidth="3" />
        <rect x="74" y="156" width="92" height="24" rx="6" fill="#F8F5EE" />
        <circle cx="268" cy="186" r="68" fill="#12372A" />
        <circle cx="268" cy="186" r="54" fill="#F8F5EE" />
        <circle cx="268" cy="186" r="38" fill="#F4B942" fillOpacity="0.7" />
        <path d="M104 92C118 76 138 78 148 96" stroke="#168C72" strokeWidth="4" strokeLinecap="round" />
        <path d="M140 94C154 78 174 80 184 98" stroke="#168C72" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (code === 'MEDICAL') {
    return (
      <svg viewBox="0 0 400 300" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
        <rect width="400" height="300" fill="#E8EFEA" />
        <rect x="86" y="88" width="228" height="156" rx="22" fill="#F8F5EE" stroke="#12372A" strokeWidth="3.5" />
        <path d="M155 88V66C155 58 161 52 169 52H231C239 52 245 58 245 66V88" stroke="#12372A" strokeWidth="3.5" />
        <rect x="184" y="128" width="32" height="78" rx="6" fill="#C73D3D" />
        <rect x="161" y="151" width="78" height="32" rx="6" fill="#C73D3D" />
        <circle cx="316" cy="74" r="22" fill="#168C72" fillOpacity="0.22" />
      </svg>
    );
  }
  if (code === 'SHELTER') {
    return (
      <svg viewBox="0 0 400 300" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
        <rect width="400" height="300" fill="#E9E3D7" />
        <path d="M0 225H400V300H0V225Z" fill="#A8BBA8" fillOpacity="0.55" />
        <path d="M64 232L200 94L336 232H64Z" fill="#12372A" />
        <path d="M154 232L200 144L246 232H154Z" fill="#F4B942" />
        <path d="M200 94L200 232" stroke="#F8F5EE" strokeWidth="3" />
        <circle cx="318" cy="74" r="30" fill="#F4B942" fillOpacity="0.42" />
      </svg>
    );
  }
  if (code === 'CLOTHING') {
    return (
      <svg viewBox="0 0 400 300" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
        <rect width="400" height="300" fill="#EFEAE0" />
        <rect x="74" y="176" width="252" height="44" rx="12" fill="#12372A" />
        <rect x="86" y="132" width="228" height="44" rx="12" fill="#168C72" />
        <rect x="98" y="88" width="204" height="44" rx="12" fill="#DCCCB5" stroke="#12372A" strokeWidth="2.5" />
        <rect x="174" y="76" width="52" height="156" rx="6" fill="#F4B942" fillOpacity="0.82" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 300" fill="none" className={cn('h-full w-full', className)} aria-hidden="true">
      <rect width="400" height="300" fill="#E6EFEA" />
      <rect x="116" y="76" width="94" height="162" rx="18" fill="#F8F5EE" stroke="#12372A" strokeWidth="3" />
      <rect x="144" y="54" width="38" height="22" rx="6" fill="#168C72" />
      <circle cx="163" cy="158" r="24" fill="#168C72" fillOpacity="0.22" />
      <path d="M163 138C173 152 178 160 178 167C178 175 171 182 163 182C155 182 148 175 148 167C148 160 153 152 163 138Z" fill="#168C72" />
      <rect x="234" y="136" width="66" height="102" rx="14" fill="#DCCCB5" stroke="#12372A" strokeWidth="3" />
      <circle cx="267" cy="108" r="14" fill="#F4B942" />
    </svg>
  );
}

export function HumanityTogetherArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sunsetBg" x1="0" y1="0" x2="1440" y2="600" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12372A" />
          <stop offset="58%" stopColor="#1C4A39" />
          <stop offset="100%" stopColor="#855E24" />
        </linearGradient>
        <radialGradient id="sunsetGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1050 280) rotate(90) scale(340 480)">
          <stop offset="0%" stopColor="#F4B942" stopOpacity="0.58" />
          <stop offset="60%" stopColor="#168C72" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#12372A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="600" fill="url(#sunsetBg)" />
      <rect width="1440" height="600" fill="url(#sunsetGlow)" />
      <path d="M0 400C240 340 480 420 740 365C1010 305 1230 355 1440 320V600H0V400Z" fill="#0F2C22" />
      <path d="M0 475C320 435 640 500 980 450C1190 420 1340 445 1440 430V600H0V475Z" fill="#0A1A17" />
      {/* Interconnected humanity beacon arcs */}
      <path d="M220 460C480 280 960 280 1220 460" stroke="#F4B942" strokeOpacity="0.28" strokeWidth="2.5" strokeDasharray="6 8" />
      <path d="M360 470C580 340 860 340 1080 470" stroke="#F8F5EE" strokeOpacity="0.22" strokeWidth="2" />
      <circle cx="720" cy="316" r="10" fill="#F4B942" />
      <circle cx="720" cy="316" r="28" stroke="#F4B942" strokeOpacity="0.35" strokeWidth="1.5" />
    </svg>
  );
}
