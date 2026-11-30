import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

export const LOCAL_SESSION_COOKIE = 'miux_local_session'
export const LOCAL_ACCOUNTS_COOKIE = 'miux_local_accounts'
export const LOCAL_FOUNDER_ID = 'local_founder_raynabdar'

const ADMIN_EMAIL = 'raynabdar@gmail.com'
const ADMIN_PASSWORD = '12345'
const DEMO_CLIENT_EMAIL = 'demo@miux.studio'
const DEMO_CLIENT_PASSWORD = '12345'

export type LocalRole = 'founder' | 'client' | 'team_member'

export interface LocalSession {
  userId: string
  email: string
  fullName: string
  role: LocalRole
}

interface StoredDummyAccount {
  email: string
  password: string
  fullName: string
  role: LocalRole
}

const memoryAccounts = new Map<string, StoredDummyAccount>([
  [
    ADMIN_EMAIL,
    {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      fullName: 'Raynabdar',
      role: 'founder',
    },
  ],
  [
    DEMO_CLIENT_EMAIL,
    {
      email: DEMO_CLIENT_EMAIL,
      password: DEMO_CLIENT_PASSWORD,
      fullName: 'Demo Client',
      role: 'client',
    },
  ],
])

function secret(): string {
  return (
    process.env.LOCAL_AUTH_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    'miux-studio-local-session-secret'
  )
}

function sign(payloadB64: string): string {
  return createHmac('sha256', secret()).update(payloadB64).digest('base64url')
}

function encodeToken<T>(data: T): string {
  const payload = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
  const sig = sign(payload)
  return `${payload}.${sig}`
}

function decodeToken<T>(token: string | undefined): T | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payload, sig] = parts
  const expected = sign(payload)
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

export async function getLocalSession(): Promise<LocalSession | null> {
  try {
    const store = await cookies()
    const raw = store.get(LOCAL_SESSION_COOKIE)?.value
    const decoded = decodeToken<LocalSession>(raw)
    if (!decoded || !decoded.userId || !decoded.email || !decoded.role) return null
    return decoded
  } catch {
    return null
  }
}

async function readDummyAccounts(): Promise<StoredDummyAccount[]> {
  try {
    const store = await cookies()
    const raw = store.get(LOCAL_ACCOUNTS_COOKIE)?.value
    const parsed = decodeToken<StoredDummyAccount[]>(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function setLocalSessionCookie(session: LocalSession): Promise<void> {
  const store = await cookies()
  store.set(LOCAL_SESSION_COOKIE, encodeToken(session), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export async function clearLocalSession(): Promise<void> {
  const store = await cookies()
  store.delete(LOCAL_SESSION_COOKIE)
}

export async function signInLocalAccount(
  rawEmail: string,
  password: string
): Promise<LocalSession | null> {
  const email = rawEmail.trim().toLowerCase()
  if (!email || !password) return null

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const session: LocalSession = {
      userId: LOCAL_FOUNDER_ID,
      email: ADMIN_EMAIL,
      fullName: 'Raynabdar',
      role: 'founder',
    }
    await setLocalSessionCookie(session)
    return session
  }

  const fromCookie = await readDummyAccounts()
  const matched =
    fromCookie.find((a) => a.email === email && a.password === password) ??
    (() => {
      const mem = memoryAccounts.get(email)
      return mem && mem.password === password ? mem : undefined
    })()

  if (!matched) return null

  const session: LocalSession = {
    userId:
      matched.role === 'founder'
        ? LOCAL_FOUNDER_ID
        : `local_dummy_${Buffer.from(email).toString('hex').slice(0, 16)}`,
    email: matched.email,
    fullName: matched.fullName,
    role: matched.role,
  }
  await setLocalSessionCookie(session)
  return session
}

export async function registerDummyAccount(input: {
  email: string
  password: string
  fullName?: string
}): Promise<LocalSession> {
  const email = input.email.trim().toLowerCase()
  const password = input.password
  const isAdmin = email === ADMIN_EMAIL
  const fullName =
    input.fullName?.trim() ||
    (isAdmin ? 'Raynabdar' : email.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Client')
  const role: LocalRole = isAdmin ? 'founder' : 'client'

  const account: StoredDummyAccount = { email, password, fullName, role }
  memoryAccounts.set(email, account)

  const existing = await readDummyAccounts()
  const updated = [account, ...existing.filter((a) => a.email !== email)].slice(0, 20)

  const store = await cookies()
  store.set(LOCAL_ACCOUNTS_COOKIE, encodeToken(updated), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })

  const session: LocalSession = {
    userId: isAdmin
      ? LOCAL_FOUNDER_ID
      : `local_dummy_${Buffer.from(email).toString('hex').slice(0, 16)}`,
    email,
    fullName,
    role,
  }
  await setLocalSessionCookie(session)
  return session
}
