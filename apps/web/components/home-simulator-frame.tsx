'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

// Defers the viewer iframe (three.js, legacy icons, ~1 MB sample) until the
// spotlight actually enters the viewport; the native lazy threshold loaded it
// while the home hero was still filling the screen.
export function HomeSimulatorFrame({
  src,
  title,
  poster,
  loadingLabel,
}: {
  src: string;
  title: string;
  poster: string;
  loadingLabel: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;
    const node = holder.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={holder} className="relative h-full w-full overflow-hidden bg-page">
      <Image
        src={poster}
        alt=""
        aria-hidden="true"
        fill
        sizes="(min-width: 1024px) 560px, 100vw"
        className={`object-cover transition-opacity duration-500 ${loaded ? 'opacity-0' : 'opacity-100'}`}
      />
      {shouldLoad ? (
        <iframe
          src={src}
          title={title}
          onLoad={() => setLoaded(true)}
          className={`relative h-full w-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : null}
      {!loaded ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-page/25"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full border border-brand/60 bg-brand/15 text-sm text-brand shadow-[0_0_24px_rgba(255,107,61,0.25)]">
            ▶
          </span>
          <span className="rounded-full border border-line/80 bg-page/80 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-mist uppercase">
            {loadingLabel}
          </span>
        </div>
      ) : null}
    </div>
  );
}
