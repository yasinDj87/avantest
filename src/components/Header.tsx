import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { HEADER_CONTENT } from '../content';
import { useRepository } from '../context/RepositoryContext';
import { toPersianDigits } from '../utils/persian';
import { AvanLogo } from './AvanLogo';

export function Header() {
  const { cartCount, siteContent, settings, userAuth } = useRepository();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link-luxury font-label-lg text-label-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      isActive ? 'text-on-surface font-bold' : 'text-on-surface-variant hover:text-on-surface'
    }`;

  const accountTarget = userAuth.isAuthenticated ? '/profile' : '/auth';

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-16 max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center shrink-0 cursor-pointer"
          aria-label={HEADER_CONTENT.brandAlt}
        >
          <AvanLogo size="md" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-space-lg">
          {HEADER_CONTENT.navLinks.map((item) => {
            const target = item.to === '/profile' && !userAuth.isAuthenticated ? '/auth' : item.to;
            return (
              <NavLink
                key={item.to}
                to={target}
                end={item.to === '/'}
                className={(state) =>
                  `${navLinkClass(state)}${item.showCartBadge ? ' inline-flex items-center gap-1.5' : ''}`
                }
              >
                <span>{item.to === '/profile' && !userAuth.isAuthenticated ? 'ورود / پروفایل' : item.label}</span>
                {item.showCartBadge && cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-luxury-gold text-on-primary text-[11px] font-bold tabular-nums">
                    {toPersianDigits(cartCount)}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-space-sm shrink-0">
          <Link
            to="/admin"
            title={HEADER_CONTENT.adminButtonText}
            className="hidden sm:inline-flex items-center gap-1.5 bg-soft-surface hover:bg-surface-container-high text-on-surface rounded-full px-3.5 py-1.5 font-label-md text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-luxury-gold">
              dashboard
            </span>
            <span>{HEADER_CONTENT.adminButtonText}</span>
          </Link>

          <a
            href={settings.telegramSupportUrl || siteContent.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury-glow hidden sm:inline-flex bg-primary text-on-primary hover:bg-primary-container rounded-full px-space-md py-space-xs font-label-lg text-label-lg whitespace-nowrap shrink-0"
          >
            {HEADER_CONTENT.telegramButtonText}
          </a>

          <Link
            to={accountTarget}
            aria-label={HEADER_CONTENT.accountAriaLabel}
            title={userAuth.isAuthenticated ? userAuth.profile.name : 'ورود / پروفایل کاربری'}
            className={`relative h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              userAuth.isAuthenticated
                ? 'px-2.5 gap-1.5 bg-primary text-on-primary hover:bg-primary-container'
                : 'w-8 bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-[18px] text-luxury-gold">person</span>
            {userAuth.isAuthenticated && (
              <span className="hidden lg:inline font-label-sm text-label-sm max-w-[84px] truncate">
                {userAuth.profile.name.split(' ')[0]}
              </span>
            )}
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="منو"
            className="md:hidden w-9 h-9 rounded-full bg-soft-surface flex items-center justify-center text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-pure-white border-t border-surface-container-high px-margin py-space-md flex flex-col gap-space-sm shadow-lg">
          {HEADER_CONTENT.navLinks.map((item) => {
            const target = item.to === '/profile' && !userAuth.isAuthenticated ? '/auth' : item.to;
            return (
              <Link
                key={item.to}
                to={target}
                onClick={() => setMobileMenuOpen(false)}
                className="text-start py-2 font-label-lg text-on-surface flex items-center justify-between"
              >
                <span>{item.to === '/profile' && !userAuth.isAuthenticated ? 'ورود / پروفایل کاربری' : item.label}</span>
                {item.showCartBadge && (
                  <span className="bg-luxury-gold text-on-primary rounded-full px-2 py-0.5 text-xs tabular-nums">
                    {toPersianDigits(cartCount)}
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            to="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="text-start py-2 font-label-lg text-secondary flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span>{HEADER_CONTENT.adminButtonText}</span>
          </Link>
          <a
            href={settings.telegramSupportUrl || siteContent.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 bg-primary text-on-primary rounded-full py-2.5 px-4 text-center font-label-lg"
          >
            {HEADER_CONTENT.telegramButtonText}
          </a>
        </div>
      )}
    </header>
  );
}
