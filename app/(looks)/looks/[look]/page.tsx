import { notFound } from 'next/navigation';
import { homes, looks, type Look } from '@/components/looks';

export const dynamicParams = false;
export const generateStaticParams = () => looks.map((look) => ({ look }));

export default async function LookHome({ params }: { params: Promise<{ look: string }> }) {
  const Home = homes[(await params).look as Look];
  if (!Home) notFound();
  return <Home />;
}
