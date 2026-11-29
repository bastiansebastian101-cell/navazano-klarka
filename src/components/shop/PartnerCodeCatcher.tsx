'use client';

import { useEffect } from 'react';

// Partner links look like navazano.cz/?kod=PETRA10 - remember the code for 30 days
// so checkout can apply it automatically, even if the order comes later.
export const PARTNER_CODE_KEY = 'navazano_partner_code';
const VALID_MS = 30 * 24 * 60 * 60 * 1000;

export function readPartnerCode(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(PARTNER_CODE_KEY) || 'null');
    if (saved && typeof saved.code === 'string' && Date.now() - saved.at < VALID_MS) return saved.code;
  } catch {
    // ignore
  }
  return null;
}

export function PartnerCodeCatcher() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('kod');
    if (!code || !/^[A-Za-z0-9-]{3,30}$/.test(code)) return;
    try {
      localStorage.setItem(PARTNER_CODE_KEY, JSON.stringify({ code: code.toUpperCase(), at: Date.now() }));
    } catch {
      // ignore
    }
  }, []);
  return null;
}
