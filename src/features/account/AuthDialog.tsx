import { createContext, useCallback, useContext, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/fields';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { isValidEmail, validateRegistration } from './logic';
import { msg, useI18n, type Message } from '@/i18n';

/**
 * Simulated authentication (SF-01).
 * - No password is ever stored or checked: the password box exists only so
 *   the flow looks familiar, and the UI says so.
 * - `requireAuth(reason, then)` lets any button ask for sign-in first and
 *   continue with the original action afterwards.
 */

interface AuthUI {
  openAuth(mode?: Mode, reason?: string): void;
  /** Returns true if already signed in; otherwise opens the dialog and runs `then` after sign-in. */
  requireAuth(reason: string, then?: () => void): boolean;
}

type Mode = 'signin' | 'register';

const AuthContext = createContext<AuthUI | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user } = useApp();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('signin');
  const [reason, setReason] = useState<string | undefined>();
  const pending = useRef<(() => void) | undefined>(undefined);

  const openAuth = useCallback((m: Mode = 'signin', r?: string) => {
    setMode(m);
    setReason(r);
    setOpen(true);
  }, []);

  const requireAuth = useCallback(
    (r: string, then?: () => void) => {
      if (user) return true;
      pending.current = then;
      openAuth('signin', r);
      return false;
    },
    [user, openAuth],
  );

  const handleSuccess = () => {
    setOpen(false);
    const next = pending.current;
    pending.current = undefined;
    // Run after the store update has rendered.
    if (next) window.setTimeout(next, 0);
  };

  return (
    <AuthContext.Provider value={{ openAuth, requireAuth }}>
      {children}
      <Dialog
        open={open}
        onClose={() => {
          pending.current = undefined;
          setOpen(false);
        }}
        title={mode === 'signin' ? t('account.auth.signInTitle') : t('account.auth.registerTitle')}
        description={reason ?? (mode === 'signin' ? t('account.auth.signInDesc') : t('account.auth.registerDesc'))}
        size="sm"
        art={
          <PetIllustration
            avatar={{ species: 'cat', coat: mode === 'signin' ? 'tuxedo' : 'ginger', pattern: mode === 'signin' ? 'solid' : 'tabby', mood: mode === 'signin' ? 'curious' : 'content' }}
            animated
            className="w-20"
          />
        }
      >
        <AuthForm mode={mode} setMode={setMode} onSuccess={handleSuccess} />
      </Dialog>
    </AuthContext.Provider>
  );
}

function AuthForm({ mode, setMode, onSuccess }: { mode: Mode; setMode: (m: Mode) => void; onSuccess: () => void }) {
  const { register, signIn, signInDemo, signInWithGoogleDemo, users } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ fullName?: Message; email?: Message; password?: Message; form?: Message }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'register') {
      const errs: typeof errors = validateRegistration({ fullName, email }, users);
      if (password.length < 6) errs.password = msg('passwordTooShort');
      setErrors(errs);
      if (Object.keys(errs).length) return;
      const res = register({ fullName, email });
      if (!res.ok) return setErrors({ form: res.error });
      toast(t('account.auth.toastWelcome', { name: fullName.trim().split(' ')[0]! }));
      onSuccess();
    } else {
      const errs: typeof errors = {};
      if (!isValidEmail(email)) errs.email = msg('emailInvalid');
      if (!password) errs.password = msg('passwordRequired');
      setErrors(errs);
      if (Object.keys(errs).length) return;
      const res = signIn(email);
      if (!res.ok) return setErrors({ form: res.error });
      toast(t('account.auth.toastBack'));
      onSuccess();
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            signInWithGoogleDemo();
            toast(t('account.auth.toastGoogle'));
            onSuccess();
          }}
        >
          <GoogleGlyph /> {t('account.auth.google')} <span className="text-xs font-normal">{t('account.auth.demoTag')}</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            signInDemo();
            toast(t('account.auth.toastDemo'));
            onSuccess();
          }}
        >
          {t('account.auth.useDemo')}
        </button>
      </div>
      <div className="flex items-center gap-3 text-xs font-bold text-ink-700 uppercase">
        <span className="h-0.5 flex-1 bg-blush-200" /> {t('account.auth.orEmail')} <span className="h-0.5 flex-1 bg-blush-200" />
      </div>
      <form noValidate onSubmit={submit} className="space-y-4">
        {mode === 'register' && (
          <TextField label={t('account.auth.fullName')} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName && tm(errors.fullName)} />
        )}
        <TextField label={t('account.auth.email')} type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email && tm(errors.email)} />
        <TextField
          label={t('account.auth.password')}
          type="password"
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password && tm(errors.password)}
          hint={t('account.auth.passwordHint')}
        />
        {errors.form && (
          <p role="alert" className="rounded-xl bg-blush-100 px-3 py-2 text-sm font-semibold text-danger-700">
            {tm(errors.form)}
          </p>
        )}
        <button type="submit" className="btn btn-ink w-full">
          {mode === 'signin' ? t('account.auth.signIn') : t('account.auth.createAccount')}
        </button>
      </form>
      <p className="text-center text-sm text-ink-700">
        {mode === 'signin' ? t('account.auth.newHere') : t('account.auth.haveAccount')}{' '}
        <button
          type="button"
          className="font-bold text-coral-700 underline underline-offset-2"
          onClick={() => {
            setErrors({});
            setMode(mode === 'signin' ? 'register' : 'signin');
          }}
        >
          {mode === 'signin' ? t('account.auth.switchRegister') : t('account.auth.switchSignIn')}
        </button>
      </p>
    </div>
  );
}

function GoogleGlyph() {
  // Neutral multicolour "G"-like glyph, not the official logo.
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
      <circle cx="10" cy="10" r="8" fill="none" stroke="var(--color-ink-900)" strokeWidth="2.5" strokeDasharray="12 4" />
      <path d="M10 10 h7" stroke="var(--color-coral-500)" strokeWidth="2.5" />
    </svg>
  );
}

export function useAuthUI(): AuthUI {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthUI must be used inside AuthProvider');
  return ctx;
}
