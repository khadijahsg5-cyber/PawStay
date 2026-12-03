import { useState, type FormEvent } from 'react';
import type { AdoptionListing } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { CheckboxCard, SelectField, TextArea } from '@/components/ui/fields';
import { validateInquiry, type InquiryInput } from './logic';
import { useI18n, type Message } from '@/i18n';

/** Adoption inquiry form shown in a dialog on the listing page (BF-02.4). */
export function InquiryForm({ listing, onDone }: { listing: AdoptionListing; onDone: (sent: boolean) => void }) {
  const { sendInquiry } = useApp();
  const toast = useToast();
  const { t, tm } = useI18n();
  const [input, setInput] = useState<InquiryInput>({ message: '', homeType: '', hasOtherPets: false, preferredContact: listing.contactPreferences[0] ?? '' });
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryInput | 'form', Message>>>({});
  const err = (k: keyof InquiryInput) => (errors[k] ? tm(errors[k]) : undefined);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateInquiry(input);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = sendInquiry(listing.id, input);
    if (!res.ok) return setErrors({ form: res.error });
    toast(t('adopt.inquiry.toastSent', { pet: listing.petName }));
    onDone(true);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <TextArea
        label={t('adopt.inquiry.introduce', { name: listing.listerName.split(' (')[0]! })}
        value={input.message}
        onChange={(e) => setInput({ ...input, message: e.target.value })}
        error={err('message')}
        maxLength={1000}
        placeholder={t('adopt.inquiry.placeholder', { pet: listing.petName })}
        hint={t('adopt.inquiry.hint', { count: input.message.trim().length })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label={t('adopt.inquiry.home')} value={input.homeType} onChange={(e) => setInput({ ...input, homeType: e.target.value as InquiryInput['homeType'] })} error={err('homeType')}>
          <option value="">{t('common.choose')}</option>
          <option value="apartment">{t('common.homeType.apartment')}</option>
          <option value="villa">{t('common.homeType.villa')}</option>
          <option value="other">{t('common.homeType.other')}</option>
        </SelectField>
        <SelectField
          label={t('adopt.inquiry.contact')}
          value={input.preferredContact}
          onChange={(e) => setInput({ ...input, preferredContact: e.target.value as InquiryInput['preferredContact'] })}
          error={err('preferredContact')}
        >
          {listing.contactPreferences.map((c) => (
            <option key={c} value={c}>
              {t(`common.contact.${c}`)}
            </option>
          ))}
        </SelectField>
      </div>
      <CheckboxCard checked={input.hasOtherPets} onChange={(v) => setInput({ ...input, hasOtherPets: v })} title={t('adopt.inquiry.otherPets')} />
      {listing.adoptionConditions.length > 0 && (
        <div className="rounded-2xl bg-butter-200/70 p-4 text-sm">
          <p className="font-bold">{t('adopt.inquiry.conditions')}</p>
          <ul className="mt-1 list-disc ps-5">
            {listing.adoptionConditions.map((c) => (
              <li key={c} dir="auto">{c}</li>
            ))}
          </ul>
        </div>
      )}
      {errors.form && (
        <p role="alert" className="text-sm font-semibold text-danger-700">
          {tm(errors.form)}
        </p>
      )}
      <p className="text-xs text-ink-700">{t('adopt.inquiry.prototype')}</p>
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={() => onDone(false)}>
          {t('common.cancel')}
        </button>
        <button type="submit" className="btn btn-ink">
          {t('adopt.inquiry.send')}
        </button>
      </div>
    </form>
  );
}
