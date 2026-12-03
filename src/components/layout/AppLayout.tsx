import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { ChevronDown, Heart, Languages, LogOut, Menu, PawPrint, RotateCcw, User, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SleepingCat } from '@/components/illustrations/scenes';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useAuthUI } from '@/features/account/AuthDialog';
import { Trans, useI18n, type TKey } from '@/i18n';

const NAV: Array<{ to: string; label: TKey; end?: boolean }> = [
  { to: paths.home, label: 'nav.home', end: true },
  { to: paths.stays, label: 'nav.stays' },
  { to: paths.adoption, label: 'nav.adoption' },
  { to: paths.vets, label: 'nav.vets' },
  { to: paths.saved, label: 'nav.saved' },
];

export function AppLayout() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        {t('nav.skipToContent')}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}

/**
 * Switches between English and Arabic. The visible label is always the
 * *other* language, written in that language ("العربية" / "English").
 */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { t, lang, setLanguage } = useI18n();
  const next = lang === 'ar' ? 'en' : 'ar';
  return (
    <button
      type="button"
      onClick={() => void setLanguage(next)}
      title={t('nav.languageToggleHint')}
      className={`min-h-10 items-center gap-1.5 rounded-full border-2 border-ink-900/20 px-3 font-bold whitespace-nowrap hover:border-ink-900 hover:bg-blush-100 ${className}`}
    >
      <Languages size={16} aria-hidden />
      <span lang={next}>{t('nav.languageToggle')}</span>
    </button>
  );
}

function Header() {
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating (adjusting state during render,
  // as recommended by React, instead of in an effect).
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-blush-100 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to={paths.home} className="rounded-xl" aria-label={t('nav.homeLink')}>
          <Logo size={34} />
        </Link>
        <nav aria-label={t('nav.main')} className="ms-6 hidden flex-1 items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `relative rounded-full px-3.5 py-2 font-display font-semibold transition ${
                  isActive ? 'bg-ink-900 text-cream' : 'text-ink-800 hover:bg-blush-100'
                }`
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <LanguageToggle className="hidden text-sm sm:inline-flex" />
          <AccountMenu />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full hover:bg-blush-100 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav id="mobile-nav" aria-label={t('nav.main')} className="border-t-2 border-blush-100 bg-cream px-4 py-3 lg:hidden">
          <ul className="grid gap-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-2xl px-4 py-3 font-display text-lg font-semibold ${isActive ? 'bg-ink-900 text-cream' : 'hover:bg-blush-100'}`
                  }
                >
                  <PawPrint size={16} aria-hidden /> {t(n.label)}
                </NavLink>
              </li>
            ))}
          </ul>
          <LanguageToggle className="mt-3 inline-flex sm:hidden" />
        </nav>
      )}
    </header>
  );
}

function AccountMenu() {
  const { t } = useI18n();
  const { user, signOut } = useApp();
  const { openAuth } = useAuthUI();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <button type="button" className="btn btn-ink !min-h-10 !px-4 text-sm whitespace-nowrap" onClick={() => openAuth('signin')}>
        <User size={16} aria-hidden /> {t('nav.signIn')}
      </button>
    );
  }

  const initials = user.fullName
    .split(' ')
    .filter((word) => /^\p{L}/u.test(word)) // skip "(demo)" and similar
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const items: Array<{ to: string; label: TKey }> = [
    { to: paths.accountSection('profile'), label: 'nav.profile' },
    { to: paths.accountSection('pets'), label: 'nav.myPets' },
    { to: paths.accountSection('reservations'), label: 'nav.stayRequests' },
    { to: paths.accountSection('listings'), label: 'nav.myListings' },
    { to: paths.accountSection('reviews'), label: 'nav.myReviews' },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border-2 border-ink-900 py-1 ps-1 pe-3 font-bold hover:bg-blush-100"
      >
        <span className="grid size-8 place-items-center rounded-full bg-coral-500 font-display text-sm text-ink-900">{initials}</span>
        <span className="hidden max-w-32 truncate text-sm sm:inline">{user.fullName}</span>
        <ChevronDown size={16} aria-hidden className={`transition ${open ? 'rotate-180' : ''}`} />
        <span className="sr-only">{t('nav.accountMenu')}</span>
      </button>
      {open && (
        <div role="menu" className="absolute end-0 mt-2 w-60 overflow-hidden rounded-2xl border-2 border-ink-900 bg-cream py-2 shadow-[var(--shadow-sticker)]">
          <p className="px-4 pb-2 text-xs text-ink-700">
            <span className="break-all">
              <Trans k="nav.signedInAs" values={{ email: user.email }} />
            </span>
          </p>
          {items.map((i) => (
            <Link key={i.to} role="menuitem" to={i.to} className="block px-4 py-2 font-semibold hover:bg-blush-100 focus-visible:bg-blush-100">
              {t(i.label)}
            </Link>
          ))}
          <Link role="menuitem" to={paths.saved} className="flex items-center gap-2 px-4 py-2 font-semibold hover:bg-blush-100">
            <Heart size={15} aria-hidden /> {t('nav.savedItems')}
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="mt-1 flex w-full items-center gap-2 border-t-2 border-blush-100 px-4 pt-3 pb-1 text-start font-semibold text-coral-700 hover:bg-blush-100"
          >
            <LogOut size={15} aria-hidden className="rtl:-scale-x-100" /> {t('nav.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}

function Footer() {
  const { t } = useI18n();
  const { resetDemo } = useApp();
  const [confirm, setConfirm] = useState(false);
  return (
    <footer className="mt-24 bg-ink-900 text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-4 pb-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="-mt-16">
          <SleepingCat className="w-44" coat="cream" />
          <p className="mt-2 font-display text-2xl font-semibold" dir="ltr">
            pawstay<span className="text-coral-500">.</span>
          </p>
          <p className="mt-2 max-w-sm text-sm text-cream/80">{t('nav.footer.tagline')}</p>
        </div>
        <nav aria-label={t('nav.footer.label')}>
          <h2 className="mb-3 font-display text-lg">{t('nav.footer.explore')}</h2>
          <ul className="space-y-2 text-sm text-cream/85">
            <li><Link className="hover:text-coral-300" to={paths.stays}>{t('nav.footer.findStay')}</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.adoption}>{t('nav.footer.adopt')}</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.vets}>{t('nav.footer.findVet')}</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.styleGuide}>{t('nav.footer.styleGuide')}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-lg">{t('nav.footer.aboutTitle')}</h2>
          <p className="text-sm text-cream/85">{t('nav.footer.aboutBody')}</p>
          <button type="button" onClick={() => setConfirm(true)} className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-cream/40 px-4 py-2 text-sm font-bold hover:border-coral-300 hover:text-coral-300">
            <RotateCcw size={15} aria-hidden /> {t('nav.footer.reset')}
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={resetDemo}
        title={t('nav.footer.resetTitle')}
        confirmLabel={t('nav.footer.resetConfirm')}
        destructive
      >
        {t('nav.footer.resetBody')}
      </ConfirmDialog>
    </footer>
  );
}

