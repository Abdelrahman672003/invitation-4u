import { CUSTOM_FONT_CLASS, CUSTOM_FONT_STYLE } from './customFonts';
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import type { TemplateDesign } from '@invite/shared';
import { mediaUrl } from '@/lib/media';
import { FlowerCorner, SprigCorner } from './posterArt';

type Palette = TemplateDesign['palette'];

/** How the sections under the poster are drawn, so each template feels like one piece. */
export interface SectionLook {
  /** Heading style: a plain line, a line with a diamond, spaced capitals, or a script title. */
  heading: 'line' | 'ornament' | 'caps' | 'script';
  /** Tile style for details, notes and the venue card. */
  tile: 'card' | 'line' | 'filled';
  /** Font classes for headings and big numbers. */
  headingFont: string;
  /** Artwork drawn in the corners of some sections. */
  decor: { kind: 'image'; src: string } | { kind: 'flowers' } | { kind: 'sprig' } | null;
  palette: Palette;
}

const classicPalette: Palette = {
  background: '#ffffff',
  surface: '#ffffff',
  text: '#000000',
  muted: '#555555',
  accent: '#8a6a3f',
};
const classic: SectionLook = {
  heading: 'line',
  tile: 'card',
  headingFont: '',
  decor: null,
  palette: classicPalette,
};

export function lookFor(design: TemplateDesign): SectionLook {
  const palette = design.palette;
  switch (design.theme) {
    case 'cinema':
      return {
        heading: 'ornament',
        tile: 'line',
        headingFont: 'font-luxe font-semibold',
        decor: null,
        palette,
      };
    case 'editorial':
      return {
        heading: 'caps',
        tile: 'line',
        headingFont: 'font-caps font-light',
        decor: null,
        palette,
      };
    case 'nightsky':
      return {
        heading: 'script',
        tile: 'filled',
        headingFont: 'font-script font-normal',
        decor: { kind: 'flowers' },
        palette,
      };
    case 'paper':
      return {
        heading: 'ornament',
        tile: 'card',
        headingFont: 'font-luxe font-semibold',
        decor: { kind: 'sprig' },
        palette,
      };
    case 'arch':
      return {
        heading: 'script',
        tile: 'filled',
        headingFont: 'font-script font-normal',
        decor: { kind: 'flowers' },
        palette,
      };
    case 'royal':
      return {
        heading: 'ornament',
        tile: 'filled',
        headingFont: 'font-luxe font-semibold',
        decor: null,
        palette,
      };
    case 'bloom':
      return {
        heading: 'script',
        tile: 'filled',
        headingFont: 'font-script font-normal',
        decor: { kind: 'flowers' },
        palette,
      };
    case 'laurel':
      return {
        heading: 'ornament',
        tile: 'line',
        headingFont: 'font-luxe font-semibold',
        decor: { kind: 'sprig' },
        palette,
      };
    case 'custom': {
      const title = design.custom?.texts.find(
        (item) => item.key === 'title' || item.key === 'name1',
      );
      const font = title?.font ?? 'luxe';
      const decor = design.custom?.decor
        ? ({ kind: 'image', src: mediaUrl(design.custom.decor) } as const)
        : null;
      const fontClass = CUSTOM_FONT_CLASS[font];
      switch (CUSTOM_FONT_STYLE[font]) {
        case 'script':
          return {
            heading: 'script',
            tile: 'filled',
            headingFont: `${fontClass} font-normal`,
            decor,
            palette,
          };
        case 'caps':
          return {
            heading: 'caps',
            tile: 'line',
            headingFont: `${fontClass} font-light`,
            decor,
            palette,
          };
        case 'sans':
          return {
            heading: 'line',
            tile: 'card',
            headingFont: `${fontClass} font-bold`,
            decor,
            palette,
          };
        default:
          return {
            heading: 'ornament',
            tile: 'card',
            headingFont: `${fontClass} font-semibold`,
            decor,
            palette,
          };
      }
    }
    default:
      return { ...classic, palette };
  }
}

const LookContext = createContext<SectionLook>(classic);
export const LookProvider = ({ look, children }: { look: SectionLook; children: ReactNode }) => (
  <LookContext.Provider value={look}>{children}</LookContext.Provider>
);
// eslint-disable-next-line react-refresh/only-export-components
export const useLook = () => useContext(LookContext);

/** Shades a #rrggbb colour toward black (negative) or white (positive); amount is -1..1. */
// eslint-disable-next-line react-refresh/only-export-components
export function shade(hex: string, amount: number) {
  const mix = amount < 0 ? 0 : 255;
  const weight = Math.abs(amount);
  const channel = (index: number) =>
    Math.round(parseInt(hex.slice(index, index + 2), 16) * (1 - weight) + mix * weight);
  return `rgb(${channel(1)} ${channel(3)} ${channel(5)})`;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const channel = (value: number) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  return 0.2126 * channel(r ?? 0) + 0.7152 * channel(g ?? 0) + 0.0722 * channel(b ?? 0);
}

function contrast(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05);
}

/** The preferred text colour if it reads well on `background`, otherwise plain dark or light. */
// eslint-disable-next-line react-refresh/only-export-components
export function readableText(background: string, preferred: string, minimum = 4.5) {
  if (contrast(background, preferred) >= minimum) return preferred;
  return contrast(background, '#1c1a17') >= contrast(background, '#ffffff') ? '#1c1a17' : '#ffffff';
}

function isDark(hex: string) {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return ((r ?? 0) * 299 + (g ?? 0) * 587 + (b ?? 0) * 114) / 1000 < 110;
}

