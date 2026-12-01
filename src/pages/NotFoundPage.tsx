import { Link } from 'react-router';
import { PetIllustration } from '@/components/illustrations/PetIllustration';
import { paths } from '@/app/paths';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <PetIllustration
        avatar={{ species: 'cat', coat: 'midnight', pattern: 'solid', mood: 'curious' }}
        label="A curious black cat looking for the missing page"
        animated
        className="w-40"
      />
      <h1 className="heading-playful text-4xl">
        this page wandered off<span className="dot">.</span>
      </h1>
      <p className="text-ink-700">Cats do that. Let's get you somewhere familiar.</p>
      <Link to={paths.home} className="btn btn-primary">
        back home
      </Link>
    </main>
  );
}
