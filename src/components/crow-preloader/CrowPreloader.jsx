'use client';

import { useEffect, useRef, useState } from 'react';
import { createCrowPreloader } from './crow-preloader';
import './crow-preloader.css';

// Stays true for the life of the page, so in-site navigation never replays it.
let played = false;

// Server rendered, so the screen is black from the first paint and the page never flashes.
const FIRST_PAINT = {
  __html: '<div class="crow-preloader__backdrop"></div><noscript><style>.crow-preloader{display:none}</style></noscript>',
};

/**
 * Loading screen, mounted by src/app/template.tsx. Escape skips it.
 *
 * When the page starts to show, <html> gets the class "site-revealed" and
 * window fires "site:reveal".
 *
 * @param {object} props
 * @param {string} [props.content] Selector of the page, inert while covered.
 * @param {string[]} [props.images] Images loaded by script, to wait for as well.
 * @param {boolean | null} [props.reducedMotion] null follows the visitor's device,
 *   false always plays the full animation, true always shows the still version.
 * @param {number} [props.maxWait] Longest wait for assets, in ms.
 */
export default function CrowPreloader({
  content = '#site-content',
  images = [],
  reducedMotion = null,
  maxWait = 8000,
}) {
  const root = useRef(null);
  const [done, setDone] = useState(() => played);
  const imageList = images.join('|');

  useEffect(() => {
    if (!root.current) return undefined;
    const loader = createCrowPreloader({
      root: root.current,
      content,
      reducedMotion,
      maxWait,
      onReveal() {
        document.documentElement.classList.add('site-revealed');
        window.dispatchEvent(new Event('site:reveal'));
      },
      onDone() {
        played = true;
        setDone(true);
      },
    });
    imageList.split('|').filter(Boolean).forEach((src) => {
      const img = new Image();
      img.src = src; // same URL as the page uses, so it is fetched only once
      loader.track(img.decode());
    });
    return () => loader.destroy();
  }, [content, imageList, reducedMotion, maxWait]);

  if (done) return null;
  return <div ref={root} className="crow-preloader" suppressHydrationWarning dangerouslySetInnerHTML={FIRST_PAINT} />;
}
