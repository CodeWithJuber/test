import { NextRequest, NextResponse } from 'next/server';

export const locales = ['en', 'ar', 'ur', 'hi'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

// RTL locales
export const rtlLocales: Locale[] = ['ar', 'ur'];

function getLocaleFromPath(pathname: string): Locale | null {
  const segments = pathname.split('/');
  const potentialLocale = segments[1];

  if (locales.includes(potentialLocale as Locale)) {
    return potentialLocale as Locale;
  }

  return null;
}

function getPreferredLocale(request: NextRequest): Locale {
  // Check cookie first
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (localeCookie && locales.includes(localeCookie as Locale)) {
    return localeCookie as Locale;
  }

  // Check Accept-Language header
  const acceptLanguage = request.headers.get('Accept-Language');
  if (acceptLanguage) {
    const languages = acceptLanguage
      .split(',')
      .map((lang) => {
        const [code, priority = 'q=1'] = lang.trim().split(';');
        const q = parseFloat(priority.replace('q=', '')) || 1;
        return { code: code.split('-')[0].toLowerCase(), q };
      })
      .sort((a, b) => b.q - a.q);

    for (const { code } of languages) {
      if (locales.includes(code as Locale)) {
        return code as Locale;
      }
    }
  }

  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next();
  }

  // Check if locale is already in path
  const pathLocale = getLocaleFromPath(pathname);

  if (pathLocale) {
    // Locale is in path, set cookie and continue
    const response = NextResponse.next();
    response.cookies.set('NEXT_LOCALE', pathLocale, {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      sameSite: 'lax',
    });
    return response;
  }

  // No locale in path, redirect to preferred locale
  const preferredLocale = getPreferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale}${pathname}`;

  const response = NextResponse.redirect(url);
  response.cookies.set('NEXT_LOCALE', preferredLocale, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });

  return response;
}

export const config = {
  matcher: [
    // Match root path
    '/',
    // Match all paths except static files
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
