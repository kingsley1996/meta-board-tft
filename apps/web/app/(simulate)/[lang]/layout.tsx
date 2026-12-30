import type { Viewport } from 'next';
import { notFound } from 'next/navigation';
import { isLang, locales } from '@/lib/i18n';

// Route group (simulate) gives Builder/Viewer their own root layout so the
// legacy full-viewport UI is not wrapped by Nav/Footer/globals.css.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default async function SimulateLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  return (
    <html lang={lang}>
      <head>
        {process.env.NODE_ENV !== 'production' && (
          // Hide Next 16's dev-tools/security-insight badge so it does not cover the simulator's transport/pool corners.
          <style dangerouslySetInnerHTML={{ __html: 'nextjs-portal{display:none!important}' }} />
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
