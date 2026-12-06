import type { TemplateDesign } from '@invite/shared';

/** Which optional text lines of the invitation a design actually draws on its cover. */
export interface CoverFields {
  /** The small line above the names ("With love, we invite you to…"). */
  hostLine: boolean;
  /** The line under the names that says what the occasion is. */
  occasionLine: boolean;
}

/**
 * The posters draw different lines. An input for a line the design never shows would only mislead the
 * customer (they would type and see nothing change), so the editor hides it.
 */
const POSTER_LINES: Record<string, CoverFields> = {
  cinema: { hostLine: true, occasionLine: true },
  editorial: { hostLine: true, occasionLine: false },
  nightsky: { hostLine: true, occasionLine: true },
  paper: { hostLine: false, occasionLine: false },
  arch: { hostLine: true, occasionLine: false },
  royal: { hostLine: true, occasionLine: false },
  bloom: { hostLine: true, occasionLine: false },
  laurel: { hostLine: true, occasionLine: false },
};

export function coverFields(design: TemplateDesign): CoverFields {
  if (design.theme === 'custom') {
    // A designer's own poster draws exactly the lines they placed.
    const keys = new Set(design.custom?.texts.map((item) => item.key) ?? []);
    return { hostLine: keys.has('label'), occasionLine: keys.has('occasion') };
  }
  const poster = design.theme ? POSTER_LINES[design.theme] : undefined;
  // The classic layouts draw every line.
  return poster ?? { hostLine: true, occasionLine: true };
}
