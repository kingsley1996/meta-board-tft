'use client';

import { useEffect } from 'react';
import type { SimulateComp } from '@/lib/simulate-comps';
import { initBuilder } from './builder-app';
import { BUILDER_CSS } from './builder-style';
import { BUILDER_SHELL } from './builder-shell';

export function SimulateBuilder({ viewerUrl, comps }: { viewerUrl: string; comps: SimulateComp[] }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    // Defer past React StrictMode's dev-only setup/cleanup/setup cycle so the legacy init runs once.
    const timer = window.setTimeout(() => { cleanup = initBuilder({ viewerUrl, comps }); }, 0);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [viewerUrl, comps]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: BUILDER_CSS }} />
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: BUILDER_SHELL.replaceAll('__VIEWER_URL__', viewerUrl) }}
      />
    </>
  );
}
