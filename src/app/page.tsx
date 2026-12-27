import { unstable_cache } from 'next/cache'
import { EditorialIndexPortfolio } from '@/components/portfolio/designs/EditorialIndexPortfolio'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { isSiteUp, pickCompanyLinks } from '@/lib/site-status'

// Checked at most every 30 minutes, so visitors do not wait for another company's site.
const checkSite = unstable_cache((url: string) => isSiteUp(url), ['company-site-status'], { revalidate: 1800 })

export default async function Home() {
  const { experiences } = await getPublishedPortfolio()
  return <EditorialIndexPortfolio companyLinks={await pickCompanyLinks(experiences, checkSite)} />
}
