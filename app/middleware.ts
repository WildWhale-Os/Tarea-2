import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtDecode } from 'jwt-decode'
import type { ITokenPayload } from '@/store/interfaces/auth.interface'

const PUBLIC_ROUTES = ['/', '/login']
const ADMIN_ROUTES = ['/admin']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))) {
    return NextResponse.next()
  }

  const tokenCookie = request.cookies.get('access_token')?.value

  if (!tokenCookie) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const decoded = jwtDecode<ITokenPayload>(tokenCookie)
    const isExpired = decoded.exp * 1000 < Date.now()

    if (isExpired) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    if (ADMIN_ROUTES.some((route) => pathname.startsWith(route))) {
      if (decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }

    return NextResponse.next()
  } catch {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/).*)'],
}
