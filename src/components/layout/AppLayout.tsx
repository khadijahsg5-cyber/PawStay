import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { ChevronDown, Heart, LogOut, Menu, PawPrint, RotateCcw, User, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { SleepingCat } from '@/components/illustrations/scenes';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useAuthUI } from '@/features/account/AuthDialog';

const NAV = [
  { to: paths.home, label: 'Home', end: true },
  { to: paths.stays, label: 'Find a Stay' },
  { to: paths.adoption, label: 'Adoption' },
  { to: paths.vets, label: 'Find a Vet' },
  { to: paths.saved, label: 'Saved' },
];

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        Skip to content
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

function Header() {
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
        <Link to={paths.home} className="rounded-xl" aria-label="PawStay home">
          <Logo size={34} />
        </Link>
        <nav aria-label="Main" className="ml-6 hidden flex-1 items-center gap-1 lg:flex">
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
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <AccountMenu />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full hover:bg-blush-100 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Main" className="border-t-2 border-blush-100 bg-cream px-4 py-3 lg:hidden">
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
                  <PawPrint size={16} aria-hidden /> {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

function AccountMenu() {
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
      <button type="button" className="btn btn-ink !min-h-10 !px-4 text-sm" onClick={() => openAuth('signin')}>
        <User size={16} aria-hidden /> Sign in
      </button>
    );
  }

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const items = [
    { to: paths.accountSection('profile'), label: 'Profile' },
    { to: paths.accountSection('pets'), label: 'My pets' },
    { to: paths.accountSection('reservations'), label: 'Stay requests' },
    { to: paths.accountSection('listings'), label: 'My adoption listings' },
    { to: paths.accountSection('reviews'), label: 'My reviews' },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border-2 border-ink-900 py-1 pr-3 pl-1 font-bold hover:bg-blush-100"
      >
        <span className="grid size-8 place-items-center rounded-full bg-coral-500 font-display text-sm text-ink-900">{initials}</span>
        <span className="hidden max-w-32 truncate text-sm sm:inline">{user.fullName}</span>
        <ChevronDown size={16} aria-hidden className={`transition ${open ? 'rotate-180' : ''}`} />
        <span className="sr-only">Account menu</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border-2 border-ink-900 bg-cream py-2 shadow-[var(--shadow-sticker)]">
          <p className="px-4 pb-2 text-xs text-ink-700">
            Signed in as <span className="font-bold break-all">{user.email}</span>
          </p>
          {items.map((i) => (
            <Link key={i.to} role="menuitem" to={i.to} className="block px-4 py-2 font-semibold hover:bg-blush-100 focus-visible:bg-blush-100">
              {i.label}
            </Link>
          ))}
          <Link role="menuitem" to={paths.saved} className="flex items-center gap-2 px-4 py-2 font-semibold hover:bg-blush-100">
            <Heart size={15} aria-hidden /> Saved items
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="mt-1 flex w-full items-center gap-2 border-t-2 border-blush-100 px-4 pt-3 pb-1 text-left font-semibold text-coral-700 hover:bg-blush-100"
          >
            <LogOut size={15} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function Footer() {
  const { resetDemo } = useApp();
  const [confirm, setConfirm] = useState(false);
  return (
    <footer className="mt-24 bg-ink-900 text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-4 pb-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="-mt-16">
          <SleepingCat className="w-44" coat="cream" />
          <p className="mt-2 font-display text-2xl font-semibold">
            pawstay<span className="text-coral-500">.</span>
          </p>
          <p className="mt-2 max-w-sm text-sm text-cream/80">
            Compare cat-friendly boarding, adopt a new friend and find a vet in Jeddah. PawStay never takes payments; you arrange everything directly with
            each provider.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-3 font-display text-lg">Explore</h2>
          <ul className="space-y-2 text-sm text-cream/85">
            <li><Link className="hover:text-coral-300" to={paths.stays}>Find a stay</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.adoption}>Adopt or rehome</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.vets}>Find a vet</Link></li>
            <li><Link className="hover:text-coral-300" to={paths.styleGuide}>Style guide</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-display text-lg">About this prototype</h2>
          <p className="text-sm text-cream/85">
            A student project for BSCS 3365 &amp; BSCS 3345. All businesses, people, ratings and reviews are fictional. Your demo activity is stored only in this
            browser.
          </p>
          <button type="button" onClick={() => setConfirm(true)} className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-cream/40 px-4 py-2 text-sm font-bold hover:border-coral-300 hover:text-coral-300">
            <RotateCcw size={15} aria-hidden /> Reset demo data
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={resetDemo}
        title="Reset the demo?"
        confirmLabel="Reset everything"
        destructive
      >
        This signs you out and removes every account, pet, stay request, listing, review and saved item created in this browser. The fictional sample data
        stays. This cannot be undone.
      </ConfirmDialog>
    </footer>
  );
}
