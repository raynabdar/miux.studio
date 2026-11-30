import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'

const LOCAL_SESSION_COOKIE = 'miux_local_session'

// Protected portal routes that require authentication.
// All other routes (including unknown/404 paths) pass straight through so
// Next.js renders `app/not-found.tsx` instead of redirecting to `/sign-in`.
const isProtectedRoute = createRouteMatcher([
  '/admin(.*)',
  '/client',
  '/client/(.*)',
  '/team(.*)',
  '/founder(.*)',
  '/pending(.*)',
  '/continue(.*)',
])

const isClerkConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY)

type ProxyHandler = (
  request: NextRequest,
  event: NextFetchEvent
) => Promise<Response | void> | Response | void

// Built lazily so a deployment without Clerk keys still serves the marketing
// site instead of throwing on every request.
let clerkHandler: ProxyHandler | null = null

async function withClerk(request: NextRequest, event: NextFetchEvent) {
  clerkHandler ??= clerkMiddleware(async (auth, req) => {
    if (!isProtectedRoute(req)) return

    const { userId } = await auth()
    if (!userId) {
      const signInUrl = new URL('/sign-in', req.url)
      signInUrl.searchParams.set('redirect_url', req.url)
      return NextResponse.redirect(signInUrl)
    }
  }) as unknown as ProxyHandler

  try {
    return await clerkHandler(request, event)
  } catch (err) {
    console.error('[proxy] Clerk middleware error:', err)
    if (!isProtectedRoute(request)) {
      return NextResponse.next()
    }
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('redirect_url', request.url)
    return NextResponse.redirect(signInUrl)
  }
}

// Proxy adds the first cheap layer only. Every protected page/action re-checks
// the session and stored role server-side (see lib/auth/session.ts).
export default function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!isProtectedRoute(request)) {
    return NextResponse.next()
  }

  // Allow verified local/dummy session cookie through (re-verified server-side in lib/auth/session.ts)
  const localCookie = request.cookies.get(LOCAL_SESSION_COOKIE)?.value
  if (localCookie && localCookie.includes('.')) {
    return NextResponse.next()
  }

  if (isClerkConfigured()) {
    return withClerk(request, event)
  }

  const signInUrl = new URL('/sign-in', request.url)
  signInUrl.searchParams.set('redirect_url', request.url)
  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
