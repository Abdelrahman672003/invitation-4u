import type { ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  CircleHelp,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Sparkles,
  Tag,
  Undo2,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { SOCIAL_LINKS } from '@/lib/social';
import { BUSINESS_ADDRESS, BUSINESS_PHONE, SUPPORT_EMAIL, SUPPORT_WHATSAPP } from '@/lib/contact';
import { cn } from '@/lib/cn';
import { localized } from '@invite/shared';
import { ButtonLink } from '@/components/ui/Button';
import { useCategories } from '@/features/categories/api';
import { CtaBand, FaqList, PricingCards } from '@/features/marketing/sections';
import {
  Anatomy,
  Band,
  DarkBackdrop,
  DarkSteps,
  OccasionShowcase,
  PhoneDemo,
  PremiumHeading,
  Tools,
} from '@/features/marketing/home';
import { useTemplates } from '@/features/templates/api';
import { TemplateCard } from '@/features/templates/TemplateCard';
import { TemplateThumb } from '@/features/templates/TemplateThumb';
import { currentLocale } from '@/i18n';

type Item = { title: string; body: string };
type Faq = { q: string; a: string };
type LegalSection = { h: string; p: string };

function Page({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold sm:text-4xl">{title}</h1>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm text-ink-soft sm:mt-3 sm:text-base">{subtitle}</p>
      )}
      <div className="mt-5 sm:mt-10">{children}</div>
    </div>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const steps = t('marketing.steps.items', { returnObjects: true }) as Item[];
  const anatomy = t('marketing.home.anatomy.items', { returnObjects: true }) as Item[];
  const tools = t('marketing.home.tools.items', { returnObjects: true }) as Item[];
  const points = t('marketing.hero.points', { returnObjects: true }) as string[];
  const faq = t('marketing.faq.items', { returnObjects: true }) as Faq[];
  const included = t('marketing.pricingPage.items', { returnObjects: true }) as string[];
  const templates = useTemplates();
  const all = templates.data ?? [];
  const wedding =
    all.find((item) => item.categorySlug === 'wedding' && item.isPremium) ??
    all.find((item) => item.categorySlug === 'wedding');
  const sideLeft = all.find((item) => item.categorySlug === 'birthday');
  const sideRight = all.find((item) => item.categorySlug === 'graduation');

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-brand-900 via-brand-800 to-brand-900 px-4 pb-10 pt-8 text-white sm:px-6 sm:pb-24 sm:pt-20 lg:pt-28">
        <DarkBackdrop />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 sm:gap-16 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-fade-up text-center lg:text-start">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-400/50 px-3 py-1 text-xs font-medium text-gold-200 sm:mb-5 sm:px-4 sm:py-1.5 sm:text-sm">
              <Sparkles className="size-4" aria-hidden />
              {t('marketing.hero.eyebrow')}
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] text-white sm:text-6xl">
              {t('marketing.hero.title')}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-brand-100 sm:mt-6 sm:text-lg lg:mx-0">
              {t('marketing.hero.subtitle')}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:mt-9 sm:gap-3 lg:justify-start">
              <ButtonLink to="/register" variant="gold" size="lg">
                {t('marketing.hero.primary')}
                <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden />
              </ButtonLink>
              <ButtonLink
                to="/templates"
                variant="secondary"
                size="lg"
                className="border-white/30 bg-transparent text-white hover:border-white/60 hover:bg-white/10"
              >
                {t('marketing.hero.secondary')}
              </ButtonLink>
            </div>
            <ul className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-brand-100 sm:mt-10 sm:gap-x-6 sm:gap-y-2 sm:text-sm lg:justify-start">
              {points.map((point) => (
                <li key={point} className="inline-flex items-center gap-2">
                  <Check className="size-4 text-gold-300" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div
              className="absolute inset-x-6 inset-y-10 -z-10 rounded-full bg-gold-400/20 blur-3xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -start-10 top-20 z-0 hidden w-36 -rotate-6 lg:block"
              aria-hidden
            >
              {sideLeft && (
                <TemplateThumb
                  template={sideLeft}
                  className="rounded-xl shadow-lift ring-1 ring-white/20"
                />
              )}
            </div>
            <div
              className="pointer-events-none absolute -end-10 bottom-12 z-0 hidden w-36 rotate-6 lg:block"
              aria-hidden
            >
              {sideRight && (
                <TemplateThumb
                  template={sideRight}
                  className="rounded-xl shadow-lift ring-1 ring-white/20"
                />
              )}
            </div>
            <PhoneDemo categorySlug="wedding" template={wedding} className="relative z-10" />
          </div>
        </div>
      </section>

      <Band className="bg-canvas">
        <PremiumHeading
          eyebrow={t('marketing.home.anatomy.eyebrow')}
          title={t('marketing.home.anatomy.title')}
          subtitle={t('marketing.home.anatomy.subtitle')}
        />
        <Anatomy items={anatomy} />
      </Band>

      <Band className="bg-sunken">
        <PremiumHeading
          eyebrow={t('marketing.home.designs.eyebrow')}
          title={t('marketing.home.designs.title')}
          subtitle={t('marketing.home.designs.subtitle')}
        />
        <OccasionShowcase />
      </Band>

      <Band className="bg-canvas">
        <PremiumHeading
          eyebrow={t('marketing.home.tools.eyebrow')}
          title={t('marketing.home.tools.title')}
        />
        <Tools items={tools} />
      </Band>

      <section
        id="how-it-works"
        className="relative isolate scroll-mt-16 overflow-hidden bg-brand-900 px-4 py-10 sm:px-6 sm:py-24"
      >
        <DarkBackdrop />
        <div className="relative mx-auto max-w-6xl">
          <PremiumHeading
            dark
            eyebrow={t('marketing.home.steps.eyebrow')}
            title={t('marketing.steps.title')}
          />
          <DarkSteps items={steps} />
        </div>
      </section>

      <Band id="pricing" className="scroll-mt-16 bg-canvas">
        <PremiumHeading
          eyebrow={t('marketing.home.pricing.eyebrow')}
          title={t('marketing.pricing.title')}
          subtitle={t('marketing.pricing.subtitle')}
        />
        <PricingCards />
        <h3 className="mb-3 mt-8 text-center font-display text-lg font-semibold sm:mt-12 sm:text-xl">
          {t('marketing.pricingPage.includes')}
        </h3>
        <ul className="mx-auto grid max-w-3xl grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-ink-soft sm:flex sm:flex-wrap sm:justify-center sm:gap-x-8 sm:gap-y-2 sm:text-base">
          {included.map((line) => (
            <li key={line} className="inline-flex items-center gap-2">
              <Check className="size-4 text-success-600" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
      </Band>

      <Band id="faq" className="scroll-mt-16 bg-sunken">
        <div className="mx-auto max-w-3xl">
          <PremiumHeading
            eyebrow={t('marketing.home.faq.eyebrow')}
            title={t('marketing.faq.title')}
          />
          <FaqList items={faq} />
          <Link
            to="/contact"
            className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline"
          >
            {t('marketing.faq.more')}
          </Link>
        </div>
      </Band>

      <Band className="bg-canvas !py-8 sm:!py-16">
        <CtaBand />
      </Band>
    </>
  );
}

export function CategoryPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const locale = currentLocale();
  const categories = useCategories();
  const templates = useTemplates(slug);
  const category = categories.data?.find((item) => item.slug === slug);

  if (categories.data && !category) {
    return (
      <Page title={t('marketing.categoryPage.notFound')}>
        <ButtonLink to="/" variant="secondary">
          {t('marketing.categoryPage.back')}
        </ButtonLink>
      </Page>
    );
  }

  return (
    <Page
      title={category ? localized(category, locale) : t('common.loading')}
      subtitle={category ? t(`categories.${category.slug}`, { defaultValue: '' }) : undefined}
    >
      {category && category.subtypes.length > 0 && (
        <p className="-mt-2 mb-4 text-xs text-ink-soft sm:-mt-4 sm:mb-8 sm:text-sm">
          {t('marketing.categories.subtypes')}:{' '}
          {category.subtypes.map((subtype) => localized(subtype, locale)).join(' · ')}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-4">
        {templates.data?.map((template) => (
          <li key={template.id}>
            <TemplateCard template={template} />
          </li>
        ))}
      </ul>
      {templates.data?.length === 0 && (
        <p className="text-muted">{t('marketing.categoryPage.empty')}</p>
      )}
    </Page>
  );
}

export function ContactPage() {
  const { t } = useTranslation();
  const whatsappHref = SUPPORT_WHATSAPP
    ? `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(t('marketing.contact.whatsapp.prefill'))}`
    : '';
  const tips = t('marketing.contact.tips.items', { returnObjects: true }) as string[];
  const channelClass =
    'group flex flex-col rounded-card border border-line bg-surface p-4 shadow-soft transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift sm:p-6';
  const iconClass =
    'grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white sm:size-12';
  const helpLinks = [
    { to: '/#faq', icon: CircleHelp, label: t('marketing.contact.help.faq') },
    { to: '/refund-policy', icon: Undo2, label: t('marketing.contact.help.refund') },
    { to: '/#pricing', icon: Tag, label: t('marketing.contact.help.pricing') },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-10">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium text-brand-700 sm:text-sm">
          {t('marketing.contact.eyebrow')}
        </p>
        <h1 className="mt-1 text-2xl font-semibold sm:mt-2 sm:text-4xl">
          {t('marketing.contact.title')}
        </h1>
        <p className="mt-2 text-sm text-ink-soft sm:mt-3 sm:text-base">
          {t('marketing.contact.subtitle')}
        </p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-success-50 px-3 py-1 text-xs font-medium text-success-700 sm:mt-5 sm:px-4 sm:py-1.5 sm:text-sm">
          <Clock className="size-4" aria-hidden />
          {t('marketing.contact.hours')}
        </p>
      </header>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 md:grid-cols-3">
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(channelClass, 'col-span-2 md:col-span-1')}
          >
            <span className={iconClass}>
              <MessageCircle className="size-6" aria-hidden />
            </span>
            <h2 className="mt-3 text-base font-semibold sm:mt-4 sm:text-lg">
              {t('marketing.contact.whatsapp.title')}
            </h2>
            <p className="mt-1 flex-1 text-xs text-ink-soft sm:text-sm">
              {t('marketing.contact.whatsapp.body')}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 sm:mt-4">
              {t('marketing.contact.whatsapp.cta')}
              <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </span>
          </a>
        )}
        {SUPPORT_EMAIL && (
          <a href={`mailto:${SUPPORT_EMAIL}`} className={channelClass}>
            <span className={iconClass}>
              <Mail className="size-6" aria-hidden />
            </span>
            <h2 className="mt-3 text-base font-semibold sm:mt-4 sm:text-lg">
              {t('marketing.contact.emailLabel')}
            </h2>
            <p className="mt-1 flex-1 text-xs text-ink-soft sm:text-sm">
              {t('marketing.contact.emailBody')}
            </p>
            <span
              className="mt-3 break-all text-[11px] font-medium text-brand-700 sm:mt-4 sm:text-sm"
              dir="ltr"
            >
              {SUPPORT_EMAIL}
            </span>
          </a>
        )}
        {SOCIAL_LINKS.length > 0 && (
          <div className={cn(channelClass, 'hover:translate-y-0')}>
            <span className={iconClass}>
              <Share2 className="size-6" aria-hidden />
            </span>
            <h2 className="mt-3 text-base font-semibold sm:mt-4 sm:text-lg">
              {t('marketing.contact.follow')}
            </h2>
            <p className="mt-1 flex-1 text-xs text-ink-soft sm:text-sm">
              {t('marketing.contact.socialBody')}
            </p>
            <SocialLinks
              className="mt-4"
              size="size-5"
              linkClassName="size-11 rounded-full bg-sunken text-ink-soft hover:bg-brand-50 hover:text-brand-700"
            />
          </div>
        )}
        {!whatsappHref && !SUPPORT_EMAIL && SOCIAL_LINKS.length === 0 && (
          <div className="rounded-card border border-dashed border-line-strong p-6 text-center text-ink-soft md:col-span-3">
            {t('marketing.contact.soon')}
          </div>
        )}
      </div>

      <section className="mt-4 rounded-card border border-line bg-surface p-4 sm:mt-8 sm:p-6">
        <h2 className="text-base font-semibold sm:text-lg">
          {t('marketing.contact.business.title')}
        </h2>
        <ul className="mt-3 grid gap-3 text-sm text-ink-soft sm:mt-4 sm:gap-4 md:grid-cols-3">
          <li className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
            <address className="not-italic">
              <bdi dir="ltr">{BUSINESS_ADDRESS}</bdi>
            </address>
          </li>
          <li className="flex items-start gap-3">
            <Phone className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
            <a href={`tel:${BUSINESS_PHONE.replace(/\s/g, '')}`} className="hover:underline">
              <bdi dir="ltr">{BUSINESS_PHONE}</bdi>
            </a>
          </li>
          <li className="flex items-start gap-3">
            <Mail className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:underline">
              <bdi dir="ltr">{SUPPORT_EMAIL}</bdi>
            </a>
          </li>
        </ul>
      </section>

      <div className="mt-4 grid gap-4 sm:mt-8 sm:gap-8 md:grid-cols-2">
        <section className="rounded-card border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-base font-semibold sm:text-lg">
            {t('marketing.contact.help.title')}
          </h2>
          <ul className="mt-2 sm:mt-4 sm:space-y-2">
            {helpLinks.map(({ to, icon: Icon, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm text-ink-soft transition-colors hover:bg-sunken hover:text-ink sm:px-3 sm:text-base"
                >
                  <Icon className="size-5 text-brand-700" aria-hidden />
                  <span className="flex-1">{label}</span>
                  <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-card border border-line bg-surface p-4 sm:p-6">
          <h2 className="text-base font-semibold sm:text-lg">
            {t('marketing.contact.tips.title')}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft sm:mt-4 sm:space-y-2.5">
            {tips.map((tip) => (
              <li key={tip} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-success-600" aria-hidden />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function LegalPage({ doc }: { doc: 'terms' | 'privacy' | 'refund' }) {
  const { t } = useTranslation();
  const sections = t(`legal.${doc}.sections`, { returnObjects: true }) as LegalSection[];
  return (
    <Page title={t(`legal.${doc}.title`)}>
      <div className="max-w-3xl">
        <div className="space-y-4 sm:space-y-6">
          {sections.map((section) => (
            <section key={section.h}>
              <h2 className="text-base font-semibold sm:text-lg">{section.h}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft sm:mt-1.5 sm:text-base">
                {section.p}
              </p>
            </section>
          ))}
        </div>
      </div>
    </Page>
  );
}
