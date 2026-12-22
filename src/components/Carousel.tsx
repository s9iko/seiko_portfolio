"use client";

import { Children, useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

type Props = {
  /** Names the carousel for screen readers. */
  label: string;
  /** Called with the index of the slide in view whenever it changes. */
  onActiveChange?: (index: number) => void;
  children: ReactNode;
};

/**
 * Scroll-snap carousel showing one slide at a time. Swiping is native scrolling;
 * the arrows and keys move one slide and wrap around at either end.
 */
export default function Carousel({ label, onActiveChange, children }: Props) {
  const track = useRef<HTMLUListElement>(null);
  // Slide being scrolled to, so quick repeated presses add up instead of being lost.
  const target = useRef<number | null>(null);
  const count = Children.count(children);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let settled: number | undefined;
    const onScroll = () => {
      onActiveChange?.(target.current ?? currentSlide(el));
      window.clearTimeout(settled);
      settled = window.setTimeout(() => (target.current = null), 150);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(settled);
      el.removeEventListener("scroll", onScroll);
    };
  }, [onActiveChange]);

  const goTo = (index: number) => {
    const el = track.current;
    if (!el || count < 2) return;
    const next = (index + count) % count;
    if (next === (target.current ?? currentSlide(el))) return;
    target.current = next;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * slideStep(el), behavior: reduced ? "instant" : "smooth" });
  };
  const move = (by: number) => {
    if (track.current) goTo((target.current ?? currentSlide(track.current)) + by);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => move(-1),
      ArrowRight: () => move(1),
      Home: () => goTo(0),
      End: () => goTo(count - 1),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  return (
    // Arrows sit on either side of the slide, or below it on phones.
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="grid grid-cols-2 items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-6 lg:gap-14"
    >
      <ArrowButton
        label="Previous project"
        onClick={() => move(-1)}
        path="m14.5 6.5-6 5.5 6 5.5"
        className="order-2 justify-self-end sm:order-1"
      />
      <ul
        ref={track}
        tabIndex={0}
        aria-label={`${label}, use the arrow keys to browse`}
        className="relative order-1 col-span-2 flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] sm:order-2 sm:col-span-1 [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className="w-full shrink-0 snap-start snap-always">{child}</li>
        ))}
      </ul>
      <ArrowButton label="Next project" onClick={() => move(1)} path="m9.5 6.5 6 5.5-6 5.5" className="order-3" />
    </div>
  );
}

function slideStep(el: HTMLElement) {
  const [first, second] = Array.from(el.children) as HTMLElement[];
  return second ? second.offsetLeft - first.offsetLeft : el.clientWidth;
}

function currentSlide(el: HTMLElement) {
  return Math.round(el.scrollLeft / slideStep(el));
}

type ArrowButtonProps = { label: string; onClick: () => void; path: string; className: string };

function ArrowButton({ label, onClick, path, className }: ArrowButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-crimson transition-colors hover:bg-crimson ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="size-7">
        <path d={path} />
      </svg>
    </button>
  );
}
