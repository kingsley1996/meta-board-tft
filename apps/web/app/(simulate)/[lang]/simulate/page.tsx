import type { Metadata } from 'next';
import { SimulateBuilder } from '@/components/simulate/simulate-builder';
import type { Lang } from '@/lib/i18n';
import { simulateComps } from '@/lib/simulate-comps';
import { simulateLocale } from '@/lib/simulate-locale';
import tft from '@tftiq/shared/data/tft.json';

export const metadata: Metadata = {
  title: 'TFTIQ Combat',
};

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const traitIcons = Object.fromEntries(tft.traits.flatMap((trait) => (trait.icon ? [[trait.name, trait.icon]] : [])));
  return <SimulateBuilder viewerUrl={`/${lang}/simulate/viewer`} homeUrl={`/${lang}`} comps={simulateComps(lang)} traitIcons={traitIcons} locale={simulateLocale(lang)} />;
}
