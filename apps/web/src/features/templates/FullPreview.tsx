import { useMemo } from 'react';
import i18n from 'i18next';
import { invitationContentSchema, type TemplateDesign } from '@invite/shared';
import { InvitationLanding } from '@/components/invitation/InvitationLanding';
import { RsvpSample } from '@/components/invitation/RsvpSample';
import { toRenderContent } from '@/features/invitations/renderContent';
import { sampleContent } from './sampleContent';

type DemoCopy = {
  story?: string;
  schedule?: { time: string; title: string }[];
  dressCode?: string;
  notes?: string;
};

/**
 * The whole invitation page, as a guest would scroll through it, for a design that may not be saved
 * yet (the template builder). Filled with sample text for the occasion, in the chosen language.
 */
export function FullPreview({
  design,
  categorySlug,
  locale,
}: {
  design: TemplateDesign;
  categorySlug: string;
  locale: 'ar' | 'en';
}) {
  const demo = useMemo(() => {
    const t = i18n.getFixedT(locale);
    const sample = sampleContent(t, categorySlug);
    const raw = t(`homeDemo.${categorySlug}`, { returnObjects: true, defaultValue: {} }) as unknown;
    const copy: DemoCopy = typeof raw === 'object' && raw !== null ? (raw as DemoCopy) : {};
    const content = invitationContentSchema.parse({
      hostLine: sample.label,
      headline: sample.title,
      occasionLine: sample.occasion,
      time: '19:00',
      venueName: sample.venue,
      venueAddress: sample.address ?? '',
      message: '',
      story: copy.story ?? '',
      schedule: copy.schedule ?? [],
      dressCode: copy.dressCode ?? '',
      notes: copy.notes ?? '',
      mapUrl: 'https://maps.google.com',
    });
    // A date about six weeks away keeps the countdown running.
    const eventDate = new Date(Date.now() + 45 * 86_400_000).toISOString().slice(0, 10);
    return {
      content,
      eventDate,
      text: toRenderContent({ content, eventDate, contentLocale: locale }),
    };
  }, [categorySlug, locale]);

  return (
    <div className="mx-auto h-[78vh] max-h-[52rem] w-full max-w-sm overflow-y-auto overflow-x-hidden rounded-[1.6rem] border-[6px] border-[#15121f] bg-canvas">
      <InvitationLanding
        embedded
        design={design}
        content={demo.content}
        text={demo.text}
        eventDate={demo.eventDate}
        locale={locale}
        rsvp={<RsvpSample locale={locale} />}
      />
    </div>
  );
}
