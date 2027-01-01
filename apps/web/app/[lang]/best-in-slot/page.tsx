import type { Metadata } from 'next';
import { BestInSlotBoard } from '@/components/best-in-slot-board';
import { PatchBar } from '@/components/patch-bar';
import { getBestInSlotData } from '@/lib/best-in-slot';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: messages[lang].meta.bestInSlot.title, description: messages[lang].meta.bestInSlot.description };
}

export default async function BestInSlotPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const data = getBestInSlotData(lang);
  return (
    <div className="flex flex-col gap-6">
      <PatchBar lang={lang} />
      <BestInSlotBoard data={data} lang={lang} />
    </div>
  );
}
