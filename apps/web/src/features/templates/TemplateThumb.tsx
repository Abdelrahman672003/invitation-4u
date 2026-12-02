import { useTranslation } from 'react-i18next';
import { directionFor, type TemplateDto } from '@invite/shared';
import { InvitationRenderer } from '@/components/invitation/InvitationRenderer';
import samplePhoto from '@/assets/sample-photo.webp';
import { currentLocale } from '@/i18n';
import { sampleContent } from './sampleContent';

/** A template rendered with sample text and a sample photo in the current UI language. */
export function TemplateThumb({
  template,
  className,
}: {
  template: TemplateDto;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <InvitationRenderer
      design={template.design}
      content={sampleContent(t, template.categorySlug)}
      dir={directionFor(currentLocale())}
      eventDate="2026-12-10"
      // A sample picture where the customer's own photo goes, so a design reads as it will look filled in.
      photo={samplePhoto}
      className={className ?? 'rounded-xl shadow-soft'}
    />
  );
}
