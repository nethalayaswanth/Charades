"use client";

/**
 * fly-to-target
 * -------------
 * A ghost clone of a selected card recoils upward (away from the FAB), then
 * falls into it along one continuous, monotonically accelerating arc.
 *
 * TWO BUGS THIS FILE EXISTS TO AVOID
 *
 * 1. `apexY = dy * 0.42 - 16` is not an apex. It is a point 42% of the way
 *    DOWN the descent, nudged up by a constant that is negligible against a
 *    long drop. A real arc offsets PERPENDICULAR to the source→target chord.
 *
 * 2. Segmented easing stalls the element wherever two curves meet at zero
 *    velocity. cubic-bezier(x1,y1,x2,y2) has slope y1/x1 at its start and
 *    (1-y2)/(1-x2) at its end; easeInOut ends at 0 and easeIn begins at 0, so
 *    back to back they produce a dead stop. Here the recoil and the fall are
 *    composed into ONE easing function driving ONE tween — there are no
 *    segments for the animation library to seam.
 *
 * Requires framer-motion v10+ (or `motion` v11 — import from "motion/react").
 */

import * as React from "react";
import { createPortal } from "react-dom";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

/* ------------------------------------------------------------------ *
 * tuning
 * ------------------------------------------------------------------ */

const RECOIL_PX = 24;     // how far the card jumps away from the FAB
const RECOIL_MS = 90;     // wall-clock length of the recoil — never scales
const BOW_RATIO = 0.3;    // arc depth as a fraction of horizontal distance
const BOW_MAX = 72;
const APEX_AT = 0.42;     // where along the fall the arc peaks
const U_RECOIL = 0.12;    // path parameter at which the recoil ends
const MIN_FALL = 0.58;
const MAX_FALL = 0.9;
const MAX_CONCURRENT = 6;
const SAFETY_MS = 1600;

// Recoil: snaps out, settles at the top. Ending at rest is correct here —
// it is a ball at the top of a throw.
const EASE_RECOIL = [0.16, 1, 0.3, 1] as const;
// Fall: leaves from rest, arrives fast. Start slope 0, end slope 1.8.
const EASE_FALL = [0.35, 0, 0.75, 0.55] as const;

/* ------------------------------------------------------------------ *
 * easing
 * ------------------------------------------------------------------ */

/** Evaluates a CSS cubic-bezier(x1,y1,x2,y2) curve. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const ax = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const ay = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    // Bisection: 24 iterations puts us well under a sub-pixel error.
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (ax(mid) < x) lo = mid;
      else hi = mid;
    }
    return ay((lo + hi) / 2);
  };
}

/**
 * Composes recoil and fall into a single easing function mapping elapsed
 * fraction → path parameter. One tween, one curve, no junction the library
 * can mishandle.
 */
function composeEasing(recoilFraction: number) {
  const recoil = cubicBezier(...EASE_RECOIL);
  const fall = cubicBezier(...EASE_FALL);
  return (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    if (t < recoilFraction) return recoil(t / recoilFraction) * U_RECOIL;
    return U_RECOIL + fall((t - recoilFraction) / (1 - recoilFraction)) * (1 - U_RECOIL);
  };
}

/* ------------------------------------------------------------------ *
 * geometry
 * ------------------------------------------------------------------ */

