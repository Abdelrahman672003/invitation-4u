import type { ReactNode } from 'react';
import {
  CalendarDays,
  Cake,
  Check,
  Crown,
  GraduationCap,
  Gem,
  Heart,
  Images,
  Languages,
  Mail,
  MessageSquareHeart,
  Music,
  ShieldCheck,
  Sparkles,
  Timer,
  UserCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { FREE_PLAN, localized } from '@invite/shared';
import { ButtonLink } from '@/components/ui/Button';
import { Alert, Badge, Card } from '@/components/ui/Card';
import { useCategories } from '@/features/categories/api';
import { usePackages } from '@/features/packages/api';
import { useTemplates } from '@/features/templates/api';
import { TemplateThumb } from '@/features/templates/TemplateThumb';
import { currentLocale } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatMoney } from '@/lib/format';

interface Item {
  title: string;
  body: string;
}

const categoryIcons: Record<string, LucideIcon> = {
  wedding: Heart,
  birthday: Cake,
  'engagement-bridal': Gem,
  graduation: GraduationCap,
};

export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
    </div>
  );
}

export function CategoryGrid() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const categories = useCategories();
  return (
    <div>
      {categories.isError && <Alert>{t('home.categoriesError')}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.isPending &&
          Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-card bg-sunken" />
          ))}
        {categories.data?.map((category) => {
          const Icon = categoryIcons[category.slug] ?? Heart;
          return (
            <Link key={category.id} to={`/categories/${category.slug}`} className="group block">
              <Card className="h-full p-6 transition-shadow group-hover:shadow-lift">
                <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon className="size-6" aria-hidden />
                </div>
                <h3 className="text-lg font-semibold">{localized(category, locale)}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">
                  {t(`categories.${category.slug}`, { defaultValue: '' })}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function FeaturedTemplates({ count = 4 }: { count?: number }) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const templates = useTemplates();
  // One per category first, so the strip shows the range of occasions.
  const picked = (() => {
    const all = templates.data ?? [];
    const firstPerCategory = all.filter(
      (item, index) => all.findIndex((x) => x.categorySlug === item.categorySlug) === index,
    );
    return [...firstPerCategory, ...all.filter((item) => !firstPerCategory.includes(item))].slice(
      0,
      count,
    );
  })();
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {templates.isPending &&
        Array.from({ length: count }, (_, index) => (
          <li key={index} className="aspect-[3/4] animate-pulse rounded-xl bg-sunken" />
        ))}
      {picked.map((template) => (
        <li key={template.id}>
          <Link to={`/templates/${template.slug}`} className="group block">
            <div className="transition-transform duration-200 group-hover:-translate-y-1">
              <TemplateThumb template={template} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-medium">{localized(template, locale)}</span>
              {template.isPremium && <Badge tone="gold">{t('templates.premium')}</Badge>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Steps({ items }: { items: Item[] }) {
  return (
    <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => (
        <li key={item.title} className="relative">
          <span className="mb-3 grid size-10 place-items-center rounded-full bg-brand-700 font-semibold text-white">
            {index + 1}
          </span>
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{item.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Benefits({ items }: { items: Item[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.title} className="p-6">
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{item.body}</p>
        </Card>
      ))}
    </div>
  );
}

const everyPlan: Array<{ key: string; icon: LucideIcon }> = [
  { key: 'envelope', icon: Mail },
  { key: 'countdown', icon: Timer },
  { key: 'calendar', icon: CalendarDays },
  { key: 'rsvp', icon: UserCheck },
  { key: 'guestbook', icon: MessageSquareHeart },
  { key: 'gallery', icon: Images },
  { key: 'music', icon: Music },
  { key: 'bilingual', icon: Languages },
];

/** One line in a plan: ticked when included, dimmed and crossed when it is not. */
function Line({
  included,
  children,
  className,
}: {
  included: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <li
      className={cn(
        'flex items-start gap-2 sm:gap-2.5',
        !included && 'text-muted line-through decoration-line-strong',
        className,
      )}
    >
      {included ? (
        <Check className="mt-0.5 size-4 shrink-0 text-success-600" aria-hidden />
      ) : (
        <X className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
      )}
      <span>{children}</span>
    </li>
  );
}

export function PricingCards() {
  const { t } = useTranslation();
  const locale = currentLocale();
  const packages = usePackages();
  return (
    <div>
      {packages.isError && <Alert>{t('marketing.pricing.error')}</Alert>}
      <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-6 md:grid-cols-3">
        <Card className="order-first col-span-2 flex flex-col border-dashed p-4 transition-transform duration-300 hover:-translate-y-1 sm:p-7 md:order-last md:col-span-1">
          <Badge tone="info" className="self-start">
            {t('pricingPlus.tryIt')}
          </Badge>
          <h3 className="mt-2 text-lg font-semibold sm:mt-3 sm:text-xl">{t('freePricing.name')}</h3>
          <p className="mt-1 text-3xl font-semibold sm:mt-3 sm:text-4xl">
            {t('freePricing.price')}
          </p>
          <p className="mt-1 text-sm text-muted">
            {t('pricingPlus.freeNote', { hours: FREE_PLAN.durationHours })}
          </p>
          <ul className="mt-3 flex-1 space-y-2 text-sm sm:mt-6 sm:space-y-3">
            <Line included>{t('pricingPlus.liveHours', { hours: FREE_PLAN.durationHours })}</Line>
            <Line included>
              {t('marketing.pricing.upToGuests', { count: FREE_PLAN.maxGuests })}
            </Line>
            <Line included>{t('marketing.pricing.premiumNo')}</Line>
            <Line included={false} className="max-sm:hidden">
              {t('pricingPlus.noWatermark')}
            </Line>
            <Line included={false} className="max-sm:hidden">
              {t('pricingPlus.permanentLink')}
            </Line>
            <Line included={false} className="max-sm:hidden">
              {t('pricingPlus.premiumTemplates')}
            </Line>
            <Line included={false} className="max-sm:hidden">
              {t('pricingPlus.studio')}
            </Line>
          </ul>
          <ButtonLink to="/register" className="mt-4 sm:mt-7" variant="secondary">
            {t('pricingPlus.startFree')}
          </ButtonLink>
        </Card>
        {packages.isPending && (
          <div className="col-span-2 h-64 animate-pulse rounded-card bg-sunken sm:h-96" />
        )}
        {packages.data?.map((pkg) => {
          const premium = pkg.premiumTemplates;
          return (
            <Card
              key={pkg.id}
              className={cn(
                'relative flex flex-col p-3 transition-transform duration-300 hover:-translate-y-1 sm:p-7',
                premium &&
                  'border-2 border-gold-400 pt-5 sm:pt-7 bg-gradient-to-b from-gold-50 via-surface to-surface shadow-lift md:-translate-y-3 md:hover:-translate-y-4',
              )}
            >
              {premium && (
                <span className="absolute -top-3.5 start-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-gold-300 to-gold-500 px-2.5 py-0.5 text-[11px] font-semibold sm:gap-1.5 sm:px-4 sm:py-1 sm:text-xs text-brand-900 shadow-soft rtl:translate-x-1/2">
                  <Crown className="size-3.5" aria-hidden />
                  {t('pricingPlus.popular')}
                </span>
              )}
              <h3 className="text-base font-semibold sm:text-xl">{localized(pkg, locale)}</h3>
              <p className="mt-2 sm:mt-3">
                <span className="text-xl font-semibold sm:text-4xl">
                  {formatMoney(pkg.priceMinor, pkg.currency, locale)}
                </span>
                <span className="block text-xs text-muted sm:ms-2 sm:inline sm:text-sm">
                  {t('marketing.pricing.perInvitation')}
                </span>
              </p>
              <p className="mt-1 text-xs text-muted sm:text-sm">{t('pricingPlus.oneTime')}</p>
              <ul className="mt-3 flex-1 space-y-2 text-xs sm:mt-6 sm:space-y-3 sm:text-sm">
                {pkg.maxGuests && (
                  <Line included>
                    {t('marketing.pricing.upToGuests', { count: pkg.maxGuests })}
                  </Line>
                )}
                <Line included>{t('pricingPlus.permanentLink')}</Line>
                <Line included>{t('pricingPlus.noWatermark')}</Line>
                <Line included>{t('marketing.pricing.premiumNo')}</Line>
                <Line included={premium}>{t('pricingPlus.premiumTemplates')}</Line>
                <Line included={premium}>{t('pricingPlus.studio')}</Line>
                <Line included={premium}>{t('pricingPlus.colors')}</Line>
              </ul>
              <ButtonLink
                to="/register"
                className="mt-4 sm:mt-7"
                variant={premium ? 'gold' : 'primary'}
                size="md"
              >
                {t(premium ? 'pricingPlus.choosePremium' : 'marketing.pricing.choose')}
              </ButtonLink>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 rounded-card border border-line bg-surface p-4 sm:mt-14 sm:p-8">
        <h3 className="flex items-center justify-center gap-2 text-center text-base font-semibold sm:text-lg">
          <Sparkles className="size-5 text-gold-500" aria-hidden />
          {t('pricingPlus.everyPlan')}
        </h3>
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 sm:mt-6 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-5">
          {everyPlan.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-center gap-2 sm:flex-col sm:text-center">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 sm:size-12"
                aria-hidden
              >
                <Icon className="size-5" />
              </span>
              <span className="text-xs font-medium sm:text-sm">
                {t(`pricingPlus.every.${key}`)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-ink-soft sm:mt-6 sm:gap-x-8 sm:gap-y-2 sm:text-sm">
        {(['noSubscription', 'designFree', 'secure'] as const).map((key) => (
          <li key={key} className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-success-600" aria-hidden />
            {t(`pricingPlus.trust.${key}`)}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-sm text-muted">{t('marketing.pricing.note')}</p>
    </div>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-card border border-line bg-surface">
      {items.map((item) => (
        <details key={item.q} className="group px-4 py-3 sm:px-5 sm:py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium sm:text-base">
            {item.q}
            <span
              className="text-xl leading-none text-muted transition-transform group-open:rotate-45"
              aria-hidden
            >
              +
            </span>
          </summary>
          <p className="mt-2 text-sm text-ink-soft sm:mt-3 sm:text-base">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand() {
  const { t } = useTranslation();
  return (
    <div className="rounded-3xl bg-brand-800 px-5 py-8 text-center text-white sm:rounded-[2rem] sm:px-12 sm:py-12">
      <h2 className="text-xl font-semibold text-white sm:text-3xl">{t('marketing.cta.title')}</h2>
      <p className="mx-auto mt-3 max-w-xl text-brand-100">{t('marketing.cta.body')}</p>
      <ButtonLink to="/register" variant="gold" size="lg" className="mt-5 sm:mt-7">
        {t('marketing.cta.button')}
      </ButtonLink>
    </div>
  );
}
