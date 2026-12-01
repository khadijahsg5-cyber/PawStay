import { useState, type FormEvent } from 'react';
import type { AdoptionListing } from '@/types/models';
import { useApp } from '@/context/AppStore';
import { useToast } from '@/context/ToastContext';
import { CheckboxCard, SelectField, TextArea } from '@/components/ui/fields';
import { validateInquiry, type InquiryInput } from './logic';

const CONTACT_LABEL = { 'pawstay-inquiry': 'PawStay message', whatsapp: 'WhatsApp', phone: 'Phone call', email: 'Email' } as const;

/** Adoption inquiry form shown in a dialog on the listing page (BF-02.4). */
export function InquiryForm({ listing, onDone }: { listing: AdoptionListing; onDone: (sent: boolean) => void }) {
  const { sendInquiry } = useApp();
  const toast = useToast();
  const [input, setInput] = useState<InquiryInput>({ message: '', homeType: '', hasOtherPets: false, preferredContact: listing.contactPreferences[0] ?? '' });
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryInput | 'form', string>>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateInquiry(input);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = sendInquiry(listing.id, input);
    if (!res.ok) return setErrors({ form: res.error });
    toast(`Inquiry about ${listing.petName} sent`);
    onDone(true);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <TextArea
        label={`Introduce yourself to ${listing.listerName.split(' (')[0]}`}
        value={input.message}
        onChange={(e) => setInput({ ...input, message: e.target.value })}
        error={errors.message}
        maxLength={1000}
        placeholder={`Hi! I'd love to learn more about ${listing.petName}. I live in...`}
        hint={`${input.message.trim().length}/1000 · at least 20 characters`}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Your home" value={input.homeType} onChange={(e) => setInput({ ...input, homeType: e.target.value as InquiryInput['homeType'] })} error={errors.homeType}>
          <option value="">Choose...</option>
          <option value="apartment">Apartment</option>
          <option value="villa">Villa / house</option>
          <option value="other">Other</option>
        </SelectField>
        <SelectField
          label="Preferred contact"
          value={input.preferredContact}
          onChange={(e) => setInput({ ...input, preferredContact: e.target.value as InquiryInput['preferredContact'] })}
          error={errors.preferredContact}
        >
          {listing.contactPreferences.map((c) => (
            <option key={c} value={c}>
              {CONTACT_LABEL[c]}
            </option>
          ))}
        </SelectField>
      </div>
      <CheckboxCard checked={input.hasOtherPets} onChange={(v) => setInput({ ...input, hasOtherPets: v })} title="I have other pets at home" />
      {listing.adoptionConditions.length > 0 && (
        <div className="rounded-2xl bg-butter-200/70 p-4 text-sm">
          <p className="font-bold">The lister asks adopters to agree to:</p>
          <ul className="mt-1 list-disc pl-5">
            {listing.adoptionConditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      {errors.form && (
        <p role="alert" className="text-sm font-semibold text-danger-700">
          {errors.form}
        </p>
      )}
      <p className="text-xs text-ink-700">Prototype: the inquiry is saved in your browser and is not actually delivered.</p>
      <div className="flex justify-end gap-3">
        <button type="button" className="btn btn-ghost" onClick={() => onDone(false)}>
          Cancel
        </button>
        <button type="submit" className="btn btn-ink">
          Send inquiry
        </button>
      </div>
    </form>
  );
}
