import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SimulateViewer } from '@/components/simulate/simulate-viewer';
import type { Lang } from '@/lib/i18n';
import { currentUser } from '@/lib/session';
import { simulateLocale } from '@/lib/simulate-locale';

export const metadata: Metadata = {
  title: 'TFTIQ Combat Viewer',
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<{ sim?: string | string[] }>;
}) {
  const { lang } = await params;
  if (!(await currentUser())) {
    const query = await searchParams;
    const sim = typeof query.sim === 'string' ? query.sim : '';
    const next = `/${lang}/simulate/viewer${sim ? `?sim=${encodeURIComponent(sim)}` : ''}`;
    redirect(`/${lang}/login?next=${encodeURIComponent(next)}`);
  }
  return <SimulateViewer builderUrl={`/${lang}/simulate`} homeUrl={`/${lang}`} locale={simulateLocale(lang)} />;
}
