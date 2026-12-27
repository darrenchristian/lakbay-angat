import { useId } from 'react';
import type { LogoBackdropSettings, SiteSettings } from '@/types/tourism';

export const DEFAULT_LOGO_BACKDROP: LogoBackdropSettings = {
  enabled: true,
  shape: 'auto-contour',
  color: '#FFFFFF',
  paddingPx: 5,
};

export function resolveNavbarLogoUrl(settings: SiteSettings): string {
  const source = settings.navbarLogo?.source ?? 'tourism-office';
  if (source === 'custom' && settings.navbarLogo?.customLogoUrl?.trim()) {
    return settings.navbarLogo.customLogoUrl.trim();
  }
  if (source === 'angat-seal') {
    return settings.logos.angatSeal;
  }
  return settings.logos.tourismOffice || settings.logos.angatSeal;
}

export function resolveNavbarLogoAlt(settings: SiteSettings): string {
  const source = settings.navbarLogo?.source ?? 'tourism-office';
  if (source === 'angat-seal') return 'Official Seal of Bayan ng Angat, Bulacan';
  if (source === 'custom') return `${settings.brandName} Logo`;
  return 'Angat Tourism Office — Explore the Sweetness of Angat';
}

interface BrandLogoBadgeProps {
  src: string;
  alt: string;
  backdrop?: LogoBackdropSettings;
  className?: string;
  imgClassName?: string;
  contourScale?: number;
}

/**
 * Renders a logo with optional shape-matched background padding:
 * - `auto-contour`: true rounded die-cut sticker outline tracing the exact transparent PNG silhouette
 * - `arch` / `circle` / `rounded`: crisp CSS geometric badge with adjustable padding & color
 * - `none` (or disabled): clean transparent PNG with subtle drop shadow
 */
export function BrandLogoBadge({
  src,
  alt,
  backdrop = DEFAULT_LOGO_BACKDROP,
  className = '',
  imgClassName = '',
  contourScale = 1,
}: BrandLogoBadgeProps) {
  const rawId = useId();
  const filterId = `logo-contour-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const active = backdrop.enabled && backdrop.shape !== 'none' && backdrop.paddingPx > 0;
  const color = backdrop.color || '#FFFFFF';

  if (!active) {
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={src}
          alt={alt}
          className={`object-contain drop-shadow-[0_6px_14px_rgba(4,13,36,0.55)] ${imgClassName}`}
        />
      </span>
    );
  }

  if (backdrop.shape === 'auto-contour') {
    const radius = Math.max(0.8, backdrop.paddingPx * contourScale * 0.85);
    const blur = Math.max(0.5, radius * 0.3);

    return (
      <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
        >
          <defs>
            <filter
              id={filterId}
              x="-30%"
              y="-30%"
              width="160%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feMorphology
                in="SourceAlpha"
                operator="dilate"
                radius={radius}
                result="dilated"
              />
              <feGaussianBlur in="dilated" stdDeviation={blur} result="smoothed" />
              <feComponentTransfer in="smoothed" result="solidMask">
                <feFuncA type="linear" slope="22" intercept="-7" />
              </feComponentTransfer>
              <feFlood floodColor={color} floodOpacity="1" result="bgFill" />
              <feComposite in="bgFill" in2="solidMask" operator="in" result="sticker" />
              <feMerge result="composed">
                <feMergeNode in="sticker" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
              <feDropShadow
                in="composed"
                dx="0"
                dy="3"
                stdDeviation="4.5"
                floodColor="#040D24"
                floodOpacity="0.42"
              />
            </filter>
          </defs>
        </svg>

        <img
          src={src}
          alt={alt}
          style={{ filter: `url(#${filterId})` }}
          className={`object-contain ${imgClassName}`}
        />
      </span>
    );
  }

  const shapeClass =
    backdrop.shape === 'circle'
      ? 'rounded-full'
      : backdrop.shape === 'arch'
      ? 'rounded-t-full rounded-b-2xl'
      : 'rounded-2xl';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 shadow-[0_8px_22px_rgba(4,13,36,0.45)] ${shapeClass} ${className}`}
      style={{
        backgroundColor: color,
        padding: `${backdrop.paddingPx}px`,
      }}
    >
      <img src={src} alt={alt} className={`object-contain ${imgClassName}`} />
    </span>
  );
}