/**
 * Frosted-glass surface: a translucent tint of the card colour, a blur of whatever is behind it,
 * a bright hairline edge and a soft long shadow. Works on light and dark palettes.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function glass(palette: Palette, strength: 'soft' | 'strong' = 'soft'): CSSProperties {
  const dark = isDark(palette.surface);
  return {
    // A quiet paper card: the page's surface colour, a fine accent hairline and a very soft shadow.
    background: strength === 'strong' ? palette.surface : `${palette.surface}${dark ? '99' : 'cc'}`,
    // Text inside a card always contrasts with the card's own colour.
    color: readableText(palette.surface, palette.text),
    border: `1px solid ${palette.accent}33`,
    boxShadow: `0 18px 40px -28px ${palette.text}40`,
  };
}

/** A thin rule with a small diamond, used between the parts of the page. */
export function Divider({ palette, className }: { palette: Palette; className?: string }) {
  return (
    <div
      aria-hidden
      className={`mx-auto flex w-48 max-w-[60%] items-center gap-3 ${className ?? ''}`}
    >
      <span
        className="h-px flex-1"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent})` }}
      />
      <span className="size-1.5 rotate-45" style={{ background: palette.accent }} />
      <span
        className="h-px flex-1"
        style={{ background: `linear-gradient(270deg, transparent, ${palette.accent})` }}
      />
    </div>
  );
}

/** A fine paper grain, drawn once as a tiny SVG so every template gets some material feel. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";

/**
 * One continuous sheet behind the whole page: a soft vignette of the accent at the top and bottom and a
 * fine paper grain, so the cover and the sections read as a single piece of paper.
 */
export function PageSheet({ palette }: { palette: Palette }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 40% at 50% 0%, ${palette.accent}1f, transparent 70%), radial-gradient(120% 30% at 50% 100%, ${palette.accent}1f, transparent 70%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-multiply"
        style={{ backgroundImage: GRAIN }}
      />
    </div>
  );
}

/** A thin double frame that stays around the screen while the page scrolls under it. */
export function PageFrame({ palette, embedded }: { palette: Palette; embedded?: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none z-30 ${
        embedded
          ? 'absolute inset-2'
          : 'fixed inset-y-2.5 start-1/2 w-[min(calc(100vw-1.25rem),47.5rem)] -translate-x-1/2 rtl:translate-x-1/2'
      }`}
      style={{ border: `1px solid ${palette.accent}`, borderRadius: 6 }}
    >
      <div
        className="absolute inset-1 opacity-45"
        style={{ border: `1px solid ${palette.accent}`, borderRadius: 3 }}
      />
    </div>
  );
}

/** A round "seal" with the initials of the title, used to close the page. */
export function Seal({
  palette,
  title,
  fontClass,
}: {
  palette: Palette;
  title: string;
  fontClass: string;
}) {
  const initials = title
    .split(/[\s&+،,]+/)
    .filter(Boolean)
    .map((word) => Array.from(word)[0])
    .slice(0, 2)
    .join(' ');
  return (
    <div
      aria-hidden
      className="mx-auto grid size-24 place-items-center rounded-full"
      style={{
        background: `radial-gradient(circle at 35% 30%, ${shade(palette.accent, 0.3)}, ${palette.accent} 55%, ${shade(palette.accent, -0.3)})`,
        boxShadow: `0 14px 28px -12px ${palette.accent}, inset 0 0 0 4px ${palette.accent}, inset 0 0 0 5px rgba(255,255,255,.45)`,
      }}
    >
      <span
        className={`text-3xl leading-none ${fontClass}`}
        style={{ color: 'rgba(255,255,255,.92)', textShadow: '0 1px 2px rgba(0,0,0,.35)' }}
      >
        {initials}
      </span>
    </div>
  );
}

/** Corner artwork for a section. The parent must be `relative overflow-hidden`. */
export function Decor({ palette }: { palette: Palette }) {
  const { decor } = useLook();
  if (!decor) return null;
  const common = 'pointer-events-none absolute z-0 select-none';
  if (decor.kind === 'image') {
    return (
      <>
        <img
          src={decor.src}
          alt=""
          aria-hidden
          className={`${common} start-0 top-0 w-[34%] max-w-[16rem] opacity-90 rtl:-scale-x-100`}
        />
        <img
          src={decor.src}
          alt=""
          aria-hidden
          className={`${common} bottom-0 end-0 w-[34%] max-w-[16rem] -scale-100 opacity-90 rtl:scale-x-100`}
        />
      </>
    );
  }
  if (decor.kind === 'sprig') {
    return (
      <>
        <SprigCorner
          leaf="#5d7a5b"
          leafSoft="#9db79b"
          className={`${common} start-0 top-0 w-[14%] max-w-[7rem] opacity-80 rtl:-scale-x-100`}
        />
        <SprigCorner
          leaf="#5d7a5b"
          leafSoft="#9db79b"
          className={`${common} bottom-0 end-0 w-[14%] max-w-[7rem] -scale-100 opacity-80 rtl:scale-x-100`}
        />
      </>
    );
  }
  const tint = {
    petal: palette.accent,
    petalSoft: `${palette.accent}aa`,
    center: palette.text,
    leaf: palette.muted,
  };
  return (
    <>
      <FlowerCorner
        {...tint}
        className={`${common} start-0 top-0 w-[22%] max-w-[12rem] opacity-35 rtl:-scale-x-100`}
      />
      <FlowerCorner
        {...tint}
        className={`${common} bottom-0 end-0 w-[22%] max-w-[12rem] -scale-100 opacity-35 rtl:scale-x-100`}
      />
    </>
  );
}
