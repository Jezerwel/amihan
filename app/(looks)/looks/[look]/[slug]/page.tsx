import { notFound } from 'next/navigation';
import { looks, placePages, type Look } from '@/components/looks';
import { destinationBySlug, destinations } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => looks.flatMap((look) => destinations.map(({ slug }) => ({ look, slug })));

export default async function LookPlace({ params }: { params: Promise<{ look: string; slug: string }> }) {
  const { look, slug } = await params;
  const Place = placePages[look as Look];
  const p = destinationBySlug(slug);
  if (!Place || !p) notFound();
  return <Place p={p} />;
}
