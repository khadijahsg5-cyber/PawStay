import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useMotionValueEvent, useTransform } from 'motion/react';
import { SideCat, YarnBall } from '@/components/illustrations/scenes';

/**
 * Signature homepage animation.
 *
 * How it works (in plain words):
 * 1. We measure the homepage container and draw one long, wavy SVG path
 *    from top to bottom: the "thread" of yarn.
 * 2. While the user scrolls, we find the point on the path that sits ~55%
 *    down the viewport. Only the path up to that point is drawn
 *    (stroke-dasharray), so the thread unrolls as you scroll.
 * 3. The yarn ball sits at the tip and rotates by distance travelled; the
 *    cat runs a little behind it, faces the direction of travel and moves
 *    its legs only while scrolling.
 * The layer is aria-hidden and pointer-events: none, so it never blocks
 * reading, clicking or keyboard navigation. With prefers-reduced-motion the
 * whole thread is shown and the cat sits still.
 */

const SAMPLE_STEP = 6; // px of path length between samples

interface Geometry {
  width: number;
  height: number;
  d: string;
}

function buildPath(width: number, height: number, isWide: boolean): string {
  const left = isWide ? width * 0.05 : width * 0.08;
  const right = isWide ? width * 0.95 : width * 0.92;
  const step = isWide ? 620 : 520;
  const points: Array<[number, number]> = [[isWide ? width * 0.78 : width * 0.8, 120]];
  let y = 120;
  let i = 0;
  while (y < height - 160) {
    y = Math.min(height - 140, y + step);
    points.push([i % 2 === 0 ? left : right, y]);
    i++;
  }
  let d = `M ${points[0]![0]} ${points[0]![1]}`;
  for (let k = 1; k < points.length; k++) {
    const [x0, y0] = points[k - 1]!;
    const [x1, y1] = points[k]!;
    const dy = (y1 - y0) / 2;
    d += ` C ${x0} ${y0 + dy}, ${x1} ${y1 - dy}, ${x1} ${y1}`;
  }
  return d;
}

/** Place inside a `position: relative` container; the layer fills and measures it. */
export function YarnTrail() {
  // The layer measures itself (inset-0 = same box as its parent). A parent ref
  // would still be null here: React runs a child's layout effects before the
  // parent's ref is attached.
  const layerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [geo, setGeo] = useState<Geometry | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const catRef = useRef<HTMLDivElement>(null);
  const samples = useRef<Array<{ x: number; y: number; len: number }>>([]);
  const lastLen = useRef(0);
  const walkTimer = useRef<number | undefined>(undefined);

  const drawn = useMotionValue(0);
  // dasharray "<drawn> <huge gap>" shows only the first <drawn> px of the thread
  const dash = useTransform(drawn, (v) => `${v} 100000`);
  const ballX = useMotionValue(-100);
  const ballY = useMotionValue(-100);
  const ballRotate = useMotionValue(0);
  const catX = useMotionValue(-200);
  const catY = useMotionValue(-200);
  const catFlip = useMotionValue(1);

  const { scrollY } = useScroll();

  // 1. Measure the container and rebuild the path when it resizes.
  useLayoutEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      const width = Math.round(el.offsetWidth);
      const height = Math.round(el.offsetHeight);
      // Only update when the size really changed, so a re-render can never
      // trigger an endless measure -> render -> measure loop.
      setGeo((prev) =>
        prev && prev.width === width && prev.height === height ? prev : { width, height, d: buildPath(width, height, width >= 768) },
      );
    };
    measure();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  // 2. Sample the path once per geometry so scroll updates are cheap.
  useEffect(() => {
    const path = pathRef.current;
    if (!path || !geo) return;
    const total = path.getTotalLength();
    const pts: Array<{ x: number; y: number; len: number }> = [];
    for (let len = 0; len <= total; len += SAMPLE_STEP) {
      const p = path.getPointAtLength(len);
      pts.push({ x: p.x, y: p.y, len });
    }
    samples.current = pts;
    update(window.scrollY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, reduceMotion]);

  /** Sample index whose y is closest to targetY (path is monotonic in y). */
  function indexForY(targetY: number): number {
    const pts = samples.current;
    let lo = 0;
    let hi = pts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid]!.y < targetY) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function update(scrollTop: number) {
    const el = layerRef.current;
    const pts = samples.current;
    if (!el || pts.length === 0) return;

    const containerTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY = reduceMotion ? pts[pts.length - 1]!.y : scrollTop - containerTop + window.innerHeight * 0.55;
    const i = indexForY(targetY);
    const tip = pts[i]!;

    drawn.set(tip.len);
    ballX.set(tip.x);
    ballY.set(tip.y);
    ballRotate.set((tip.len / 22) * (180 / Math.PI)); // roll without slipping (radius 22)

    // Cat trails ~110px of thread behind the ball.
    const catIndex = Math.max(0, i - Math.round(110 / SAMPLE_STEP));
    const c = pts[catIndex]!;
    const ahead = pts[Math.min(pts.length - 1, catIndex + 3)]!;
    const movingForward = tip.len >= lastLen.current;
    const dir = ahead.x >= c.x ? 1 : -1;
    catX.set(c.x);
    catY.set(c.y);
    catFlip.set(movingForward ? dir : -dir);

    if (!reduceMotion && Math.abs(tip.len - lastLen.current) > 1) {
      const cat = catRef.current?.querySelector('.side-cat');
      cat?.classList.add('is-walking');
      window.clearTimeout(walkTimer.current);
      walkTimer.current = window.setTimeout(() => cat?.classList.remove('is-walking'), 160);
    }
    lastLen.current = tip.len;
  }

  useMotionValueEvent(scrollY, 'change', (v) => update(v));

  useEffect(() => () => window.clearTimeout(walkTimer.current), []);

  const catWidth = geo && geo.width >= 768 ? 120 : 78;

  return (
    <div ref={layerRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {geo && (
        <>
      <svg width={geo.width} height={geo.height} className="absolute inset-0 opacity-60 md:opacity-100">
        {/* faint guide so the thread's future path is hinted */}
        <path d={geo.d} fill="none" stroke="var(--color-mint-200)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        <motion.path
          ref={pathRef}
          d={geo.d}
          fill="none"
          stroke="var(--color-mint-400)"
          strokeWidth="3.5"
          strokeLinecap="round"
          style={{ strokeDasharray: dash }}
        />
      </svg>
      {/* The whole layer sits behind the page content (z-10), so the thread, ball
          and cat weave behind panels and peek out in open spaces. They never cover
          text, links or form fields. */}
      <motion.div className="absolute top-0 left-0" style={{ x: ballX, y: ballY }}>
        <motion.div style={{ rotate: ballRotate, x: '-50%', y: '-50%' }}>
          <YarnBall size={geo.width >= 768 ? 46 : 34} />
        </motion.div>
      </motion.div>
      <motion.div ref={catRef} className="absolute top-0 left-0" style={{ x: catX, y: catY }}>
        <motion.div style={{ scaleX: catFlip, x: '-50%', y: '-92%', width: catWidth }}>
          <SideCat coat="ginger" className="block w-full" />
        </motion.div>
      </motion.div>
        </>
      )}
    </div>
  );
}
