import type { Metadata } from 'next';
import { SimulateBuilder } from '@/components/simulate/simulate-builder';

export const metadata: Metadata = {
  title: 'TFT Board Builder',
};

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <SimulateBuilder viewerUrl={`/${lang}/simulate/viewer`} />;
}
