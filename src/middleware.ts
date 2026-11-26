import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const ssoToken = request.cookies.get('sso_session_token')?.value
  const { pathname } = request.nextUrl

  const hostname = request.nextUrl.hostname
  const isDev = hostname === 'localhost' || hostname === '127.0.0.1'
  const ssoLoginUrl = isDev ? 'http://localhost:3000/login' : 'https://sso.deahub.dev/login'

  // If not logged in and trying to access dashboard, redirect to SSO portal
  if (!ssoToken && pathname.startsWith('/dashboard')) {
    const redirectUrl = new URL(ssoLoginUrl)
    redirectUrl.searchParams.set('callbackUrl', request.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect legacy /portal or /login page to central SSO
  if (pathname === '/portal' || pathname === '/login') {
    return NextResponse.redirect(new URL(ssoLoginUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/portal', '/login'],
}
