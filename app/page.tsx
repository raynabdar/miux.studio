import HomeContent from '@/components/home-content'
import { getPricingPlans, getTestimonials } from '@/lib/cms/queries'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Miux Studio',
  description:
    'Miux Studio is a design and engineering studio in Dhaka, Bangladesh, building brand identities, websites, and digital products for teams across APAC and the UAE.',
  path: '/',
})

export default async function HomePage() {
  const [plans, testimonials] = await Promise.all([getPricingPlans(), getTestimonials()])
  return <HomeContent plans={plans} testimonials={testimonials} />
}
