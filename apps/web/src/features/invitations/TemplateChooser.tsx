import { useState } from 'react';
import { Check, Crown, Replace } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { localized, type TemplateDto } from '@invite/shared';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TemplateThumb } from '@/features/templates/TemplateThumb';
import { currentLocale } from '@/i18n';
import { cn } from '@/lib/cn';

/**
 * Shows only the design the customer is using, with one button to change it. The other designs live in a
 * dialog, so the editor is not filled with pictures of designs the customer already chose between.
 */
export function TemplateChooser({
  current,
  templates,
  onPick,
}: {
  current: TemplateDto;
  templates: TemplateDto[];
  onPick: (slug: string) => void;
}) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-sunken/60 p-3">
        <div className="w-16 shrink-0">
          <TemplateThumb template={current} className="rounded-md shadow-soft" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-soft">{t('editor.template.current')}</p>
          <p className="flex items-center gap-2 truncate text-lg font-semibold">
            {localized(current, locale)}
            {current.isPremium && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-gold-200 to-gold-400 px-2 py-0.5 text-xs font-semibold text-brand-900">
                <Crown className="size-3" aria-hidden />
                {t('templates.premium')}
              </span>
            )}
          </p>
        </div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          <Replace className="size-4" aria-hidden />
          {t('editor.template.change')}
        </Button>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t('editor.template.pick')}
        className="max-w-3xl"
      >
        <ul className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3 md:grid-cols-4">
          {templates.map((item) => {
            const selected = item.slug === current.slug;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(item.slug);
                    setOpen(false);
                  }}
                  aria-pressed={selected}
                  className={cn(
                    'relative block w-full rounded-xl p-1 text-start ring-2 transition',
                    selected ? 'ring-brand-600' : 'ring-transparent hover:ring-line-strong',
                  )}
                >
                  {item.isPremium && (
                    <span className="absolute end-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-gold-200 via-gold-300 to-gold-500 px-1.5 py-0.5 text-[0.65rem] font-semibold text-brand-900 shadow-soft">
                      <Crown className="size-3" aria-hidden />
                      {t('templates.premium')}
                    </span>
                  )}
                  {selected && (
                    <span className="absolute start-2 top-2 z-10 grid size-6 place-items-center rounded-full bg-brand-700 text-white">
                      <Check className="size-4" aria-hidden />
                    </span>
                  )}
                  <TemplateThumb template={item} className="rounded-lg" />
                  <span className="mt-1.5 block truncate px-1 text-sm font-medium text-ink">
                    {localized(item, locale)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Modal>
    </>
  );
}
