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
      <p className="crow-preloader__count" data-crow-count="">0</p>
      <button type="button" className="crow-preloader__skip" data-crow-skip="">Skip</button>
    </div>
  );
}
