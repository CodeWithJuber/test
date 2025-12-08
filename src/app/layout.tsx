import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DeenSphere - Islamic Prayer Times',
  description: 'Global Islamic prayer times with AI-powered spiritual companion',
  keywords: ['prayer times', 'salah', 'namaz', 'islamic', 'muslim', 'qibla', 'adhan'],
  authors: [{ name: 'DeenSphere' }],
  openGraph: {
    title: 'DeenSphere - Islamic Prayer Times',
    description: 'Global Islamic prayer times with AI-powered spiritual companion',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
