import { useTranslation } from 'react-i18next';
import { directionFor, type TemplateDto } from '@invite/shared';
import { InvitationRenderer } from '@/components/invitation/InvitationRenderer';
import birthdayPhoto from '@/assets/sample-photo-birthday.webp';
import weddingPhoto from '@/assets/sample-photo.webp';
import { currentLocale } from '@/i18n';
import { sampleContent } from './sampleContent';

/** The sample picture for each occasion; an occasion without one keeps the empty photo frame. */
const samplePhotos: Record<string, string> = {
  wedding: weddingPhoto,
  'engagement-bridal': weddingPhoto,
  birthday: birthdayPhoto,
};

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
      photo={samplePhotos[template.categorySlug] ?? null}
      className={className ?? 'rounded-xl shadow-soft'}
    />
  );
}
