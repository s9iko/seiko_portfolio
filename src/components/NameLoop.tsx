"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import styles from "./NameLoop.module.css";

type Part = { text: string; color: string };

type Props = {
  /** First name shown. Each part keeps its own colour. */
  from?: Part[];
  /** Second name shown. */
  to?: Part[];
  /** How long each name rests before changing, in ms. */
  holdFrom?: number;
  holdTo?: number;
  className?: string;
};

const DEFAULT_FROM: Part[] = [
  { text: "Vaughn ", color: "#ffffff" },
  { text: "Torreno", color: "#801a23" },
];
const DEFAULT_TO: Part[] = [{ text: "Seiko", color: "#801a23" }];

const GLIDE = "cubic-bezier(0.76, 0, 0.18, 1)";
const SETTLE = "cubic-bezier(0.16, 1, 0.3, 1)";
const LEAVE = "cubic-bezier(0.5, 0, 0.75, 0)";
const GLIDE_MS = 1050;
const MORPH_MS = 1700; // full length of one change

type Letter = { char: string; color: string };
type Glyph = { a: number | null; b: number | null };

const toLetters = (parts: Part[]): Letter[] =>
  parts.flatMap((p) => Array.from(p.text, (char) => ({ char, color: p.color })));

/** Pair up letters both names share (right to left, order kept). */
function pairLetters(from: Letter[], to: Letter[]): Glyph[] {
  const partner = new Map<number, number>();
  let limit = from.length;
  for (let j = to.length - 1; j >= 0; j--) {
    for (let i = limit - 1; i >= 0; i--) {
      if (from[i].char === to[j].char && to[j].char.trim()) {
        partner.set(i, j);
        limit = i;
        break;
      }
    }
  }
  const used = new Set(partner.values());
  return [
    ...from.map((_, i) => ({ a: i, b: partner.get(i) ?? null })),
    ...to.map((_, j) => ({ a: null, b: j })).filter((g) => !used.has(g.b)),
  ].filter((g) => g.a === null || from[g.a].char.trim() !== "");
}

/** Fraction of the glide's duration at which it has covered `progress`. */
function glideTimeAt(progress: number): number {
  const p = Math.min(Math.max(progress, 0), 0.95);
  for (let s = 0; s <= 1; s += 0.01) {
    const r = 1 - s;
    if (3 * r * s * s + s ** 3 >= p) {
      return 3 * r * r * s * 0.76 + 3 * r * s * s * 0.18 + s ** 3;
    }
  }
  return 1;
}

/** Left edge of every character, in em, with the font's real kerning. */
function measure(el: HTMLElement): number[] {
  const node = el.firstChild;
  if (!node) return [];
  const em = parseFloat(getComputedStyle(el).fontSize);
  const origin = el.getBoundingClientRect().left;
  const range = document.createRange();
  return Array.from({ length: node.textContent!.length }, (_, i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    return (range.getBoundingClientRect().left - origin) / em;
  });
}

