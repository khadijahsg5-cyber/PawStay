import { Link } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { paths } from '@/app/paths';

/** Temporary Phase 1 home. Replaced by the full scroll-driven homepage in Phase 2. */
export function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo size={56} />
      <PetIllustration
        avatar={{ species: 'cat', coat: 'cream', pattern: 'solid', mood: 'grumpy' }}
        label="An unimpressed cream cat"
        animated
        className="w-48"
      />
      <h1 className="heading-playful text-4xl sm:text-5xl">
        human, almost there<span className="dot">.</span>
      </h1>
      <p className="max-w-md text-ink-700">
        PawStay is being built. The design system is ready to preview.
      </p>
      <Link to={paths.styleGuide} className="btn btn-ink">
        view the style guide
      </Link>
    </main>
  );
}
