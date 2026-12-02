import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

/** The panel each guide step opens ('' = none), in order. The last step points at the publish button. */
export const GUIDE_STEPS = [
  { key: 'details', panel: 'details' },
  { key: 'optional', panel: 'optional' },
  { key: 'landing', panel: 'landing' },
  { key: 'rsvp', panel: 'rsvp' },
  { key: 'publish', panel: '' },
] as const;

// Remembered per invitation, so every new invitation starts with the guide.
const storageKey = (invitationId: string) => `invite-editor-guide-seen:${invitationId}`;

export function guideSeen(invitationId: string): boolean {
  try {
    return localStorage.getItem(storageKey(invitationId)) === '1';
  } catch {
    return false;
  }
}

export function markGuideSeen(invitationId: string) {
  try {
    localStorage.setItem(storageKey(invitationId), '1');
  } catch {
    // The guide simply shows again next time.
  }
}

/** A floating step-by-step card shown to first-time customers. It can be skipped at any step. */
export function EditorGuide({
  step,
  manageHref,
  missing,
  onStep,
  onFocusField,
  onClose,
  sidebarWidth,
}: {
  step: number;
  /** Required details still empty; the details step cannot be passed until this is empty. */
  missing: string[];
  /** Where the last step leads: the share-and-guests page, where the customer pays and publishes. */
  manageHref: string;
  onStep: (step: number) => void;
  /** Opens the editor at one of the missing fields so it can be filled in right away. */
  onFocusField: (key: string) => void;
  onClose: () => void;
  /** Width of the editing panel, so on a laptop the card sits in the preview area beside it. */
  sidebarWidth: number;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const current = GUIDE_STEPS[step];
  if (!current) return null;
  const last = step === GUIDE_STEPS.length - 1;
  const blocked = current.key === 'details' && missing.length > 0;
  return (
    <div
      role="dialog"
      aria-label={t('editor.guide.label')}
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] start-2 z-50 w-[calc(100vw-1rem)] rounded-xl border border-line bg-surface p-3 shadow-lift sm:w-[min(22rem,calc(100vw-2rem))] md:bottom-6 md:start-[var(--guide-start)] md:rounded-2xl md:p-5"
      style={{ '--guide-start': `${sidebarWidth + 24}px` } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-brand-700">
          {t('editor.guide.stepOf', { current: step + 1, total: GUIDE_STEPS.length })}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-ink-soft underline hover:text-ink"
        >
          {t('editor.guide.skip')}
        </button>
      </div>
      <h2 className="mt-1 text-sm font-semibold md:text-lg">
        {t(`editor.guide.steps.${current.key}.title`)}
      </h2>
      <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft md:mt-1.5 md:line-clamp-none md:text-sm">
        {t(`editor.guide.steps.${current.key}.body`)}
      </p>
      {blocked && (
        <div role="status" className="mt-2 flex flex-wrap items-center gap-1.5 text-xs md:text-sm">
          <span className="font-medium text-ink-soft">{t('editor.guide.fillFirst')}</span>
          {missing.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onFocusField(key)}
              className="rounded-full bg-warning-50 px-2.5 py-1 font-medium text-warning-600 hover:bg-brand-50"
            >
              {t(`editor.missing.${key}`, { defaultValue: key })}
            </button>
          ))}
        </div>
      )}
      <div className="mt-2.5 flex items-center gap-2 md:mt-4">
        <div className="flex flex-1 gap-1" aria-hidden>
          {GUIDE_STEPS.map((item, index) => (
            <span
              key={item.key}
              className={`h-1 flex-1 rounded-full ${index <= step ? 'bg-brand-600' : 'bg-sunken'}`}
            />
          ))}
        </div>
        <div className="flex gap-1.5">
          {step > 0 && (
            <Button size="sm" variant="secondary" onClick={() => onStep(step - 1)}>
              {t('editor.guide.back')}
            </Button>
          )}
          <Button
            size="sm"
            disabled={blocked}
            onClick={() => {
              if (!last) return onStep(step + 1);
              onClose();
              navigate(manageHref);
            }}
          >
            {t(last ? 'editor.guide.finish' : 'editor.guide.next')}
          </Button>
        </div>
      </div>
    </div>
  );
}
