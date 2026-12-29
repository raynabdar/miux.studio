export type TestimonialItem = {
  id: string
  quote: string
  name: string
  handle: string
  role: string
  company: string
  website: string
  profileUrl: string
  projectSlug?: string
  avatar?: { src: string; alt: string }
}

/** Placeholder endorsements with invented people and companies. */
export const testimonials: TestimonialItem[] = [
  {
    id: '1',
    quote:
      'They rebuilt our marketing site with a clearer brand system. The pages feel calmer, and our team can update copy without waiting on a developer.',
    name: 'Liora Venn',
    handle: '',
    role: 'Founder',
    company: 'Northline Atelier',
    website: '',
    profileUrl: '',
  },
  {
    id: '2',
    quote:
      'The small automation they set up now routes new enquiries and drafts the first reply. It saves us a few hours each week, which is exactly what we needed.',
    name: 'Mateo Quill',
    handle: '',
    role: 'Operations lead',
    company: 'Kitewell Labs',
    website: '',
    profileUrl: '',
  },
  {
    id: '3',
    quote:
      'Our product walkthrough used to confuse new users. MIUX STUDIO tightened the layout and the onboarding copy, and support questions dropped soon after launch.',
    name: 'Priya Calder',
    handle: '',
    role: 'Product lead',
    company: 'Oak & Ember Co',
    website: '',
    profileUrl: '',
  },
  {
    id: '4',
    quote:
      'They added a modest AI helper inside the tools we already use. It is not flashy, but the team actually opens it when drafting client notes.',
    name: 'Elias Wren',
    handle: '',
    role: 'Studio director',
    company: 'Sable Circuit',
    website: '',
    profileUrl: '',
  },
]