type Rect = { top: number; left: number; width: number; height: number };
type Point = { x: number; y: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

function readRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function center(r: Rect): Point {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Quadratic control point such that B(t0) lands exactly on `through`.
 *   B(t) = (1-t)²P0 + 2(1-t)t·C + t²P2
 *   C = (through − (1-t0)²P0 − t0²P2) / (2(1-t0)t0)
 */
function controlThrough(p0: Point, p2: Point, through: Point, t0: number): Point {
  const a = (1 - t0) * (1 - t0);
  const b = 2 * (1 - t0) * t0;
  const c = t0 * t0;
  return {
    x: (through.x - a * p0.x - c * p2.x) / b,
    y: (through.y - a * p0.y - c * p2.y) / b,
  };
}

type Path = {
  at: (u: number) => Point;
  duration: number;
  recoilFraction: number;
  endScale: number;
  lean: number;
};

function buildPath(source: Rect, target: Rect, reduced: boolean): Path {
  const s = center(source);
  const t = center(target);

  const dx = t.x - s.x;
  const dy = t.y - s.y;

  // +1 when the FAB is below the card, -1 when above. The recoil always goes
  // away from the target, so a top-anchored FAB still reads correctly.
  const toward = dy === 0 ? 1 : Math.sign(dy);
  const lean = dx === 0 ? 1 : Math.sign(dx);

  const distance = Math.hypot(dx, dy);
  const fall = clamp(MIN_FALL + distance / 2600, MIN_FALL, MAX_FALL);

  const endScale = clamp(
    Math.min(target.width / source.width, target.height / source.height) * 1.1,
    0.16,
    0.62,
  );

  if (reduced) {
    return {
      at: (u) => ({ x: dx * u, y: dy * u }),
      duration: 0.18,
      recoilFraction: 0,
      endScale,
      lean: 0,
    };
  }

  const p0: Point = { x: dx * 0.04, y: -RECOIL_PX * toward }; // top of the recoil
  const p2: Point = { x: dx, y: dy };                          // the FAB

  // Arc depth scales with HORIZONTAL distance. A card sitting directly above
  // the FAB flies straight down — the recoil already supplies the "up first"
  // character, and a lateral swerve on a vertical drop looks like a mistake.
  // A purely vertical lift guarantees that the horizontal (X) progression 
  // remains perfectly smooth. Perpendicular offsets on steep chords severely 
  // distort the X control point, causing horizontal travel to finish instantly.
  const bow = clamp(Math.abs(dx) * BOW_RATIO, 10, BOW_MAX);

  const chord = { x: p2.x - p0.x, y: p2.y - p0.y };
  
  const onChord: Point = {
    x: p0.x + chord.x * APEX_AT,
    y: p0.y + chord.y * APEX_AT,
  };
  const apex: Point = { x: onChord.x, y: onChord.y - bow };

  const c = controlThrough(p0, p2, apex, APEX_AT);

  const at = (u: number): Point => {
    if (u <= 0) return { x: 0, y: 0 };

    // Phase ①: straight lift out of the list.
    if (u < U_RECOIL) {
      const k = u / U_RECOIL;
      return { x: p0.x * k, y: p0.y * k };
    }

    // Phase ②: one uninterrupted quadratic arc into the FAB.
    const k = (u - U_RECOIL) / (1 - U_RECOIL);
    const inv = 1 - k;
    return {
      x: inv * inv * p0.x + 2 * inv * k * c.x + k * k * p2.x,
      y: inv * inv * p0.y + 2 * inv * k * c.y + k * k * p2.y,
    };
  };

  const recoilSec = RECOIL_MS / 1000;
  const duration = recoilSec + fall;

  return { at, duration, recoilFraction: recoilSec / duration, endScale, lean };
}

/* ------------------------------------------------------------------ *
 * ghost element
 * ------------------------------------------------------------------ */

function prepareClone(sourceEl: HTMLElement, rect: Rect): HTMLElement {
  // The real node, not a re-parsed HTML string. Serializing to outerHTML and
  // handing it to dangerouslySetInnerHTML makes the browser parse the subtree a
  // second time, inside the frame where the animation should be starting.
  const clone = sourceEl.cloneNode(true) as HTMLElement;

  clone.removeAttribute("id");
  clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  clone.querySelectorAll("[tabindex]").forEach((n) => n.setAttribute("tabindex", "-1"));

  // Freeze the measured box: outside its original layout context, percentage
  // and flex sizing would collapse.
  Object.assign(clone.style, {
    margin: "0",
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    maxWidth: "none",
    maxHeight: "none",
    transform: "none",
    position: "static",
  } as Partial<CSSStyleDeclaration>);

  return clone;
}

type Flight = {
  id: number;
  node: HTMLElement;
  source: Rect;
  target: Rect;
  sourceEl: HTMLElement | null;
  onDone?: () => void;
};

function Ghost({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const reduced = useReducedMotion() ?? false;
  const shellRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const doneRef = React.useRef(false);

  React.useEffect(() => {
    const el = contentRef.current;
    if (el && flight.node) {
      el.appendChild(flight.node);
      return () => {
        if (el.contains(flight.node)) {
          el.removeChild(flight.node);
        }
      };
    }
  }, [flight.node]);

  const finish = React.useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  const path = React.useMemo(
    () => buildPath(flight.source, flight.target, reduced),
    [flight.source, flight.target, reduced],
  );

  // One scalar drives everything. Every visual property is a smooth function
  // of `u`, so none of them can stall independently.
  const u = useMotionValue(0);

  const x = useTransform(u, (v) => path.at(v).x);
  const y = useTransform(u, (v) => path.at(v).y);
  // Linear in `u` — and since `u` accelerates, the shrink accelerates with it.
  const scale = useTransform(u, [0, U_RECOIL, 1], [1, 1.02, path.endScale]);
  const rotate = useTransform(
    u,
    [0, U_RECOIL, 0.55, 1],
    [0, -2 * path.lean, 3 * path.lean, 0],
  );
  // Opaque until it is essentially inside the button. Fading earlier reads as
  // dissolving rather than being absorbed.
  const opacity = useTransform(u, [0, 0.88, 1], [1, 1, 0.3]);

  React.useEffect(() => {
    const controls = animate(u, 1, {
      duration: path.duration,
      ease: reduced ? "easeOut" : composeEasing(path.recoilFraction),
      onComplete: finish,
    });
    return () => controls.stop();
  }, [path, reduced, u, finish]);

  // The ghost is position:fixed, so scrolling underneath would detach it from
  // the card it left. Re-measure the live source and shift the SHELL — written
  // straight to the DOM so the animation is never re-rendered or restarted.
  React.useEffect(() => {
    const el = flight.sourceEl;
    if (!el) return;

    let raf = 0;
    const sync = () => {
      raf = 0;
      const shell = shellRef.current;
      if (!shell) return;
      const now = el.getBoundingClientRect();
      if (!now.width && !now.height) return; // source unmounted — freeze
      shell.style.transform = `translate3d(${now.left - flight.source.left}px, ${
        now.top - flight.source.top
      }px, 0)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };

    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    return () => {
      window.removeEventListener("scroll", schedule, true);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [flight.sourceEl, flight.source.left, flight.source.top]);

  // A resize invalidates both measurements — bail rather than fly to a stale
  // coordinate. The timeout covers backgrounded tabs and interrupted unmounts.
  React.useEffect(() => {
    window.addEventListener("resize", finish);
    window.addEventListener("orientationchange", finish);
    const safety = window.setTimeout(finish, SAFETY_MS);
    return () => {
      window.removeEventListener("resize", finish);
      window.removeEventListener("orientationchange", finish);
      window.clearTimeout(safety);
    };
  }, [finish]);

  return (
    <div
      ref={shellRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: flight.source.top,
        left: flight.source.left,
        width: flight.source.width,
        height: flight.source.height,
        pointerEvents: "none",
      }}
    >
      <motion.div
        style={{
          x,
          y,
          scale,
          rotate,
          opacity,
          width: "100%",
          height: "100%",
          transformOrigin: "center center",
          willChange: "transform, opacity",
          backfaceVisibility: "hidden",
        }}
      >
        <div ref={contentRef} style={{ width: '100%', height: '100%' }} />
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * flight store
 * ------------------------------------------------------------------ */

function createStore() {
  let flights: Flight[] = [];
  const subs = new Set<() => void>();
  const receiveSubs = new Set<() => void>();

  const emit = () => subs.forEach((fn) => fn());
  const emitReceive = () => receiveSubs.forEach((fn) => fn());

  return {
    subscribe: (fn: () => void) => {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    get: () => flights,
    add: (f: Flight) => {
      flights = [...flights, f].slice(-MAX_CONCURRENT);
      emit();
    },
    remove: (id: number) => {
      const flight = flights.find((f) => f.id === id);
      flight?.onDone?.();
      flights = flights.filter((f) => f.id !== id);
      emit();
      emitReceive();
    },
    subscribeReceive: (fn: () => void) => {
      receiveSubs.add(fn);
      return () => receiveSubs.delete(fn);
    }
  };
}

type Store = ReturnType<typeof createStore>;

function FlightLayer({ store }: { store: Store }) {
  const flights = React.useSyncExternalStore(store.subscribe, store.get);
  const [mounted, setMounted] = React.useState(false);
  
  React.useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        pointerEvents: 'none', 
        zIndex: 30, // Behind PlayDecksFab (z-40)
        clipPath: 'inset(0 0 1.5rem 0)' // Perfectly clips at the FAB's bottom-6 edge
      }}
    >
      {flights.map((f) => (
        <Ghost key={f.id} flight={f} onDone={() => store.remove(f.id)} />
      ))}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ *
 * provider
 * ------------------------------------------------------------------ */

type FlightApi = {
  fly: (sourceEl: HTMLElement | null, onDone?: () => void) => void;
  registerTarget: (el: HTMLElement | null) => void;
  subscribeReceive: (fn: () => void) => () => void;
};

const FlightContext = React.createContext<FlightApi | null>(null);

export function FlightProvider({ children }: { children: React.ReactNode }) {
  const storeRef = React.useRef<Store | null>(null);
  if (!storeRef.current) storeRef.current = createStore();
  const store = storeRef.current;

  const targetRef = React.useRef<HTMLElement | null>(null);
  const idRef = React.useRef(0);

  const registerTarget = React.useCallback((el: HTMLElement | null) => {
    targetRef.current = el;
  }, []);

  const fly = React.useCallback((sourceEl: HTMLElement | null, onDone?: () => void) => {
    const targetEl = targetRef.current;
    if (!sourceEl || !targetEl) return;

    // Single read pass, before any write, so we never thrash layout.
    const source = readRect(sourceEl);
    const target = readRect(targetEl);
    if (!source.width || !source.height) return;

    const flight: Flight = {
      id: ++idRef.current,
      node: prepareClone(sourceEl, source),
      source,
      target,
      sourceEl,
      onDone,
    };

    store.add(flight);
  }, [store]);

  const api = React.useMemo<FlightApi>(
    () => ({ fly, registerTarget, subscribeReceive: store.subscribeReceive }),
    [fly, registerTarget, store],
  );

  return (
    <FlightContext.Provider value={api}>
      {children}
      <FlightLayer store={store} />
    </FlightContext.Provider>
  );
}

function useFlightContext() {
  const ctx = React.useContext(FlightContext);
  if (!ctx) throw new Error("useFly must be used inside <FlightProvider>");
  return ctx;
}

/** Launch a ghost from a card element. */
export function useFly() {
  return useFlightContext().fly;
}

/**
 * Attach to the FAB. `receiveKey` increments each time a ghost lands — use it
 * as a `key` or an effect dependency to trigger the receive pulse.
 */
export function useFlightTarget() {
  const { registerTarget, subscribeReceive } = useFlightContext();
  const [receiveKey, setReceiveKey] = React.useState(0);
  
  React.useEffect(() => {
    return subscribeReceive(() => setReceiveKey(k => k + 1));
  }, [subscribeReceive]);

  const ref = React.useCallback(
    (el: HTMLElement | null) => registerTarget(el),
    [registerTarget],
  );
  return { ref, receiveKey };
}
