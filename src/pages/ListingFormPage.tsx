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

const TEMPERAMENTS = ['Calm', 'Playful', 'Affectionate', 'Shy at first', 'Independent', 'Curious', 'Chatty', 'Lap cat', 'Energetic', 'Gentle'];
const CONTACTS = [
  ['pawstay-inquiry', 'PawStay message'],
  ['whatsapp', 'WhatsApp'],
  ['phone', 'Phone'],
  ['email', 'Email'],
] as const;

/** Create (/adopt/new) or edit (/adopt/:id/edit) an adoption listing. */
export function ListingFormPage() {
  const { listingId } = useParams();
  const { user, listings } = useApp();
  const { openAuth } = useAuthUI();
  const existing = listingId ? listings.find((l) => l.id === listingId) : undefined;

  if (listingId && !existing) return <NotFoundPage />;

  if (!user) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-6 py-20 text-center">
        <PetIllustration avatar={{ species: 'cat', coat: 'calico', pattern: 'patched', mood: 'curious' }} animated className="w-40" />
        <h1 className="heading-playful text-4xl">
          rehoming a pet<span className="dot">?</span>
        </h1>
        <p className="text-ink-700">Sign in to create an adoption listing. It is free, and you stay in control of who you talk to.</p>
        <button type="button" className="btn btn-ink" onClick={() => openAuth('signin', 'Sign in to create an adoption listing.')}>
          Sign in to continue
        </button>
      </div>
    );
  }

  if (existing && existing.listerId !== user.id) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="heading-playful text-4xl">
          not your listing<span className="dot">.</span>
        </h1>
        <p className="mt-3 text-ink-700">Only the person who created a listing can edit it.</p>
        <Link to={paths.adoptionListing(existing.id)} className="btn btn-ink mt-6">
          Back to listing
        </Link>
      </div>
    );
  }

  if (existing?.status === 'adopted') {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h1 className="heading-playful text-4xl">
          already adopted<span className="dot">.</span>
        </h1>
        <p className="mt-3 text-ink-700">Adopted listings are kept as read-only happy endings.</p>
        <Link to={paths.adoptionListing(existing.id)} className="btn btn-ink mt-6">
          Back to listing
        </Link>
      </div>
    );
  }

  return <ListingForm key={existing?.id ?? 'new'} existing={existing} />;
}

