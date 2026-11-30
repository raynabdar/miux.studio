import { ClerkProvider } from '@clerk/nextjs'
import { Footer, Navbar } from '@/components/site-shell'

// Clerk loads only inside the portal/auth route group — the marketing site
// must not ship Clerk JS. Keep this layout dynamic so builds never prerender
// Clerk components without keys.
export const dynamic = 'force-dynamic'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const content = (
    <div className="flex min-h-screen flex-col bg-[#F6F5F0] text-[#141414]">
      <Navbar />
      <div className="flex-1 pt-20">{children}</div>
      <Footer />
    </div>
  )

  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return content
  }

  return <ClerkProvider>{content}</ClerkProvider>
}
