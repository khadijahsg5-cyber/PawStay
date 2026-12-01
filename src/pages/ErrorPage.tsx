import { PetIllustration } from '@/components/illustrations/PetIllustration';

/** Shown if a page crashes. Kept free of app context so it always renders. */
export function ErrorPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <PetIllustration avatar={{ species: 'cat', coat: 'tuxedo', pattern: 'solid', mood: 'grumpy' }} label="A grumpy cat who knocked something over" className="w-40" />
      <h1 className="heading-playful text-4xl">
        someone knocked something over<span className="dot">.</span>
      </h1>
      <p className="text-ink-700">Something went wrong on this page. Try going back home; your saved demo data is safe.</p>
      <a href="/" className="btn btn-primary">
        back home
      </a>
    </main>
  );
}
