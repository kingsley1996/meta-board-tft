import type { Metadata } from 'next';
import { BestInSlotBoard } from '@/components/best-in-slot-board';
import { PatchBar } from '@/components/patch-bar';
import { getBestInSlotData, parseBestInSlotQuery } from '@/lib/best-in-slot';
import type { Lang } from '@/lib/i18n';
import { messages } from '@/lib/messages';

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: messages[lang].meta.bestInSlot.title, description: messages[lang].meta.bestInSlot.description };
}

export default async function BestInSlotPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: Lang }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang } = await params;
  const query = await searchParams;
  const data = getBestInSlotData(lang);
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
      <PatchBar lang={lang} />
      <BestInSlotBoard data={data} lang={lang} initial={parseBestInSlotQuery(query)} />
    </div>
  );
}
