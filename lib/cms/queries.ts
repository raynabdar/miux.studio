import {
  DEFAULT_PLANS,
  DEFAULT_POSTS,
  DEFAULT_SITE_CONTACT,
  DEFAULT_SOCIAL,
  DEFAULT_STARTUPS,
  DEFAULT_TESTIMONIALS,
  type PublicPlan,
  type PublicPost,
  type PublicStartup,
  type PublicTestimonial,
  type SiteContact,
  type SocialEntry,
} from './defaults'

export type ActiveDiscount = {
  id: string
  title: string
  message: string
  amount: string
  endsAt: Date
}

export async function getSiteContact(): Promise<SiteContact> {
  return DEFAULT_SITE_CONTACT
}

export async function getSocialLinks(): Promise<SocialEntry[]> {
  return DEFAULT_SOCIAL
}

export async function getStartups(): Promise<PublicStartup[]> {
  return DEFAULT_STARTUPS
}

export async function getTestimonials(): Promise<PublicTestimonial[]> {
  return DEFAULT_TESTIMONIALS
}

export async function getPricingPlans(): Promise<PublicPlan[]> {
  return DEFAULT_PLANS
}

export async function getActiveDiscount(): Promise<ActiveDiscount | null> {
  return null
}

export async function getPublishedPosts(): Promise<PublicPost[]> {
  return DEFAULT_POSTS
}

export async function getPostBySlug(slug: string): Promise<PublicPost | null> {
  return DEFAULT_POSTS.find((post) => post.slug === slug) ?? null
}

export type PublicContent = {
  site: SiteContact
  social: SocialEntry[]
  plans: PublicPlan[]
  testimonials: PublicTestimonial[]
  discount: ActiveDiscount | null
}

export async function getPublicContent(): Promise<PublicContent> {
  return {
    site: DEFAULT_SITE_CONTACT,
    social: DEFAULT_SOCIAL,
    plans: DEFAULT_PLANS,
    testimonials: DEFAULT_TESTIMONIALS,
    discount: null,
  }
}
