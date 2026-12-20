import type { Metadata } from 'next';
import { PatchBar } from '@/components/patch-bar';
import { SmeechUnlockBoard } from '@/components/smeech-unlock';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';
import { smeechCompHints } from '@/lib/smeech-comps';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: messages[lang].meta.smeechUnlock.title,
    description: messages[lang].meta.smeechUnlock.description,
  };
}

export default async function SmeechUnlockPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return (
    <div className="flex flex-col gap-6">
      <PatchBar lang={lang} />
      <SmeechUnlockBoard lang={lang} compHints={smeechCompHints()} />
    </div>
  );
}