export default function NameLoop({
  from = DEFAULT_FROM,
  to = DEFAULT_TO,
  holdFrom = 2600,
  holdTo = 2200,
  className = "",
}: Props) {
  const root = useRef<HTMLSpanElement>(null);
  const ghostA = useRef<HTMLSpanElement>(null);
  const ghostB = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ a: number[]; b: number[] } | null>(null);
  const [showTo, setShowTo] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Text keys, so inline prop arrays don't restart anything on re-render.
  const key = JSON.stringify([from, to]);
  const { a, b, glyphs } = useMemo(() => {
    const a = toLetters(from);
    const b = toLetters(to);
    return { a, b, glyphs: pairLetters(a, b) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const textA = a.map((l) => l.char).join("");
  const textB = b.map((l) => l.char).join("");

  // Measure once the web font is in. Positions are in em, so resizing is free.
  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (live && ghostA.current && ghostB.current) {
        setPos({ a: measure(ghostA.current), b: measure(ghostB.current) });
      }
    });
    return () => {
      live = false;
    };
  }, [textA, textB]);

  // Run only while on screen, in a visible tab, with motion allowed.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    const update = () => {
      setPlaying(onScreen && !document.hidden && !reduced.matches);
      if (reduced.matches) setShowTo(false);
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!playing || !pos) return;
    const wait = showTo ? MORPH_MS + holdTo : holdFrom + MORPH_MS;
    const id = window.setTimeout(() => setShowTo((v) => !v), wait);
    return () => window.clearTimeout(id);
  }, [playing, pos, showTo, holdFrom, holdTo]);

  const glideDelay = (j: number) =>
    showTo ? 200 + j * 25 : 100 + (b.length - 1 - j) * 40;

  // When a letter may appear: just as the gliding letter clears its spot.
  const clearedAt = (x: number, shared: Glyph | undefined): number => {
    if (!shared || !pos) return showTo ? 640 : 300;
    const start = showTo ? pos.a[shared.a!] : pos.b[shared.b!];
    const end = showTo ? pos.b[shared.b!] : pos.a[shared.a!];
    const edge = showTo ? x - 0.6 : x + 0.6;
    const t = glideTimeAt((edge - start) / (end - start));
    return Math.max(290, glideDelay(shared.b!) + t * GLIDE_MS + (showTo ? 40 : -60));
  };

  const styleFor = (g: Glyph): CSSProperties => {
    const p = pos!;
    // Shared letter: glides between its two places and changes colour.
    if (g.a !== null && g.b !== null) {
      const delay = glideDelay(g.b);
      return {
        color: showTo ? b[g.b].color : a[g.a].color,
        transform: `translate3d(${showTo ? p.b[g.b] : p.a[g.a]}em, 0, 0)`,
        transition: `transform ${GLIDE_MS}ms ${GLIDE} ${delay}ms, color 800ms ease ${delay + 150}ms`,
      };
    }
    const visible = g.a !== null ? !showTo : showTo;
    const x = g.a !== null ? p.a[g.a] : p.b[g.b!];
    const y = visible ? 0 : g.a !== null ? -0.32 : 0.32;
    const shared = glyphs.filter((s) => s.a !== null && s.b !== null);
    let delay: number;
    if (g.a !== null) {
      // First name clears right to left ahead of the glide, returns in its wake.
      delay = visible
        ? clearedAt(x, shared.find((s) => s.a! > g.a!))
        : (a.length - 1 - g.a) * 24;
    } else {
      delay = visible
        ? clearedAt(x, shared.filter((s) => s.b! < g.b!).pop())
        : (b.length - 1 - g.b!) * 15;
    }
    const ms = visible ? 640 : 320;
    const ease = visible ? SETTLE : LEAVE;
    return {
      color: g.a !== null ? a[g.a].color : b[g.b!].color,
      opacity: visible ? 1 : 0,
      filter: visible ? "blur(0)" : "blur(0.12em)",
      transform: `translate3d(${x}em, ${y}em, 0)`,
      transition: ["transform", "opacity", "filter"]
        .map((prop) => `${prop} ${ms}ms ${ease} ${delay}ms`)
        .join(", "),
    };
  };

  return (
    <span ref={root} className={`${styles.root} ${className}`}>
      <span className={styles.srOnly}>{`${textA}, also known as ${textB}`}</span>

      {/* Server-rendered name: visible until the letters are ready. */}
      <span className={styles.line} aria-hidden="true" style={{ opacity: pos ? 0 : 1 }}>
        {from.map((p, i) => (
          <span key={i} style={{ color: p.color }}>{p.text}</span>
        ))}
      </span>

      {/* Invisible copies: reserve the width and give letter positions. */}
      <span ref={ghostA} className={`${styles.line} ${styles.ghost}`} aria-hidden="true">{textA}</span>
      <span ref={ghostB} className={`${styles.line} ${styles.ghost}`} aria-hidden="true">{textB}</span>

      {pos && (
        <span className={styles.line} aria-hidden="true">
          {glyphs.map((g) => (
            <span key={`${g.a}-${g.b}`} className={styles.glyph} style={styleFor(g)}>
              {g.a !== null ? a[g.a].char : b[g.b!].char}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
