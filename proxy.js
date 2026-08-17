import { NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/login', '/signup'];

// Checagem leve (só existência do cookie) porque o middleware roda em Edge runtime,
// onde não é garantido que o client SQLite (especialmente em modo arquivo local)
// funcione. A validação de verdade contra o banco acontece em app/page.jsx.
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const hasSessionCookie = Boolean(request.cookies.get('session')?.value);

  if (!isPublic && !hasSessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.svg|icons.svg).*)'],
};
