import { useState, type FormEvent } from 'react';
import { FileCheck, Upload } from 'lucide-react';
import type { Pet, SimulatedDocument } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { CheckboxCard, SelectField, Segmented, TextArea, TextField } from '@/components/ui/fields';
import { nowISO } from '@/services/id';
import { AvatarPicker } from './AvatarPicker';
import { validatePet, type PetInput } from './logic';
import { useI18n, type Message } from '@/i18n';

const EMPTY: PetInput = {
  name: '',
  species: 'cat',
  breed: '',
  ageMonths: 12,
  gender: 'female',
  isNeutered: false,
  vaccinationsUpToDate: false,
  avatar: { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'content' },
};

/** Create or edit a pet profile. Used in a dialog from Account and from the reservation flow. */
export function PetForm({ pet, onDone }: { pet?: Pet; onDone: (pet: Pet | null) => void }) {
  const { savePet } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [form, setForm] = useState<PetInput>(() => (pet ? { ...pet } : EMPTY));
  const [years, setYears] = useState(Math.floor((pet?.ageMonths ?? EMPTY.ageMonths) / 12));
  const [months, setMonths] = useState((pet?.ageMonths ?? EMPTY.ageMonths) % 12);
  const [errors, setErrors] = useState<Partial<Record<keyof PetInput, Message>>>({});
  const err = (k: keyof PetInput) => (errors[k] ? tm(errors[k]) : undefined);

  const set = <K extends keyof PetInput>(key: K, value: PetInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input: PetInput = { ...form, ageMonths: years * 12 + months, avatar: { ...form.avatar, species: form.species } };
    const errs = validatePet(input);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const saved = savePet(input, pet?.id);
    toast(pet ? t('account.pet.toastUpdated', { name: saved.name }) : t('account.pet.toastAdded', { name: saved.name }));
    onDone(saved);
  };

  const attachDocument = (file: File | undefined) => {
    if (!file) return;
    // Simulation: we keep only the file name; the file never leaves the browser.
    const doc: SimulatedDocument = { fileName: file.name, uploadedAt: nowISO() };
    set('vaccinationDocument', doc);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={t('account.pet.name')} value={form.name} onChange={(e) => set('name', e.target.value)} error={err('name')} />
        <Segmented
          label={t('account.pet.species')}
          value={form.species}
          options={[
            { value: 'cat', label: t('common.species.cat') },
            { value: 'dog', label: t('common.species.dog') },
          ]}
          onChange={(v) => set('species', v)}
        />
        <TextField label={t('account.pet.breed')} optional value={form.breed} onChange={(e) => set('breed', e.target.value)} placeholder={t('account.pet.breedPlaceholder')} />
        <Segmented
          label={t('account.pet.gender')}
          value={form.gender}
          options={[
            { value: 'female', label: t('common.gender.female') },
            { value: 'male', label: t('common.gender.male') },
          ]}
          onChange={(v) => set('gender', v)}
        />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label={t('account.pet.ageYears')} value={years} onChange={(e) => setYears(Number(e.target.value))} error={err('ageMonths')}>
            {Array.from({ length: 26 }, (_, i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </SelectField>
          <SelectField label={t('account.pet.ageMonths')} value={months} onChange={(e) => setMonths(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </SelectField>
        </div>
        <TextField
          label={t('account.pet.weight')}
          optional
          type="number"
          step="0.1"
          min="0"
          value={form.weightKg ?? ''}
          onChange={(e) => set('weightKg', e.target.value === '' ? undefined : Number(e.target.value))}
          error={err('weightKg')}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxCard checked={form.isNeutered} onChange={(v) => set('isNeutered', v)} title={t('account.pet.neutered')} />
        <CheckboxCard checked={form.vaccinationsUpToDate} onChange={(v) => set('vaccinationsUpToDate', v)} title={t('account.pet.vaccinated')} />
      </div>

      <div className="rounded-2xl border-2 border-dashed border-ink-500 p-4">
        <p className="font-bold">{t('account.pet.record')}</p>
        <p className="text-sm text-ink-700">{t('account.pet.recordHint')}</p>
        <label className="btn btn-ghost mt-3 cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral-700">
          <Upload size={16} aria-hidden /> {form.vaccinationDocument ? t('account.pet.replaceFile') : t('account.pet.attachFile')}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => attachDocument(e.target.files?.[0])} />
        </label>
        {form.vaccinationDocument && (
          <p className="mt-2 flex items-center gap-2 text-sm font-bold text-mint-700">
            <FileCheck size={16} aria-hidden /> {form.vaccinationDocument.fileName}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextArea label={t('account.pet.temperament')} optional value={form.temperament ?? ''} onChange={(e) => set('temperament', e.target.value)} placeholder={t('account.pet.temperamentPlaceholder')} />
        <TextArea label={t('account.pet.diet')} optional value={form.dietaryNotes ?? ''} onChange={(e) => set('dietaryNotes', e.target.value)} placeholder={t('account.pet.dietPlaceholder')} />
        <TextArea
          label={t('account.pet.medical')}
          optional
          className="sm:col-span-2"
          value={form.medicalNotes ?? ''}
          onChange={(e) => set('medicalNotes', e.target.value)}
          hint={t('account.pet.medicalHint')}
        />
      </div>

      <AvatarPicker value={form.avatar} species={form.species} onChange={(a) => set('avatar', a)} />

      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={() => onDone(null)}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="btn btn-ink">
          {pet ? t('common.saveChanges') : t('account.pet.add')}
        </button>
      </div>
    </form>
  );
}
