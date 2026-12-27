interface LakbayCrestProps {
  className?: string;
}

export function LakbayCrest({ className = 'w-10 h-10' }: LakbayCrestProps) {
  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="68" height="68" rx="18" fill="#0B2259" />
      <rect
        x="5.5"
        y="5.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="url(#crestGold)"
        strokeWidth="1.6"
      />
      {/* Sun / Heritage Halo */}
      <circle cx="36" cy="23" r="8" fill="url(#sunGlow)" fillOpacity="0.9" />
      {/* Sierra Madre Ridges */}
      <path d="M12 43L25 25L35 36L45 22L60 43H12Z" fill="#1D56B8" />
      <path d="M25 25L36 16L45 22L35 36L25 25Z" fill="#D9A441" fillOpacity="0.88" />
      {/* Baroque Church Arch Accent */}
      <path
        d="M31 43V34.5C31 31.7386 33.2386 29.5 36 29.5C38.7614 29.5 41 31.7386 41 34.5V43H31Z"
        fill="#FAF8F4"
      />
      <circle cx="36" cy="34.5" r="1.8" fill="#0B2259" />
      {/* Angat River Ribbons */}
      <path
        d="M12 49C19 45 27 53 36 49C45 45 53 53 60 49"
        stroke="#F2D28B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M16 55.5C23 52.5 29 58.5 36 55.5C43 52.5 49 58.5 56 55.5"
        stroke="#6FB1FF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="crestGold" x1="8" y1="6" x2="64" y2="66" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F2D28B" />
          <stop offset="0.5" stopColor="#D9A441" />
          <stop offset="1" stopColor="#9C6D19" />
        </linearGradient>
        <radialGradient
          id="sunGlow"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(36 23) rotate(90) scale(10)"
        >
          <stop stopColor="#FFF3C4" />
          <stop offset="1" stopColor="#D9A441" stopOpacity="0.2" />
        </radialGradient>
      </defs>
    </svg>
  );
}
