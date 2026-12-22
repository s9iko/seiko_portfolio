'use client';

import { useEffect, useRef, useState } from 'react';
import { createCrowPreloader } from './crow-preloader';
import './crow-preloader.css';

// Stays true for the life of the page, so in-site navigation never replays it.
let played = false;

/**
 * Loading screen, mounted by src/app/template.tsx.
 *
 * When the page starts to show, <html> gets the class "site-revealed" and
 * window fires "site:reveal".
 *
 * @param {object} props
 * @param {string} [props.content] Selector of the page, inert while covered.
 * @param {string[]} [props.images] Images loaded by script, to wait for as well.
 * @param {boolean} [props.alwaysFull] false: shorter on repeat loads in one tab.
 * @param {boolean | null} [props.reducedMotion] null follows the visitor's device,
 *   false always plays the full animation, true always shows the still version.
 * @param {number} [props.minDuration] Shortest gathering phase, in ms.
 * @param {number} [props.maxWait] Longest wait for assets, in ms.
 */
export default function CrowPreloader({
  content = '#site-content',
  images = [],
  alwaysFull = true,
  reducedMotion = null,
  minDuration = 3600,
  maxWait = 8000,
}) {
  const root = useRef(null);
  const [done, setDone] = useState(() => played);
  const imageList = images.join('|');

  useEffect(() => {
    if (!root.current) return undefined;
    const options = {
      content,
      reducedMotion,
      minDuration,
      maxWait,
      onReveal() {
        document.documentElement.classList.add('site-revealed');
        window.dispatchEvent(new Event('site:reveal'));
      },
      onDone() {
        played = true;
        setDone(true);
      },
    };
    if (alwaysFull) options.storageKey = null;
    const loader = createCrowPreloader(root.current, options);
    imageList.split('|').filter(Boolean).forEach((src) => {
      const img = new Image();
      img.src = src; // same URL as the page uses, so it is fetched only once
      loader.track(img.decode());
    });
    return () => loader.destroy();
  }, [content, imageList, alwaysFull, reducedMotion, minDuration, maxWait]);

  if (done) return null;

  return (
    <div
      ref={root}
      className="crow-preloader"
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <noscript>
        <style>{'.crow-preloader{display:none}'}</style>
      </noscript>
      <canvas aria-hidden="true" />
      <div className="crow-preloader__load">
        <svg viewBox="0 0 300 32" aria-hidden="true">
        <defs>
          <linearGradient id="crow-feather" x1="0" x2="1">
            <stop offset="0" stopColor="#7a0a1b" />
            <stop offset="0.55" stopColor="#c8142e" />
            <stop offset="1" stopColor="#ff5a48" />
          </linearGradient>
          <linearGradient id="crow-light" x1="0" x2="1">
            <stop offset="0.8" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="crow-lit" maskUnits="userSpaceOnUse" x="-10" y="-20" width="330" height="72">
            <rect className="crow-preloader__light" x="-330" y="-20" width="330" height="72" fill="url(#crow-light)" />
          </mask>
        </defs>
        <g className="crow-preloader__unlit">
          <path d="M0 11.5 C60 15.6 170 17.6 298 17.5 C170 19.2 60 17.8 0 11.5 Z" />
          <path d="M52 15 C74 5 112 1.5 160 2 L171 6.5 L170 2.2 C202 2.6 224 4 243 6.4 L250 10.4 L251 7.6 C270 10 285 13 298 17.5 C284 22 268 25.4 249 27.4 L238 22.6 L241 28.2 C210 30.8 176 30.6 146 28.4 L134 22.8 L138 27.7 C104 25 74 20.5 52 15 Z" />
        </g>
        <g className="crow-preloader__lit" mask="url(#crow-lit)">
          <path fill="none" d="M0 0H300V32H0Z" />
          <path fill="url(#crow-feather)" d="M52 15 C74 5 112 1.5 160 2 L171 6.5 L170 2.2 C202 2.6 224 4 243 6.4 L250 10.4 L251 7.6 C270 10 285 13 298 17.5 C284 22 268 25.4 249 27.4 L238 22.6 L241 28.2 C210 30.8 176 30.6 146 28.4 L134 22.8 L138 27.7 C104 25 74 20.5 52 15 Z" />
          <path stroke="#2a0309" strokeWidth="0.9" opacity="0.6" d="M66 16.2 L81 9 M66 17.0 L81 21 M75 16.3 L90 9 M75 17.1 L90 21 M84 16.3 L99 6 M84 17.1 L99 21 M93 16.4 L108 6 M93 17.1 L108 26 M102 16.5 L117 6 M102 17.2 L117 26 M111 16.5 L126 6 M111 17.2 L126 26 M120 16.6 L135 6 M120 17.2 L135 26 M129 16.6 L144 6 M129 17.3 L144 26 M138 16.7 L153 6 M138 17.3 L153 26 M147 16.7 L162 6 M147 17.3 L162 26 M156 16.8 L171 6 M156 17.4 L171 26 M165 16.8 L180 6 M165 17.4 L180 26 M174 16.9 L189 6 M174 17.5 L189 26 M183 16.9 L198 6 M183 17.5 L198 26 M192 17.0 L207 6 M192 17.5 L207 26 M201 17.0 L216 6 M201 17.6 L216 26 M210 17.1 L225 6 M210 17.6 L225 26 M219 17.2 L234 6 M219 17.6 L234 26 M228 17.2 L243 6 M228 17.7 L243 26 M237 17.3 L252 6 M237 17.7 L252 26 M246 17.3 L261 6 M246 17.7 L261 26 M255 17.4 L270 6 M255 17.8 L270 26 M264 17.4 L279 6 M264 17.8 L279 26 M273 17.5 L288 6 M273 17.9 L288 26" />
          <path fill="#ffb5a6" d="M0 11.5 C60 15.6 170 17.6 298 17.5 C170 19.2 60 17.8 0 11.5 Z" />
        </g>
        </svg>
        <p className="crow-preloader__count" data-crow-count="">0</p>
      </div>
      <button type="button" className="crow-preloader__skip" data-crow-skip="">Skip</button>
    </div>
  );
}
