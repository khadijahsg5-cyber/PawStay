import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import type { AdoptionListing } from '@/types/models';
import { paths } from '@/app/paths';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { JEDDAH_DISTRICTS } from '@/data/helpers';
import { ChipCheckbox, SelectField, Segmented, TextArea, TextField } from '@/components/ui/fields';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { AvatarPicker } from '@/features/account/AvatarPicker';
import { useAuthUI } from '@/features/account/AuthDialog';
import { validateListing, type ListingErrors, type ListingInput } from '@/features/adoption/logic';
import { NotFoundPage } from './NotFoundPage';
import { useI18n, type Message } from '@/i18n';
import { TEMPERAMENTS, type Temperament } from '@/utils/format';

const BLANK: ListingInput = {
  petName: '',
  species: 'cat',
  breed: '',
  ageMonths: 12,
  gender: 'female',
  district: '',
  healthStatus: '',
  vaccinationStatus: 'up-to-date',
  isNeutered: false,
  temperament: [],
  goodWithCats: 'unknown',
  goodWithDogs: 'unknown',
  goodWithChildren: 'unknown',
  reasonForRehoming: '',
  adoptionConditions: [],
  contactPreferences: ['pawstay-inquiry'],
  story: '',
  avatar: { species: 'cat', coat: 'smoke', pattern: 'tabby', mood: 'curious' },
};

const TEMPERAMENT_VALUES = Object.keys(TEMPERAMENTS) as Temperament[];
const CONTACTS = ['pawstay-inquiry', 'whatsapp', 'phone', 'email'] as const;

/** Create (/adopt/new) or edit (/adopt/:id/edit) an adoption listing. */
export function ListingFormPage() {
  const { listingId } = useParams();
  const { user, listings } = useApp();
  const { openAuth } = useAuthUI();
  const { t } = useI18n();
  const existing = listingId ? listings.find((l) => l.id === listingId) : undefined;

  if (listingId && !existing) return <NotFoundPage />;

  if (!user) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
        <PetIllustration avatar={{ species: 'cat', coat: 'calico', pattern: 'patched', mood: 'curious' }} animated className="w-40" />
        <h1 className="heading-playful text-4xl">
          {t('listing.form.rehomingTitle')}
          <span className="dot">{t('common.questionMark')}</span>
        </h1>
        <p className="text-ink-700">{t('listing.form.signInBody')}</p>
        <button type="button" className="btn btn-ink" onClick={() => openAuth('signin', t('listing.form.signInReason'))}>
          {t('common.signInToContinue')}
        </button>
      </div>
    );
  }

  if (existing && existing.listerId !== user.id) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="heading-playful text-4xl">
          {t('listing.form.notYoursTitle')}
          <span className="dot">{t('common.dot')}</span>
        </h1>
        <p className="mt-3 text-ink-700">{t('listing.form.notYoursBody')}</p>
        <Link to={paths.adoptionListing(existing.id)} className="btn btn-ink mt-6">
          {t('listing.form.backToListing')}
        </Link>
      </div>
    );
  }

  if (existing?.status === 'adopted') {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="heading-playful text-4xl">
          {t('listing.form.adoptedTitle')}
          <span className="dot">{t('common.dot')}</span>
        </h1>
        <p className="mt-3 text-ink-700">{t('listing.form.adoptedBody')}</p>
        <Link to={paths.adoptionListing(existing.id)} className="btn btn-ink mt-6">
          {t('listing.form.backToListing')}
        </Link>
      </div>
    );
  }

  return <ListingForm key={existing?.id ?? 'new'} existing={existing} />;
}

