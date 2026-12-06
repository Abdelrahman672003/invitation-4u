import type { CUSTOM_TEXT_FONTS } from '@invite/shared';

export type CustomFont = (typeof CUSTOM_TEXT_FONTS)[number];

/** Full class names, written out so Tailwind can see every one of them. */
export const CUSTOM_FONT_CLASS: Record<CustomFont, string> = {
  script: 'font-script',
  luxe: 'font-luxe',
  caps: 'font-caps',
  display: 'font-display',
  sans: 'font-sans',
  amiri: 'font-amiri',
  reemkufi: 'font-reemkufi',
  markazi: 'font-markazi',
  katibeh: 'font-katibeh',
  lateef: 'font-lateef',
  playfair: 'font-playfair',
  cinzel: 'font-cinzel',
  dancing: 'font-dancing',
  pinyon: 'font-pinyon',
  allura: 'font-allura',
  parisienne: 'font-parisienne',
  italiana: 'font-italiana',
};

/** How the page's section headings take after a title font. */
export type FontStyle = 'script' | 'caps' | 'sans' | 'serif';

export const CUSTOM_FONT_STYLE: Record<CustomFont, FontStyle> = {
  script: 'script',
  luxe: 'serif',
  caps: 'caps',
  display: 'serif',
  sans: 'sans',
  amiri: 'serif',
  reemkufi: 'caps',
  markazi: 'serif',
  katibeh: 'script',
  lateef: 'serif',
  playfair: 'serif',
  cinzel: 'caps',
  dancing: 'script',
  pinyon: 'script',
  allura: 'script',
  parisienne: 'script',
  italiana: 'caps',
};
