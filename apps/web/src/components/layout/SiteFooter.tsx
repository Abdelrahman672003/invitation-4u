import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/brand/Logo';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { BUSINESS_ADDRESS, BUSINESS_PHONE, SUPPORT_EMAIL } from '@/lib/contact';

export function SiteFooter() {
  const { t } = useTranslation();
  const columns = [
    {
      title: t('footer.product'),
      links: [
        { to: '/templates', label: t('nav.templates') },
        { to: '/#how-it-works', label: t('nav.howItWorks') },
        { to: '/#pricing', label: t('nav.pricing') },
      ],
    },
    {
      title: t('footer.support'),
      links: [
        { to: '/#faq', label: t('nav.faq') },
        { to: '/contact', label: t('footer.contact') },
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        { to: '/terms', label: t('footer.terms') },
        { to: '/privacy', label: t('footer.privacy') },
        { to: '/refund-policy', label: t('footer.refund') },
      ],
    },
  ];

  return (
    <footer className="mt-12 border-t border-line bg-surface/60 sm:mt-24">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-10 md:py-10">
        <div>
          <Logo />
          <p className="mt-2 max-w-xs text-sm text-muted">{t('brand.tagline')}</p>
          {/* The details are left-to-right text, but each line starts at the page's own start edge. */}
          <address className="mt-3 max-w-xs space-y-0.5 text-sm not-italic text-muted">
            <p>
              <bdi dir="ltr">{BUSINESS_ADDRESS}</bdi>
            </p>
            <p>
              <a
                href={`tel:${BUSINESS_PHONE.replace(/\s/g, '')}`}
                className="inline-block py-1 hover:underline md:py-0"
              >
                <bdi dir="ltr">{BUSINESS_PHONE}</bdi>
              </a>
            </p>
            <p>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-block py-1 hover:underline md:py-0"
              >
                <bdi dir="ltr">{SUPPORT_EMAIL}</bdi>
              </a>
            </p>
          </address>
          <SocialLinks
            className="mt-4"
            linkClassName="size-9 rounded-full bg-sunken text-ink-soft hover:bg-brand-50 hover:text-brand-700"
          />
        </div>
        {/* On a phone the link columns sit side by side; from md up they join the page grid. */}
        <div className="grid grid-cols-3 gap-x-2 gap-y-4 md:contents">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="mb-1 text-sm font-semibold text-ink md:mb-3">{column.title}</h2>
              <ul className="text-sm text-ink-soft">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-block py-2 text-[13px] hover:text-ink hover:underline md:py-1.5 md:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-center text-sm text-muted sm:flex-row sm:justify-between sm:px-6 sm:text-start">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p>{t('footer.madeIn')}</p>
        </div>
      </div>
    </footer>
  );
}
