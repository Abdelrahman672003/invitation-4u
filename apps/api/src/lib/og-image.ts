import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { TemplateDesign } from '@invite/shared';

// The code runs from src/lib in development and from a bundled file in dist in production.
const here = path.dirname(fileURLToPath(import.meta.url));
const fontDir =
  [path.resolve(here, '../assets/fonts'), path.resolve(here, '../../assets/fonts')].find((dir) =>
    existsSync(dir),
  ) ?? path.resolve(here, '../assets/fonts');
const fontFiles = ['Amiri-Arabic', 'Amiri-Latin', 'Plex-Arabic', 'Plex-Latin'].map((name) =>
  path.join(fontDir, `${name}.ttf`),
);

const esc = (value: string) => value.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

export interface ShareCard {
  title: string;
  occasion: string;
  date: string;
  venue: string;
  locale: 'ar' | 'en';
  design: TemplateDesign;
}

/** A 1200x630 card in the invitation's own colours and type, used as the chat link preview. */
export function renderShareCard(card: ShareCard): Buffer {
  const { palette } = card.design;
  const serif = card.design.font === 'elegant' || card.design.theme !== 'custom';
  const family = serif ? 'Amiri' : 'IBM Plex Sans Arabic';
  const dir = card.locale === 'ar' ? 'rtl' : 'ltr';
  const titleSize = card.title.length > 28 ? 84 : card.title.length > 16 ? 108 : 136;
  const text = (y: number, size: number, fill: string, value: string, weight = 700) =>
    value
      ? `<text x="600" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="middle" direction="${dir}">${esc(value)}</text>`
      : '';
  const when = card.date;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="${family}">
<rect width="1200" height="630" fill="${palette.background}"/>
<rect x="0" y="0" width="1200" height="630" fill="${palette.accent}" opacity=".07"/>
<rect x="28" y="28" width="1144" height="574" rx="10" fill="none" stroke="${palette.accent}" stroke-width="2"/>
<rect x="42" y="42" width="1116" height="546" rx="6" fill="none" stroke="${palette.accent}" stroke-width="1" opacity=".45"/>
${text(150, 40, palette.accent, card.occasion, 400)}
${text(300, titleSize, palette.text, card.title)}
<g stroke="${palette.accent}" stroke-width="2" fill="${palette.accent}">
<line x1="380" y1="360" x2="570" y2="360"/><line x1="630" y1="360" x2="820" y2="360"/>
<rect x="592" y="352" width="16" height="16" transform="rotate(45 600 360)" stroke="none"/>
</g>
${text(440, 52, palette.text, when, 700)}
${text(510, 40, palette.muted, card.venue, 400)}
</svg>`;
  return new Resvg(svg, {
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: family },
  })
    .render()
    .asPng();
}
