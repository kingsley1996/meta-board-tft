'use client';

import { useEffect } from 'react';
import type { SimulateComp } from '@/lib/simulate-comps';
import type { SimLocale } from '@/lib/simulate-locale';
import { initBuilder } from './builder-app';
import { BUILDER_CSS } from './builder-style';
import { BUILDER_SHELL } from './builder-shell';

export function SimulateBuilder({ viewerUrl, homeUrl, comps, traitIcons, locale }: { viewerUrl: string; homeUrl: string; comps: SimulateComp[]; traitIcons: Record<string, string>; locale: SimLocale }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    // Defer past React StrictMode's dev-only setup/cleanup/setup cycle so the legacy init runs once.
    const timer = window.setTimeout(() => { cleanup = initBuilder({ viewerUrl, comps, traitIcons, locale }); }, 0);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [viewerUrl, homeUrl, comps, traitIcons, locale]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: BUILDER_CSS }} />
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: BUILDER_SHELL.replaceAll('__VIEWER_URL__', viewerUrl).replaceAll('__HOME_URL__', homeUrl) }}
      />
    </>
  );
}
