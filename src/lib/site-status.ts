type Job = { id: string; url?: string; fallbackUrl?: string }

/** True when the site answers with a normal page within three seconds. */
export async function isSiteUp(url: string, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    return (await fetchImpl(url, { signal: AbortSignal.timeout(3000), cache: 'no-store' })).ok
  } catch { return false }
}

/** The link for each job: its own site when that works, otherwise the fallback. */
export async function pickCompanyLinks(jobs: Job[], isUp: (url: string) => Promise<boolean>): Promise<Record<string, string>> {
  const links = await Promise.all(jobs.map(async ({ id, url, fallbackUrl }) => {
    if (!url || !fallbackUrl) return [id, url || fallbackUrl || '']
    return [id, await isUp(url) ? url : fallbackUrl]
  }))
  return Object.fromEntries(links.filter(([, link]) => link))
}
