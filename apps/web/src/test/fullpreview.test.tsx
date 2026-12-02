import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { TemplateDesign } from '@invite/shared';
import { FullPreview } from '@/features/templates/FullPreview';
import { renderWithProviders } from './render';

const design: TemplateDesign = {
  layout: 'banner',
  frame: 'ornate',
  ornament: 'floral',
  pattern: 'dots',
  font: 'elegant',
  palette: {
    background: '#f6efe2',
    surface: '#fffdf8',
    text: '#3b2a1a',
    muted: '#7b6a58',
    accent: '#946b37',
  },
};

describe('full page preview', () => {
  it('renders the whole invitation page with sample text for the occasion', () => {
    renderWithProviders(<FullPreview design={design} categorySlug="wedding" locale="en" />);
    // The sample couple's names come from the wedding sample content.
    expect(screen.getAllByText(/Sara|سارة/).length).toBeGreaterThan(0);
  });
});
