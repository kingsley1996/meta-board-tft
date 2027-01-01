import { permanentRedirect } from 'next/navigation';
import type { Lang } from '@/lib/i18n';

export default async function ItemPriorityPage({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  permanentRedirect(`/${lang}/best-in-slot`);
}
