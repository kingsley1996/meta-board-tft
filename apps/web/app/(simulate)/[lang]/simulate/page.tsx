import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SimulateBuilder } from '@/components/simulate/simulate-builder';
import { SimulateViewer } from '@/components/simulate/simulate-viewer';
import type { Lang } from '@/lib/i18n';
import { currentUser } from '@/lib/session';
import { simulateComps } from '@/lib/simulate-comps';
import { simulateLocale } from '@/lib/simulate-locale';
import tft from '@tftiq/shared/data/tft.json';

export const metadata: Metadata = {
  title: 'TFTIQ Combat',
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const locale = simulateLocale(lang);
  const traitIcons = Object.fromEntries(tft.traits.flatMap((trait) => (trait.icon ? [[trait.name, trait.icon]] : [])));
  const query = await searchParams;
  const embed = query.embed === '1';
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (typeof value === 'string' && !(embed && key === 'embed')) qs.set(key, value);
  const next = `/${lang}/simulate${qs.size ? `?${qs}` : ''}`;
  const loginUrl = `/${lang}/login?next=${encodeURIComponent(next)}`;
  if (embed) {
    return (
      <SimulateViewer
        builderUrl={loginUrl}
        homeUrl={`/${lang}`}
        locale={locale}
        sampleIndexUrl="/simulate/samples.json"
        sampleLoginUrl={loginUrl}
        embed
      />
    );
  }
  if (!(await currentUser())) {
    if (qs.has('comp') || qs.has('vs')) redirect(`/${lang}/login?next=${encodeURIComponent(next)}&reason=simulate`);
    return (
      <SimulateViewer
        builderUrl={loginUrl}
        homeUrl={`/${lang}`}
        locale={locale}
        sampleIndexUrl="/simulate/samples.json"
        sampleLoginUrl={loginUrl}
      />
    );
  }
  return <SimulateBuilder viewerUrl={`/${lang}/simulate/viewer`} homeUrl={`/${lang}`} comps={simulateComps(lang)} traitIcons={traitIcons} locale={locale} />;
}
