import type { SVGProps } from 'react';
import { COATS, FEATURES, getCoat } from './palette';
import { PetIllustration } from './PetIllustration';
import type { PetAvatar } from '@/types/models';
import { useI18n } from '@/i18n';

/**
 * Scene illustrations. All share the PetIllustration palette and flat style.
 * Decorative scenes are aria-hidden; meaningful ones take a `label`.
 */

type SvgBase = Omit<SVGProps<SVGSVGElement>, 'children'>;

function a11y(label?: string) {
  return label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
}

// ---------------------------------------------------------------------------
// Yarn ball (centered on 0,0 so it can rotate in place)
// ---------------------------------------------------------------------------

export function YarnBall({ size = 48, ...props }: SvgBase & { size?: number }) {
  return (
    <svg viewBox="-26 -26 52 52" width={size} height={size} aria-hidden {...props}>
      <circle r="22" fill="var(--color-mint-400)" />
      <g fill="none" stroke="#5aa597" strokeWidth="2.2" strokeLinecap="round">
        <path d="M-18 -10 Q0 -2 16 -16" />
        <path d="M-21 2 Q2 8 21 -4" />
        <path d="M-16 14 Q2 18 17 9" />
        <path d="M-6 -21 Q-12 0 -4 21" />
        <path d="M8 -20 Q2 0 10 19" />
      </g>
      <circle r="22" fill="none" stroke="#5aa597" strokeWidth="1.5" opacity="0.5" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Side-view cat used by the homepage yarn chase
// ---------------------------------------------------------------------------

export function SideCat({ coat = 'ginger', ...props }: SvgBase & { coat?: keyof typeof COATS }) {
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 160 100" aria-hidden {...props} className={`side-cat ${props.className ?? ''}`}>
      <g className="side-cat-tail" style={{ transformOrigin: '34px 60px' }}>
        <path d="M34 60 C14 58 8 36 20 26" fill="none" stroke={c.base} strokeWidth="9" strokeLinecap="round" />
        <path d="M20 26 C22 22 26 22 27 25" fill="none" stroke={c.shade} strokeWidth="9" strokeLinecap="round" />
      </g>
      {/* far legs (slightly darker) */}
      <g stroke={c.shade} strokeWidth="9" strokeLinecap="round">
        <path className="leg leg-b" style={{ transformOrigin: '50px 66px' }} d="M50 66 V90" />
        <path className="leg leg-a" style={{ transformOrigin: '98px 66px' }} d="M98 66 V90" />
      </g>
      <ellipse cx="72" cy="62" rx="40" ry="21" fill={c.base} />
      <ellipse cx="78" cy="72" rx="26" ry="9" fill={c.light} />
      <g stroke={c.shade} strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M58 43 q2 8 -2 14" />
        <path d="M70 41 q2 9 -2 15" />
        <path d="M82 42 q2 8 -2 13" />
      </g>
      {/* near legs */}
      <g stroke={c.base} strokeWidth="9.5" strokeLinecap="round">
        <path className="leg leg-a" style={{ transformOrigin: '42px 66px' }} d="M42 66 V91" />
        <path className="leg leg-b" style={{ transformOrigin: '106px 66px' }} d="M106 66 V91" />
      </g>
      {/* head */}
      <path d="M96 30 L98 9 L112 23 Z" fill={c.base} />
      <path d="M114 22 L126 5 L131 27 Z" fill={c.base} />
      <path d="M100 26 L101 15 L108 23 Z M117 22 L124 12 L127 25 Z" fill={FEATURES.innerEar} />
      <circle cx="114" cy="42" r="22" fill={c.base} />
      <ellipse cx="127" cy="50" rx="10" ry="7.5" fill={c.light} />
      <path d="M132 45.5 h5 l-2.5 3 Z" fill={FEATURES.nose} />
      <path d="M134.5 48.5 q-1 4 -5 3.5" fill="none" stroke={FEATURES.ink} strokeWidth="1.6" strokeLinecap="round" />
      <g className="side-cat-eye" style={{ transformOrigin: '121px 39px' }}>
        <circle cx="121" cy="39" r="3.6" fill={FEATURES.ink} />
        <circle cx="122.3" cy="37.8" r="1.2" fill="#fff" />
      </g>
      <ellipse cx="113" cy="50" rx="4" ry="2.6" fill={FEATURES.cheek} opacity="0.7" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Sleeping, curled-up cat (footer, closing states)
// ---------------------------------------------------------------------------

export function SleepingCat({ coat = 'cream', label, ...props }: SvgBase & { coat?: keyof typeof COATS; label?: string }) {
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 200 110" {...a11y(label)} {...props}>
      <ellipse cx="100" cy="100" rx="86" ry="8" fill="var(--color-blush-200)" />
      <g className="breathe" style={{ transformOrigin: '100px 96px' }}>
        <path d="M30 96 C24 54 70 34 112 38 C156 42 178 66 172 96 Z" fill={c.base} />
        <path d="M150 96 C176 96 186 80 170 72 C160 68 150 78 120 84" fill="none" stroke={c.shade} strokeWidth="12" strokeLinecap="round" />
        <path d="M66 46 q6 10 2 22 M86 40 q6 12 2 24" fill="none" stroke={c.shade} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        {/* head tucked in */}
        <path d="M34 66 L36 44 L52 58 Z M56 56 L66 40 L72 62 Z" fill={c.base} />
        <path d="M38 62 L39 50 L47 58 Z M60 58 L66 47 L68 61 Z" fill={FEATURES.innerEar} />
        <ellipse cx="54" cy="78" rx="26" ry="20" fill={c.base} />
        <ellipse cx="58" cy="86" rx="11" ry="7" fill={c.light} />
        <path d="M40 76 q5 4 10 0 M60 76 q5 4 10 0" fill="none" stroke={FEATURES.ink} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M55.5 82 h5 l-2.5 2.6 Z" fill={FEATURES.nose} />
        <ellipse cx="38" cy="84" rx="4" ry="2.5" fill={FEATURES.cheek} opacity="0.7" />
      </g>
      <g className="zzz" fill="var(--color-ink-500)" fontFamily="var(--font-display)" fontWeight="600">
        <text x="84" y="30" fontSize="16">z</text>
        <text x="96" y="18" fontSize="12">z</text>
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Cat peeking out of a cardboard box (empty states)
// ---------------------------------------------------------------------------

export function CatInBox({ coat = 'tuxedo', mood = 'curious', label, ...props }: SvgBase & { coat?: string; mood?: PetAvatar['mood']; label?: string }) {
  const tone = getCoat(coat);
  return (
    <svg viewBox="0 0 160 140" {...a11y(label)} {...props}>
      <ellipse cx="80" cy="132" rx="62" ry="6" fill="var(--color-blush-200)" />
      <svg x="28" y="0" width="104" height="104" viewBox="0 0 120 120">
        <PetIllustration avatar={{ species: 'cat', coat, pattern: 'solid', mood }} animated />
      </svg>
      <path d="M22 70 H138 V128 H22 Z" fill="#d9a66b" />
      <path d="M22 70 L6 56 H118 L138 70 Z" fill="#e8bd86" />
      <path d="M138 70 L154 58 L150 92 L138 98 Z" fill="#c48f55" />
      <path d="M60 92 h40" stroke="#c48f55" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 76 q4 -10 12 -6" fill="none" stroke={tone.base} strokeWidth="8" strokeLinecap="round" />
      <path d="M120 76 q-4 -10 -12 -6" fill="none" stroke={tone.base} strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}


// ---------------------------------------------------------------------------
// Facility scenes: one composition, varied by sceneKey
// ---------------------------------------------------------------------------

const SCENE_STYLE: Record<string, { wall: string; floor: string; accent: string; cat: PetAvatar }> = {
  condo: { wall: '#f7e3df', floor: '#efcfca', accent: '#8fcfc2', cat: { species: 'cat', coat: 'ginger', pattern: 'tabby', mood: 'sleepy' } },
  lounge: { wall: '#fbe9b7', floor: '#f6c995', accent: '#f0677a', cat: { species: 'cat', coat: 'calico', pattern: 'patched', mood: 'content' } },
  suite: { wall: '#cdeae3', floor: '#a9d8cd', accent: '#f9a3ad', cat: { species: 'cat', coat: 'snow', pattern: 'pointed', mood: 'content' } },
  yard: { wall: '#e3dcf2', floor: '#cdeae3', accent: '#e89a4f', cat: { species: 'dog', coat: 'cocoa', pattern: 'patched', mood: 'playful' } },
  garden: { wall: '#cdeae3', floor: '#f1d9bd', accent: '#2f6f66', cat: { species: 'cat', coat: 'cream', pattern: 'solid', mood: 'sleepy' } },
  playroom: { wall: '#f9a3ad', floor: '#f7e3df', accent: '#fbe9b7', cat: { species: 'cat', coat: 'midnight', pattern: 'solid', mood: 'playful' } },
  home: { wall: '#f1d9bd', floor: '#e4b3ac', accent: '#8fcfc2', cat: { species: 'cat', coat: 'smoke', pattern: 'tabby', mood: 'curious' } },
};

export function FacilityScene({ sceneKey, label, className }: { sceneKey: string; label?: string; className?: string }) {
  const s = SCENE_STYLE[sceneKey] ?? SCENE_STYLE.condo!;
  return (
    <svg viewBox="0 0 320 200" className={className} preserveAspectRatio="xMidYMid slice" {...a11y(label)}>
      <rect width="320" height="200" fill={s.wall} />
      <rect y="150" width="320" height="50" fill={s.floor} />
      {/* window */}
      <rect x="196" y="26" width="92" height="70" rx="38" fill="var(--color-cream)" />
      <path d="M242 26 V96 M196 64 H288" stroke={s.wall} strokeWidth="5" />
      <circle cx="268" cy="48" r="9" fill="var(--color-butter-200)" />
      {sceneKey === 'yard' || sceneKey === 'garden' ? (
        <g>
          <path d="M20 150 C22 110 30 90 44 78 C40 100 46 124 48 150 Z" fill="#2f6f66" />
          <path d="M44 150 C50 118 64 100 80 94 C70 112 68 132 70 150 Z" fill="#5aa597" />
        </g>
      ) : (
        <g>
          {/* cat tree */}
          <rect x="40" y="70" width="10" height="80" fill="#c9772f" />
          <rect x="22" y="64" width="50" height="10" rx="5" fill={s.accent} />
          <rect x="30" y="108" width="46" height="10" rx="5" fill={s.accent} />
          <rect x="18" y="146" width="62" height="8" rx="4" fill="#c9772f" />
        </g>
      )}
      {/* bed */}
      <ellipse cx="150" cy="160" rx="62" ry="14" fill={s.accent} />
      <ellipse cx="150" cy="152" rx="52" ry="10" fill="var(--color-cream)" opacity="0.65" />
      <svg x="100" y="62" width="100" height="100" viewBox="0 0 120 120">
          <PetIllustration avatar={s.cat} />
      </svg>
      {/* yarn on the floor */}
      <circle cx="262" cy="166" r="12" fill="var(--color-mint-400)" />
      <path d="M252 162 q10 4 20 -2 M254 170 q8 3 16 0" stroke="#5aa597" strokeWidth="2" fill="none" />
      <path d="M250 170 C230 182 210 176 196 184" stroke="var(--color-mint-400)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Vet clinic scene
// ---------------------------------------------------------------------------

export function ClinicScene({ emergency = false, className, label }: { emergency?: boolean; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} preserveAspectRatio="xMidYMid slice" {...a11y(label)}>
      <rect width="320" height="200" fill="var(--color-mint-200)" />
      <rect y="160" width="320" height="40" fill="#a9d8cd" />
      <path d="M70 160 V70 Q70 50 90 50 H230 Q250 50 250 70 V160 Z" fill="var(--color-cream)" />
      <rect x="70" y="40" width="180" height="22" rx="11" fill={emergency ? 'var(--color-coral-500)' : 'var(--color-mint-700)'} />
      <rect x="146" y="72" width="28" height="28" rx="6" fill={emergency ? 'var(--color-coral-500)' : 'var(--color-mint-700)'} />
      <path d="M160 78 V94 M152 86 H168" stroke="var(--color-cream)" strokeWidth="5" strokeLinecap="round" />
      <rect x="136" y="116" width="48" height="44" rx="6" fill="var(--color-ink-800)" />
      <rect x="88" y="110" width="34" height="28" rx="6" fill="var(--color-blush-200)" />
      <rect x="198" y="110" width="34" height="28" rx="6" fill="var(--color-blush-200)" />
      <svg x="226" y="104" width="70" height="70" viewBox="0 0 120 120">
          <PetIllustration avatar={{ species: 'cat', coat: 'smoke', pattern: 'tabby', mood: 'curious' }} />
      </svg>
      {emergency && (
        <g>
          <circle cx="268" cy="34" r="14" fill="var(--color-coral-500)" className="pulse-soft" />
          <text x="268" y="39" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--color-ink-900)" fontFamily="var(--font-display)">
            24
          </text>
        </g>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Illustrated (fictional, not to scale) map of Jeddah districts
// ---------------------------------------------------------------------------

export interface MapPin {
  id: string;
  label: string;
  x: number;
  y: number;
  tone?: 'coral' | 'mint' | 'ink';
}

export function DemoMap({
  pins,
  activeId,
  onPinClick,
  className,
}: {
  pins: MapPin[];
  activeId?: string | null;
  onPinClick?: (id: string) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const fills = { coral: 'var(--color-coral-500)', mint: 'var(--color-mint-700)', ink: 'var(--color-ink-900)' };
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-blob)] bg-[#f3ead9] ${className ?? ''}`}>
      <svg viewBox="0 0 100 80" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {/* Red Sea on the west */}
        <path d="M0 0 H16 C10 14 18 22 12 34 C6 46 16 56 10 66 C8 72 10 76 12 80 H0 Z" fill="#bfe3dc" />
        <path d="M3 12 q3 -1 6 0 M2 40 q3 -1 6 0 M3 62 q3 -1 6 0" stroke="#8fcfc2" strokeWidth="0.6" fill="none" />
        {/* main roads */}
        <path d="M18 2 C24 20 20 44 26 78" stroke="#fffaf0" strokeWidth="2.2" fill="none" />
        <path d="M40 0 C44 30 40 50 44 80" stroke="#fffaf0" strokeWidth="1.8" fill="none" />
        <path d="M10 30 C40 26 70 30 100 26" stroke="#fffaf0" strokeWidth="1.8" fill="none" />
        <path d="M10 56 C40 52 70 58 100 52" stroke="#fffaf0" strokeWidth="1.5" fill="none" />
        <path d="M70 0 C66 30 74 50 70 80" stroke="#fffaf0" strokeWidth="1.5" fill="none" />
        {/* parks */}
        <circle cx="56" cy="42" r="5" fill="#cdeae3" />
        <circle cx="82" cy="66" r="6" fill="#cdeae3" />
      </svg>
      {pins.map((p) => {
        const active = p.id === activeId;
        const Tag = onPinClick ? 'button' : 'span';
        return (
          <Tag
            key={p.id}
            {...(onPinClick ? { type: 'button' as const, onClick: () => onPinClick(p.id), 'aria-pressed': active } : {})}
            aria-label={p.label}
            title={p.label}
            className={`absolute -translate-x-1/2 -translate-y-full transition-transform ${active ? 'z-10 scale-125' : 'hover:scale-110'}`}
            style={{ left: `${p.x}%`, top: `${(p.y / 80) * 100 + 8}%` }}
          >
            <svg viewBox="0 0 24 30" width="26" height="32" aria-hidden>
              <path d="M12 29 C12 29 2 18 2 11 a10 10 0 0 1 20 0 c0 7 -10 18 -10 18 Z" fill={active ? 'var(--color-ink-900)' : fills[p.tone ?? 'coral']} />
              <circle cx="12" cy="11" r="4" fill="var(--color-cream)" />
            </svg>
          </Tag>
        );
      })}
      <span className="absolute end-3 bottom-2 rounded bg-cream/80 px-1.5 text-[10px] font-bold text-ink-700">{t('common.map.caption')}</span>
    </div>
  );
}
