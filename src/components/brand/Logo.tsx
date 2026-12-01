import { LogoMark } from './LogoMark';

interface LogoProps {
  className?: string;
  /** Size of the mark in pixels; the wordmark scales with it. */
  size?: number;
  /** Hide the wordmark and show only the mark. */
  markOnly?: boolean;
}

/** Full PawStay logo: mark + lowercase "pawstay." wordmark with a coral full stop. */
export function Logo({ className = '', size = 40, markOnly = false }: LogoProps) {
  if (markOnly) return <LogoMark width={size * 1.125} height={size} className={className} />;

  return (
    <span className={`group inline-flex items-center gap-2 ${className}`}>
      <LogoMark title="" width={size * 1.125} height={size} animated />
      <span
        className="font-display font-semibold leading-none text-ink-900"
        style={{ fontSize: size * 0.62 }}
      >
        pawstay<span className="text-coral-500">.</span>
      </span>
      <span className="sr-only">PawStay</span>
    </span>
  );
}
