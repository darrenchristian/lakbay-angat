import type { ReactNode } from 'react';
import type { HomepageSectionStyle } from '@/types/tourism';

interface HomepageSectionShellProps {
  styleConfig?: HomepageSectionStyle;
  children: ReactNode;
}

function isDarkHex(hex?: string): boolean {
  if (!hex || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex.trim())) return false;
  let clean = hex.trim().slice(1);
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function HomepageSectionShell({ styleConfig, children }: HomepageSectionShellProps) {
  const mode = styleConfig?.bgMode ?? 'default';

  if (mode === 'default') {
    return <>{children}</>;
  }

  if (mode === 'color' && styleConfig?.bgColor) {
    const useLightText =
      styleConfig.textTone === 'light' ||
      (styleConfig.textTone !== 'dark' && isDarkHex(styleConfig.bgColor));

    return (
      <div
        className={`section-custom-bg relative z-10 ${useLightText ? 'section-tone-light' : ''}`}
        style={{ backgroundColor: styleConfig.bgColor }}
      >
        {children}
      </div>
    );
  }

  if (mode === 'image' && styleConfig?.bgImageUrl) {
    const overlayPct = Math.max(0, Math.min(85, styleConfig.overlayOpacity ?? 45)) / 100;
    const useLightText = styleConfig.textTone !== 'dark';
    const scrimColor = useLightText
      ? `rgba(4, 13, 36, ${overlayPct})`
      : `rgba(251, 249, 245, ${overlayPct})`;

    return (
      <div
        className={`section-custom-bg relative z-10 overflow-hidden bg-cover bg-center ${
          useLightText ? 'section-tone-light' : ''
        }`}
        style={{ backgroundImage: `url("${styleConfig.bgImageUrl}")` }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-0"
          style={{ backgroundColor: scrimColor }}
        />
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  return <>{children}</>;
}
