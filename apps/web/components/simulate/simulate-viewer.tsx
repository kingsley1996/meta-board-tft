'use client';

import { useEffect } from 'react';
import { initViewer } from './viewer-app';
import { VIEWER_CSS } from './viewer-style';
import { VIEWER_SHELL } from './viewer-shell';

export function SimulateViewer({ builderUrl }: { builderUrl: string }) {
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    // Defer past React StrictMode's dev-only setup/cleanup/setup cycle so the legacy init runs once.
    const timer = window.setTimeout(() => { cleanup = initViewer(); }, 0);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: VIEWER_CSS }} />
      <div
        style={{ display: 'contents' }}
        dangerouslySetInnerHTML={{ __html: VIEWER_SHELL.replaceAll('__BUILDER_URL__', builderUrl) }}
      />
    </>
  );
}
