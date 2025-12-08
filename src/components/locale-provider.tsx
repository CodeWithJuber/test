'use client';

import { useEffect } from 'react';

interface LocaleProviderProps {
  children: React.ReactNode;
  locale: string;
  dir: 'ltr' | 'rtl';
}

export function LocaleProvider({ children, locale, dir }: LocaleProviderProps) {
  useEffect(() => {
    // Set HTML attributes on mount
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return <>{children}</>;
}
