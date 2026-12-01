'use client';

import { useEffect } from 'react';

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

// every lazy image starts downloading a little after the page is ready
// (skipped on data-saver / slow connections)
const makeEager = () => {
  document
    .querySelectorAll<HTMLImageElement>('img[loading="lazy"]')
    .forEach((img) => {
      img.loading = 'eager';
    });
};

const isSlowConnection = () => {
  const connection = (navigator as Navigator & { connection?: NetworkInfo })
    .connection;
  if (!connection) return false;
  return (
    Boolean(connection.saveData) ||
    /^(slow-2g|2g|3g)$/.test(connection.effectiveType ?? '')
  );
};

const EagerImages = () => {
  useEffect(() => {
    if (isSlowConnection()) return undefined;

    let frame = 0;
    let timer = 0;
    let ready = false;

    const schedule = () => {
      if (!ready || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        makeEager();
      });
    };

    const start = () => {
      timer = window.setTimeout(() => {
        ready = true;
        schedule();
      }, 2500);
    };

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('load', start);
      window.clearTimeout(timer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
};

export default EagerImages;