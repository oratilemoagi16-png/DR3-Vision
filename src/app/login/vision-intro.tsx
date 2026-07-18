'use client';

// Vision Dashboard intro overlay (the <3s cinematic eye-logo reveal). Plays
// ONCE per browser session on the login surface, then unmounts and the login
// resolves in. Gated by the server via the `dr3_intro_seen` session cookie —
// never by sessionStorage or localStorage, per the no-browser-storage hard
// rule. Never plays for prefers-reduced-motion.
//
// The overlay is rendered synchronously on the first server render (cookie
// absent) so the login surface never flashes before the intro covers it. After
// ~2.0s the CSS animation starts its fade-out; at ~2.8s the component unmounts
// and sets the cookie.

import { useEffect, useState } from 'react';
import styles from './vision-intro.module.css';

const COOKIE_NAME = 'dr3_intro_seen';
const COOKIE_FLAG = `${COOKIE_NAME}=`;

function setIntroCookie() {
  try {
    document.cookie = `${COOKIE_FLAG}1; path=/; SameSite=Lax`;
  } catch {
    /* ignore */
  }
}

export function VisionIntro({ seen }: { seen: boolean }) {
  const [show, setShow] = useState(!seen);

  useEffect(() => {
    if (!show) return;

    let reduced = false;
    try {
      reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    } catch {
      // matchMedia unavailable — proceed normally.
    }

    if (reduced) {
      // Respect reduced-motion: skip animation and cookie so the intro can
      // still play later if the preference changes.
      setShow(false);
      return;
    }

    setIntroCookie();

    const end = window.setTimeout(() => setShow(false), 2800);
    return () => window.clearTimeout(end);
  }, [show]);

  if (!show) return null;

  return (
    <div className={styles['intro']} aria-hidden="true" role="presentation">
      <div className={styles['nebula']} />
      <div className={styles['stars']} />
      {/* eslint-disable-next-line @next/next/no-img-element -- animated brand asset, next/image's wrapper fights the mix-blend/transform layering */}
      <img className={styles['logo']} src="/brand/dr3-vision-logo.jpg" alt="" />
      <div className={styles['scanwrap']}>
        <div className={styles['scan']} />
      </div>
      <div className={styles['flash']} />
    </div>
  );
}
