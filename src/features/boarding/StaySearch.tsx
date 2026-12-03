import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';
import type { Species } from '@/types/models';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { addDays, todayISO } from '@/utils/dates';
import { validateStayDates } from './logic';
import { paths } from '@/app/paths';
import { useI18n, type Message } from '@/i18n';

/** Quick search used on the homepage. Sends the query to /stays via the URL. */
export function StaySearch() {
  const navigate = useNavigate();
  const { t, tm } = useI18n();
  const today = todayISO();
  const [district, setDistrict] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [species, setSpecies] = useState<Species>('cat');
  const [error, setError] = useState<Message | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (checkIn || checkOut) {
      const errs = validateStayDates(checkIn, checkOut, today);
      const msg = errs.checkIn ?? errs.checkOut;
      if (msg) return setError(msg);
    }
    setError(null);
    const params = new URLSearchParams();
    if (district) params.set('district', district);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (species !== 'cat') params.set('species', species);
    navigate(`${paths.stays}?${params}`);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={t('stays.search.label')}
      className="relative z-10 rounded-[1.75rem] border-2 border-ink-900 bg-cream p-3 shadow-[var(--shadow-sticker)]"
    >
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto_auto]">
        <label className="rounded-2xl px-3 py-2 hover:bg-blush-50">
          <span className="block text-xs font-extrabold tracking-wide text-ink-700 uppercase">{t('stays.search.where')}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full bg-transparent font-bold outline-none">
            <option value="">{t('stays.search.anyDistrict')}</option>
            {JEDDAH_DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="rounded-2xl px-3 py-2 hover:bg-blush-50">
          <span className="block text-xs font-extrabold tracking-wide text-ink-700 uppercase">{t('stays.checkIn')}</span>
          <input
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (e.target.value && (!checkOut || checkOut <= e.target.value)) setCheckOut(addDays(e.target.value, 3));
            }}
            className="w-full bg-transparent font-bold outline-none"
          />
        </label>
        <label className="rounded-2xl px-3 py-2 hover:bg-blush-50">
          <span className="block text-xs font-extrabold tracking-wide text-ink-700 uppercase">{t('stays.checkOut')}</span>
          <input type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-transparent font-bold outline-none" />
        </label>
        <fieldset className="flex items-center gap-1 rounded-2xl px-2 py-2">
          <legend className="sr-only">{t('stays.search.petType')}</legend>
          {(['cat', 'dog'] as const).map((s) => (
            <label
              key={s}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-sm font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700 ${
                species === s ? 'bg-ink-900 text-cream' : 'bg-blush-100'
              }`}
            >
              <input type="radio" name="hero-species" className="sr-only" checked={species === s} onChange={() => setSpecies(s)} />
              {t(`common.species.${s}`)}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn btn-primary sm:col-span-2 lg:col-span-1">
          <Search size={18} aria-hidden /> {t('stays.search.submit')}
        </button>
      </div>
      {error && (
        <p role="alert" className="px-3 pt-2 text-sm font-semibold text-danger-700">
          {tm(error)}
        </p>
      )}
    </form>
  );
}
