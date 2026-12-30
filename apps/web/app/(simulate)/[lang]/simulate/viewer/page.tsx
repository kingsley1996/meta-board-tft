import type { Metadata } from 'next';
import { SimulateViewer } from '@/components/simulate/simulate-viewer';

export const metadata: Metadata = {
  title: 'TFT Combat Viewer',
};

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <SimulateViewer builderUrl={`/${lang}/simulate`} />;
}
