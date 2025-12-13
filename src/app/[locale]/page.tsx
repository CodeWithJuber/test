import { Metadata } from 'next';
import { HomeClient } from './HomeClient';

interface PageProps {
  params: { locale: string };
}

export default function HomePage({ params }: PageProps) {
  const { locale } = params;
  return <HomeClient locale={locale} />;
}