function ListingForm({ existing }: { existing?: AdoptionListing }) {
  const { createListing, updateListing } = useApp();
  const toast = useToast();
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
  const [errors, setErrors] = useState<ListingErrors & { form?: string }>({});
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
      toast(`${input.petName}'s listing updated`);
      navigate(paths.adoptionListing(existing.id));
    } else {
      const res = createListing(input);
      if (!res.ok) return setErrors({ form: res.error });
      toast(`${input.petName}'s listing is live`);
      navigate(paths.adoptionListing(res.listing.id));
    }
  };

  const tri = (label: string, key: 'goodWithCats' | 'goodWithDogs' | 'goodWithChildren') => (
    <Segmented
      label={label}
      value={String(form[key]) as 'true' | 'false' | 'unknown'}
      options={[
        { value: 'true', label: 'Yes' },
        { value: 'false', label: 'No' },
        { value: 'unknown', label: 'Not sure' },
      ]}
      onChange={(v) => set(key, v === 'unknown' ? 'unknown' : v === 'true')}
    />
  );

  const errorList = Object.values(errors).filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link to={existing ? paths.adoptionListing(existing.id) : paths.adoption} className="inline-flex items-center gap-1 font-bold text-ink-700 hover:text-coral-700">
        <ArrowLeft size={16} aria-hidden /> Back
      </Link>
      <h1 className="heading-playful mt-3 text-4xl md:text-5xl">
        {existing ? `edit ${existing.petName}'s listing` : 'rehome a pet'}
        <span className="dot">.</span>
      </h1>
      <p className="mt-2 text-ink-700">Be honest and specific: it helps the right family find your pet. Adoption on PawStay is always free.</p>

      <div ref={topRef} tabIndex={-1} className="outline-none">
        {errorList.length > 0 && (
          <div role="alert" className="mt-6 rounded-3xl border-2 border-danger-700 bg-blush-50 p-5">
            <h2 className="text-xl text-danger-700">A few details are missing</h2>
            <ul className="mt-2 list-disc pl-5">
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
            The basics
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Pet's name" value={form.petName} onChange={(e) => set('petName', e.target.value)} error={errors.petName} />
            <TextField label="Breed" optional value={form.breed} onChange={(e) => set('breed', e.target.value)} placeholder="e.g. Domestic shorthair" />
            <Segmented
              label="Species"
              value={form.species}
              options={[
                { value: 'cat', label: 'Cat' },
                { value: 'dog', label: 'Dog' },
              ]}
              onChange={(v) => set('species', v)}
            />
            <Segmented
              label="Gender"
              value={form.gender}
              options={[
                { value: 'female', label: 'Female' },
                { value: 'male', label: 'Male' },
              ]}
              onChange={(v) => set('gender', v)}
            />
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Age: years" value={years} onChange={(e) => setYears(Number(e.target.value))} error={errors.ageMonths}>
                {Array.from({ length: 26 }, (_, i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </SelectField>
              <SelectField label="months" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </SelectField>
            </div>
            <SelectField label="District" value={form.district} onChange={(e) => set('district', e.target.value)} error={errors.district}>
              <option value="">Choose a district...</option>
              {JEDDAH_DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </SelectField>
          </div>
          <AvatarPicker value={form.avatar} species={form.species} onChange={(a) => set('avatar', a)} />
        </section>

        <section aria-labelledby="health" className="space-y-4">
          <h2 id="health" className="text-2xl">
            Health
          </h2>
          <TextField label="Health status" value={form.healthStatus} onChange={(e) => set('healthStatus', e.target.value)} error={errors.healthStatus} placeholder="Healthy, recent vet check..." />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="Vaccinations" value={form.vaccinationStatus} onChange={(e) => set('vaccinationStatus', e.target.value as ListingInput['vaccinationStatus'])}>
              <option value="up-to-date">Up to date</option>
              <option value="partial">Partially vaccinated</option>
              <option value="none">Not vaccinated</option>
              <option value="unknown">Unknown</option>
            </SelectField>
            <Segmented
              label="Neutered / spayed"
              value={form.isNeutered ? 'yes' : 'no'}
              options={[
                { value: 'yes', label: 'Yes' },
                { value: 'no', label: 'Not yet' },
              ]}
              onChange={(v) => set('isNeutered', v === 'yes')}
            />
          </div>
        </section>

        <section aria-labelledby="personality" className="space-y-4">
          <h2 id="personality" className="text-2xl">
            Personality &amp; compatibility
          </h2>
          <fieldset>
            <legend className="mb-2 text-sm font-bold">Temperament (choose any)</legend>
            <div className="flex flex-wrap gap-2">
              {TEMPERAMENTS.map((t) => (
                <ChipCheckbox key={t} checked={form.temperament.includes(t)} onChange={(c) => set('temperament', c ? [...form.temperament, t] : form.temperament.filter((x) => x !== t))}>
                  {t}
                </ChipCheckbox>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            {tri('Good with cats', 'goodWithCats')}
            {tri('Good with dogs', 'goodWithDogs')}
            {tri('Good with children', 'goodWithChildren')}
          </div>
          <TextArea label="Their story" optional value={form.story} onChange={(e) => set('story', e.target.value)} error={errors.story} maxLength={800} placeholder="Favourite spots, quirks, routines..." />
        </section>

        <section aria-labelledby="rehoming" className="space-y-4">
          <h2 id="rehoming" className="text-2xl">
            Rehoming
          </h2>
          <TextArea label="Reason for rehoming" value={form.reasonForRehoming} onChange={(e) => set('reasonForRehoming', e.target.value)} error={errors.reasonForRehoming} maxLength={400} />
          <TextArea label="Adoption conditions" optional value={conditionsText} onChange={(e) => setConditionsText(e.target.value)} hint="One per line, e.g. 'Indoor home only'." />
          <fieldset aria-describedby={errors.contactPreferences ? 'contact-error' : undefined}>
            <legend className="mb-2 text-sm font-bold">How can adopters contact you?</legend>
            <div className="flex flex-wrap gap-2">
              {CONTACTS.map(([value, label]) => (
                <ChipCheckbox
                  key={value}
                  checked={form.contactPreferences.includes(value)}
                  onChange={(c) => set('contactPreferences', c ? [...form.contactPreferences, value] : form.contactPreferences.filter((x) => x !== value))}
                >
                  {label}
                </ChipCheckbox>
              ))}
            </div>
            {errors.contactPreferences && (
              <p id="contact-error" className="mt-1 text-sm font-semibold text-danger-700">
                {errors.contactPreferences}
              </p>
            )}
          </fieldset>
        </section>

        {errors.form && (
          <p role="alert" className="font-semibold text-danger-700">
            {errors.form}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t-2 border-blush-100 pt-6">
          <Link to={existing ? paths.adoptionListing(existing.id) : paths.adoption} className="btn btn-ghost">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary">
            {existing ? 'Save changes' : 'Publish listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
