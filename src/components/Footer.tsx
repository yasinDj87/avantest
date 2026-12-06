import { Link } from 'react-router-dom';
import { BOUTIQUE_DISCLAIMER, FOOTER_CONTENT } from '../content';
import { useRepository } from '../context/RepositoryContext';
import { AvanLogo } from './AvanLogo';

export function Footer() {
  const { settings, siteContent } = useRepository();

  return (
    <footer className="w-full bg-surface-container-low py-space-xl border-t border-surface-container-high/70">
      <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg items-start">
          <div className="flex flex-col gap-space-sm">
            <AvanLogo size="md" />
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              {siteContent.footerAbout || FOOTER_CONTENT.description}
            </p>
          </div>

          <div className="flex flex-col gap-space-sm">
            <span className="font-label-lg text-label-lg text-on-surface">
              {FOOTER_CONTENT.quickLinksTitle}
            </span>
            <div className="flex flex-wrap gap-space-md">
              {FOOTER_CONTENT.links.map((item, idx) => (
                <Link
                  key={`${item.to}-${idx}`}
                  to={item.to}
                  className="font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/admin"
                className="font-body-md text-body-md text-secondary hover:text-luxury-gold transition-colors cursor-pointer"
              >
                {FOOTER_CONTENT.adminLinkLabel}
              </Link>
            </div>
          </div>

          <div className="md:text-end flex flex-col md:items-end gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <a
                href={siteContent.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-surface-container-lowest hover:bg-primary hover:text-on-primary font-label-md text-on-surface transition-colors"
              >
                Instagram
              </a>
              <a
                href={settings.telegramSupportUrl || siteContent.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-full bg-surface-container-lowest hover:bg-primary hover:text-on-primary font-label-md text-on-surface transition-colors"
              >
                Telegram
              </a>
            </div>
            <p className="font-label-md text-label-md text-on-surface-variant">
              {siteContent.footerCopyright || FOOTER_CONTENT.copyrightText}
            </p>
          </div>
        </div>

        <div className="pt-space-md border-t border-surface-container-high/70 flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm text-on-surface-variant">
          <p className="font-label-sm text-label-sm">
            {BOUTIQUE_DISCLAIMER}
          </p>
          <span className="font-label-sm text-label-sm text-luxury-gold shrink-0">
            {settings.boutiquePhone}
          </span>
        </div>
      </div>
    </footer>
  );
}
