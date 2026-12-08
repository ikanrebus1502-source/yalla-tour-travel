import { NextResponse, type NextRequest } from 'next/server';
import { REFERRAL_COOKIE_DAYS } from '@yalla/core';

async function decodeEdgeSession(token: string | undefined): Promise<{ role: string; exp: number } | null> {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  try {
    const secret = process.env.AUTH_SECRET || 'dev-only-yalla-secret-change-in-production-32chars';
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const mac = await crypto.subtle.sign('HMAC', key, enc.encode(body));
    const expected = btoa(String.fromCharCode(...new Uint8Array(mac)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    if (sig !== expected) return null;

    const json = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
    const parsed = JSON.parse(json) as { role: string; exp: number };
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const response = NextResponse.next();

  // 1. PRD 5.1: Tangkap ?ref=KODEAGEN ke HTTP-only cookie 30 hari
  const ref = searchParams.get('ref');
  if (ref && /^[A-Za-z0-9_-]{3,24}$/.test(ref)) {
    response.cookies.set('yalla_ref', ref.toUpperCase(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: REFERRAL_COOKIE_DAYS * 24 * 60 * 60,
      path: '/',
    });
  }

  // 2. PRD 3 & 5.7: RBAC Route Guards
  const needsAuth =
    pathname.startsWith('/portal') ||
    pathname.startsWith('/agen') ||
    pathname.startsWith('/ops');

  if (needsAuth) {
    const session = await decodeEdgeSession(request.cookies.get('yalla_session')?.value);
    if (!session) {
      const loginUrl = new URL('/masuk', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = session.role;
    if (pathname.startsWith('/ops/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/ops', request.url));
    }
    if (pathname.startsWith('/ops') && role !== 'CS' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    if (pathname.startsWith('/agen') && role !== 'AGEN' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
    if (pathname.startsWith('/portal') && role !== 'JEMAAH' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth).*)'],
};
