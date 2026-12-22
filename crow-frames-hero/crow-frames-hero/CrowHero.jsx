'use client';
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cutSprites, drawFrame } from './drawFrame';
import styles from './CrowHero.module.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function CrowHero({ path = '/crow-frames' }) {
  const root = useRef(null);
  const canvas = useRef(null);

  useGSAP(() => {
    const el = canvas.current, ctx = el.getContext('2d');
    const state = { p: 0 };
    let sprites, W, H, dpr, alive = true, ready = false;
    const frames = Array.from({ length: 9 }, () => new Image());

    const draw = () => {
      if (!ready) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(ctx, W, H, state.p, frames, sprites);
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = el.clientWidth; H = el.clientHeight;
      el.width = W * dpr; el.height = H * dpr;
      draw();
    };
    frames.forEach((img, i) => { img.src = `${path}/${i}.webp`; });
    Promise.all(frames.map((img) => img.decode())).then(() => { if (alive) { sprites = frames.map((img, i) => (i >= 5 ? cutSprites(img) : [])); ready = true; draw(); } });
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(state, {
        p: 1, ease: 'none', onUpdate: draw,
        // scrub: true (no smoothing) so it freezes the moment scrolling stops
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=90%', pin: true, scrub: true },
      });
    });
    return () => { alive = false; observer.disconnect(); };
  }, { scope: root, dependencies: [path], revertOnUpdate: true });

  return (
    <section ref={root} className={styles.hero}>
      <canvas ref={canvas} className={styles.canvas} role="img" aria-label="Portrait that turns into a flock of crows as you scroll" />
    </section>
  );
}
