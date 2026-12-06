import { useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ImagePlus, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { UploadBar } from '@/components/ui/UploadBar';
import { ColorInput } from '@/components/ui/Pickers';
import { cn } from '@/lib/cn';

export const selectClass =
  'h-11 w-full rounded-(--radius-field) border border-line-strong bg-surface px-3 text-sm';
export const round = (value: number) => Math.round(value * 10) / 10;

/**
 * One collapsible part of the studio sidebar: an icon, a title and a one-line summary that stay
 * visible when closed, and the controls underneath when open.
 */
export function AccordionSection({
  id,
  icon,
  title,
  summary,
  warning,
  toggle,
  open,
  onToggle,
  children,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  summary?: string;
  /** Set while required details are missing in this section: a small yellow sign shows, with this as its label. */
  warning?: string;
  /** An on/off switch at the start of the header, for a part of the page the customer can hide. */
  toggle?: { checked: boolean; onChange: (value: boolean) => void; label: string };
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface">
      <h2
        className={cn(
          toggle && 'flex items-center transition-colors',
          toggle && open && 'bg-sunken',
        )}
      >
        {toggle && (
          <span className="ps-4">
            <Toggle label={toggle.label} checked={toggle.checked} onChange={toggle.onChange} />
          </span>
        )}
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className={cn(
            'flex w-full items-center gap-3 px-4 py-3.5 text-start transition-colors hover:bg-sunken',
            open && 'bg-sunken',
            toggle && !toggle.checked && 'opacity-60',
          )}
        >
          <span
            className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"
            aria-hidden
          >
            {icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 font-semibold">
              {title}
              {warning && (
                <TriangleAlert
                  className="size-4 shrink-0 text-amber-500"
                  role="img"
                  aria-label={warning}
                />
              )}
            </span>
            {summary && (
              <span className="block truncate text-xs font-normal text-ink-soft">{summary}</span>
            )}
          </span>
          <ChevronDown
            className={cn(
              'size-5 shrink-0 text-ink-soft transition-transform',
              open && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
      </h2>
      {open && (
        <div
          id={`${id}-panel`}
          role="region"
          aria-labelledby={`${id}-trigger`}
          className="space-y-4 border-t border-line p-4"
        >
          {children}
        </div>
      )}
    </section>
  );
}

/** A row inside a section (one layer, one text line) that opens to its own controls. */
export function ItemRow({
  open,
  onToggle,
  leading,
  title,
  actions,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  leading?: ReactNode;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className={cn('rounded-xl border bg-canvas', open ? 'border-brand-600/50' : 'border-line')}>
      <div className="flex items-center gap-2 pe-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-start"
        >
          {leading}
          <span className={cn('min-w-0 flex-1 truncate text-sm', open && 'font-semibold')}>
            {title}
          </span>
          <ChevronDown
            className={cn(
              'size-4 shrink-0 text-ink-soft transition-transform',
              open && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
        {actions}
      </div>
      {open && <div className="space-y-3 border-t border-line p-3">{children}</div>}
    </li>
  );
}

export function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.5,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  // While the number is being typed it is kept as text, so half-typed values ("", "1") are not forced
  // into range under the cursor; it is clamped when the box loses focus.
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => round(Math.min(max, Math.max(min, n)));
  return (
    <label className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3 text-sm">
      <span className="text-ink-soft">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(round(Number(e.target.value)))}
        className="accent-brand-700"
      />
      <input
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        dir="ltr"
        value={draft ?? value}
        aria-label={label}
        onFocus={(e) => {
          setDraft(String(value));
          e.target.select();
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value !== '' && Number.isFinite(n) && n >= min && n <= max)
            onChange(round(n));
        }}
        onBlur={() => {
          const n = Number(draft);
          if (draft !== null && draft !== '' && Number.isFinite(n)) onChange(clamp(n));
          setDraft(null);
        }}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="h-8 w-full rounded-lg border border-line-strong bg-surface px-1 text-center text-sm tabular-nums"
      />
    </label>
  );
}

export function ColorField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  return <ColorInput label={label} value={value} onChange={onChange} className="w-full" />;
}

export function IconButton({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-sunken hover:text-ink disabled:opacity-40"
    >
      {icon}
    </button>
  );
}

export function UploadButton({
  label,
  onFile,
  busy,
  progress,
}: {
  label: string;
  onFile: (file: File | undefined) => void;
  busy: boolean;
  /** How much has been sent (0 to 1); shows a progress bar while busy. */
  progress?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        <ImagePlus className="size-4" aria-hidden />
        {label}
      </Button>
      {busy && progress !== undefined && (
        <div className="basis-full">
          <UploadBar fraction={progress} label={t('editor.fields.uploading')} />
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept="image/png,image/webp,image/jpeg"
        className="sr-only"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </>
  );
}
