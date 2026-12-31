import type { Metadata } from 'next';
import { SimulateBuilder } from '@/components/simulate/simulate-builder';
import type { Lang } from '@/lib/i18n';
import { simulateComps } from '@/lib/simulate-comps';

export const metadata: Metadata = {
  title: 'TFTIQ Combat',
};

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return <SimulateBuilder viewerUrl={`/${lang}/simulate/viewer`} homeUrl={`/${lang}`} comps={simulateComps(lang)} />;
}
