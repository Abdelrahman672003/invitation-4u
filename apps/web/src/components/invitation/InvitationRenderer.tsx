import { useEffect, useRef, useState } from 'react';
import {
  invitationContentSchema,
  type InvitationContent,
  type TemplateDesign,
} from '@invite/shared';
import { InvitationLanding } from './InvitationLanding';
import { cn } from '@/lib/cn';
import { ThemePoster, isPosterTheme } from './ThemePoster';

interface Props {
  design: TemplateDesign;
  content: InvitationContent;
  /** Text direction of the invitation's language. */
  dir: 'rtl' | 'ltr';
  /** ISO date; lets poster themes lay the date out in parts. */
  eventDate?: string | null;
  /** URL of the customer's photo, for poster themes. */
  photo?: string | null;
  className?: string;
}

/**
 * Renders an invitation from a validated design config and plain text content.
 * Shared by the template gallery, the editor preview and public invitation pages.
 * Sizes use container units (cqw), so it scales from a thumbnail to a full page.
 */
export function InvitationRenderer({ design, content, dir, eventDate, photo, className }: Props) {
  if (isPosterTheme(design.theme)) {
    return (
      <div
        dir={dir}
        className={cn(
          'relative w-full overflow-hidden',
          design.theme === 'custom' ? 'aspect-[5/7]' : 'aspect-[3/4]',
          className,
        )}
      >
        <ThemePoster
          design={design}
          content={content}
          dir={dir}
          eventDate={eventDate}
          photo={photo}
          hint
        />
      </div>
    );
  }

  return (
    <ScaledCover
      design={design}
      content={content}
      dir={dir}
      eventDate={eventDate}
      className={className}
    />
  );
}

const COVER_WIDTH = 390;
const COVER_HEIGHT = 520;
const emptyData = invitationContentSchema.parse({});

/**
 * The real invitation cover, drawn at phone size and shrunk to fit its box, so thumbnails can never
 * drift from the page guests see: any change to the page shows up here too.
 */
function ScaledCover({
  design,
  content,
  dir,
  eventDate,
  className,
}: Pick<Props, 'design' | 'content' | 'dir' | 'eventDate' | 'className'>) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const update = () => setScale(element.clientWidth / COVER_WIDTH);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={box}
      dir={dir}
      className={cn('relative aspect-[3/4] w-full overflow-hidden', className)}
      style={{ background: design.palette.background }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute start-0 top-0 origin-top-left rtl:origin-top-right"
        style={{ width: COVER_WIDTH, height: COVER_HEIGHT, transform: `scale(${scale})` }}
      >
        <InvitationLanding
          embedded
          coverOnly
          design={design}
          content={emptyData}
          text={content}
          eventDate={eventDate ?? null}
          locale={dir === 'rtl' ? 'ar' : 'en'}
          className="h-full"
        />
      </div>
    </div>
  );
}
