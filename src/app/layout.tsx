import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DeenSphere - Islamic Prayer Times',
  description: 'Global Islamic prayer times with AI-powered spiritual companion',
  keywords: ['prayer times', 'salah', 'namaz', 'islamic', 'muslim', 'qibla', 'adhan'],
  authors: [{ name: 'DeenSphere' }],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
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
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