function ListingForm({ existing }: { existing?: AdoptionListing }) {
  const { createListing, updateListing } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState<ListingInput>(() => {
    if (!existing) return BLANK;
    // Strip system fields to get the editable part.
    const { id: _id, listerId: _l, listerName: _n, listerType: _t, status: _s, createdAt: _c, updatedAt: _u, ...rest } = existing;
    return rest;
  });
  const [years, setYears] = useState(Math.floor(form.ageMonths / 12));
  const [months, setMonths] = useState(form.ageMonths % 12);
  const [conditionsText, setConditionsText] = useState(form.adoptionConditions.join('\n'));
  const [errors, setErrors] = useState<ListingErrors & { form?: Message }>({});
  const err = (k: keyof ListingErrors) => (errors[k] ? tm(errors[k]) : undefined);
  const topRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof ListingInput>(k: K, v: ListingInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input: ListingInput = {
      ...form,
      ageMonths: years * 12 + months,
      adoptionConditions: conditionsText.split('\n'),
      avatar: { ...form.avatar, species: form.species },
    };
    const errs = validateListing(input);
    setErrors(errs);
    if (Object.keys(errs).length) {
      window.requestAnimationFrame(() => topRef.current?.focus());
      return;
    }
    if (existing) {
      const res = updateListing(existing.id, input);
      if (!res.ok) return setErrors({ form: res.error });
      toast(t('listing.form.toastUpdated', { pet: input.petName }));
      navigate(paths.adoptionListing(existing.id));
    } else {
      const res = createListing(input);
      if (!res.ok) return setErrors({ form: res.error });
      toast(t('listing.form.toastLive', { pet: input.petName }));
      navigate(paths.adoptionListing(res.listing.id));
    }
  };

  const tri = (label: string, key: 'goodWithCats' | 'goodWithDogs' | 'goodWithChildren') => (
    <Segmented
      label={label}
      value={String(form[key]) as 'true' | 'false' | 'unknown'}
      options={[
        { value: 'true', label: t('common.yes') },
        { value: 'false', label: t('common.no') },
        { value: 'unknown', label: t('common.notSure') },
      ]}
      onChange={(v) => set(key, v === 'unknown' ? 'unknown' : v === 'true')}
    />
  );

  const errorList = Object.values(errors)
    .filter((m): m is Message => !!m)
    .map(tm);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link to={existing ? paths.adoptionListing(existing.id) : paths.adoption} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden className="rtl:-scale-x-100" /> {t('common.back')}
      </Link>
      <h1 className="heading-playful mt-3 text-4xl md:text-5xl">
        {existing ? t('listing.form.editTitle', { pet: existing.petName }) : t('listing.form.newTitle')}
        <span className="dot">{t('common.dot')}</span>
      </h1>
      <p className="mt-2 text-ink-700">{t('listing.form.intro')}</p>

      <div ref={topRef} tabIndex={-1} className="outline-none">
        {errorList.length > 0 && (
          <div role="alert" className="mt-6 rounded-3xl border-2 border-danger-700 bg-blush-50 p-5">
            <h2 className="text-xl text-danger-700">{t('listing.form.missing')}</h2>
            <ul className="mt-2 list-disc ps-5">
              {errorList.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <form noValidate onSubmit={submit} className="mt-8 space-y-10">
        <section aria-labelledby="basics" className="space-y-4">
          <h2 id="basics" className="text-2xl">
            {t('listing.form.basics')}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={t('listing.form.petName')} value={form.petName} onChange={(e) => set('petName', e.target.value)} error={err('petName')} />
            <TextField label={t('listing.form.breed')} optional value={form.breed} onChange={(e) => set('breed', e.target.value)} placeholder={t('listing.form.breedPlaceholder')} />
            <Segmented
              label={t('listing.form.species')}
              value={form.species}
              options={[
                { value: 'cat', label: t('common.species.cat') },
                { value: 'dog', label: t('common.species.dog') },
              ]}
              onChange={(v) => set('species', v)}
            />
            <Segmented
              label={t('listing.form.gender')}
              value={form.gender}
              options={[
                { value: 'female', label: t('common.gender.female') },
                { value: 'male', label: t('common.gender.male') },
              ]}
              onChange={(v) => set('gender', v)}
            />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label={t('listing.form.ageYears')} value={years} onChange={(e) => setYears(Number(e.target.value))} error={err('ageMonths')}>
                {Array.from({ length: 26 }, (_, i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </SelectField>
              <SelectField label={t('listing.form.ageMonths')} value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </SelectField>
            </div>
            <SelectField label={t('listing.form.district')} value={form.district} onChange={(e) => set('district', e.target.value)} error={err('district')}>
              <option value="">{t('listing.form.chooseDistrict')}</option>
              {JEDDAH_DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </SelectField>
          </div>
          <AvatarPicker value={form.avatar} species={form.species} onChange={(a) => set('avatar', a)} />
        </section>

        <section aria-labelledby="health" className="space-y-4">
          <h2 id="health" className="text-2xl">
            {t('listing.form.health')}
          </h2>
          <TextField label={t('listing.form.healthStatus')} value={form.healthStatus} onChange={(e) => set('healthStatus', e.target.value)} error={err('healthStatus')} placeholder={t('listing.form.healthPlaceholder')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label={t('listing.form.vaccinations')} value={form.vaccinationStatus} onChange={(e) => set('vaccinationStatus', e.target.value as ListingInput['vaccinationStatus'])}>
              <option value="up-to-date">{t('common.vaccination.up-to-date')}</option>
              <option value="partial">{t('common.vaccination.partial')}</option>
              <option value="none">{t('common.vaccination.none')}</option>
              <option value="unknown">{t('common.vaccination.unknown')}</option>
            </SelectField>
            <Segmented
              label={t('listing.form.neutered')}
              value={form.isNeutered ? 'yes' : 'no'}
              options={[
                { value: 'yes', label: t('common.yes') },
                { value: 'no', label: t('listing.notYet') },
              ]}
              onChange={(v) => set('isNeutered', v === 'yes')}
            />
          </div>
        </section>

        <section aria-labelledby="personality" className="space-y-4">
          <h2 id="personality" className="text-2xl">
            {t('listing.form.personality')}
          </h2>
          <fieldset>
            <legend className="mb-2 text-sm font-bold">{t('listing.form.temperament')}</legend>
            <div className="flex flex-wrap gap-2">
              {TEMPERAMENT_VALUES.map((tag) => (
                <ChipCheckbox key={tag} checked={form.temperament.includes(tag)} onChange={(c) => set('temperament', c ? [...form.temperament, tag] : form.temperament.filter((x) => x !== tag))}>
                  {t(`common.temperament.${TEMPERAMENTS[tag]}`)}
                </ChipCheckbox>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            {tri(t('listing.form.goodCats'), 'goodWithCats')}
            {tri(t('listing.form.goodDogs'), 'goodWithDogs')}
            {tri(t('listing.form.goodChildren'), 'goodWithChildren')}
          </div>
          <TextArea label={t('listing.form.story')} optional value={form.story} onChange={(e) => set('story', e.target.value)} error={err('story')} maxLength={800} placeholder={t('listing.form.storyPlaceholder')} />
        </section>

        <section aria-labelledby="rehoming" className="space-y-4">
          <h2 id="rehoming" className="text-2xl">
            {t('listing.form.rehoming')}
          </h2>
          <TextArea label={t('listing.form.reason')} value={form.reasonForRehoming} onChange={(e) => set('reasonForRehoming', e.target.value)} error={err('reasonForRehoming')} maxLength={400} />
          <TextArea label={t('listing.form.conditions')} optional value={conditionsText} onChange={(e) => setConditionsText(e.target.value)} hint={t('listing.form.conditionsHint')} />
          <fieldset aria-describedby={errors.contactPreferences ? 'contact-error' : undefined}>
            <legend className="mb-2 text-sm font-bold">{t('listing.form.contact')}</legend>
            <div className="flex flex-wrap gap-2">
              {CONTACTS.map((value) => (
                <ChipCheckbox
                  key={value}
                  checked={form.contactPreferences.includes(value)}
                  onChange={(c) => set('contactPreferences', c ? [...form.contactPreferences, value] : form.contactPreferences.filter((x) => x !== value))}
                >
                  {t(`common.contact.${value}`)}
                </ChipCheckbox>
              ))}
            </div>
            {errors.contactPreferences && (
              <p id="contact-error" className="mt-1 text-sm font-semibold text-danger-700">
                {err('contactPreferences')}
              </p>
            )}
          </fieldset>
        </section>

        {errors.form && (
          <p role="alert" className="font-semibold text-danger-700">
            {tm(errors.form)}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t-2 border-blush-100 pt-6">
          <Link to={existing ? paths.adoptionListing(existing.id) : paths.adoption} className="btn btn-ghost">
            {t('common.cancel')}
          </Link>
          <button type="submit" className="btn btn-primary">
            {existing ? t('common.saveChanges') : t('listing.form.publish')}
          </button>
        </div>
      </form>
    </div>
  );
}
