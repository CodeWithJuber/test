import { Metadata } from 'next';
import { Inter, Amiri } from 'next/font/google';
import { notFound } from 'next/navigation';
import { ThemeProvider } from '@/components/theme-provider';
import { getDirection } from '@/lib/utils';
import { createTranslator } from '@/hooks/use-translations';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const amiri = Amiri({
  weight: ['400', '700'],
  subsets: ['arabic'],
  variable: '--font-arabic',
  display: 'swap',
});

const locales = ['en', 'ar', 'ur', 'hi'];

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = createTranslator(locale);

  const titles: Record<string, string> = {
    en: 'DeenSphere - Islamic Prayer Times',
    ar: 'دين سفير - مواقيت الصلاة',
    ur: 'دین سفیئر - نماز کے اوقات',
    hi: 'DeenSphere - नमाज़ के समय',
  };

  const descriptions: Record<string, string> = {
    en: 'Global Islamic prayer times with AI-powered spiritual companion. Accurate salah times, Qibla direction, and daily reflections.',
    ar: 'مواقيت الصلاة الإسلامية العالمية مع رفيق روحي مدعوم بالذكاء الاصطناعي. أوقات صلاة دقيقة واتجاه القبلة والتأملات اليومية.',
    ur: 'عالمی اسلامی نماز کے اوقات AI سے چلنے والے روحانی ساتھی کے ساتھ۔ درست نماز کے اوقات، قبلہ کی سمت اور روزانہ کے تفکرات۔',
    hi: 'AI-संचालित आध्यात्मिक साथी के साथ वैश्विक इस्लामी नमाज़ के समय। सटीक नमाज़ के समय, क़िबला दिशा और दैनिक विचार।',
  };

  return {
    title: titles[locale] || titles.en,
    description: descriptions[locale] || descriptions.en,
    keywords: [
      'prayer times',
      'salah',
      'namaz',
      'islamic',
      'muslim',
      'qibla',
      'adhan',
      'azan',
      'fajr',
      'dhuhr',
      'asr',
      'maghrib',
      'isha',
    ],
    alternates: {
      languages: {
        en: '/en',
        ar: '/ar',
        ur: '/ur',
        hi: '/hi',
      },
    },
    openGraph: {
      title: titles[locale] || titles.en,
      description: descriptions[locale] || descriptions.en,
      type: 'website',
      locale: locale,
    },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  // Validate locale
  if (!locales.includes(locale)) {
    notFound();
  }

  const dir = getDirection(locale);
  const isRTL = dir === 'rtl';

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${amiri.variable}`}
      suppressHydrationWarning
    >
      <body
        className={`min-h-screen bg-islamic-pattern font-sans antialiased ${
          isRTL ? 'font-arabic' : ''
        }`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
