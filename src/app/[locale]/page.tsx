import { Metadata } from 'next';
import { HomeClient } from './HomeClient';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  return <HomeClient locale={locale} />;
}
