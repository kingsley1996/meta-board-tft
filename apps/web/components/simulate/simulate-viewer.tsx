'use client';

import { useEffect } from 'react';
import { initViewer } from './viewer-app';
import type { SimLocale } from '@/lib/simulate-locale';
import { VIEWER_CSS } from './viewer-style';
import { VIEWER_SHELL } from './viewer-shell';

export function SimulateViewer({
  builderUrl,
  homeUrl,
  locale,
  sampleIndexUrl,
  sampleLoginUrl,
}: {
  builderUrl: string;
  homeUrl: string;
  locale: SimLocale;
  sampleIndexUrl?: string;
  sampleLoginUrl?: string;
}) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    // Defer past React StrictMode's dev-only setup/cleanup/setup cycle so the legacy init runs once.
    const timer = window.setTimeout(() => { cleanup = initViewer({ locale, sampleIndexUrl, sampleLoginUrl }); }, 0);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [locale, sampleIndexUrl, sampleLoginUrl]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: VIEWER_CSS }} />
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: VIEWER_SHELL.replaceAll('__BUILDER_URL__', builderUrl).replaceAll('__HOME_URL__', homeUrl) }}
      />
    </>
  );
}
