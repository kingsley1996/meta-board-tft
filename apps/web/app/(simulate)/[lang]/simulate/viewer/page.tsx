import type { Metadata } from 'next';
import { SimulateViewer } from '@/components/simulate/simulate-viewer';
import { simulateLocale } from '@/lib/simulate-locale';
import type { Lang } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'TFTIQ Combat Viewer',
};

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return <SimulateViewer builderUrl={`/${lang}/simulate`} homeUrl={`/${lang}`} locale={simulateLocale(lang)} />;
}
