export type CheckRun = { passed: boolean; url: string }

const RUNS = 'https://api.github.com/repos/gokulsenthilkumar3/Portfolio/actions/workflows/checks.yml/runs?branch=main&status=completed&per_page=1'

/** The newest finished run of this site's checks, or null when GitHub cannot be reached. */
export async function getLatestCheckRun(fetchImpl: typeof fetch = fetch): Promise<CheckRun | null> {
  try {
    const response = await fetchImpl(RUNS, { signal: AbortSignal.timeout(3000), cache: 'no-store' })
    if (!response.ok) return null
    const run = (await response.json()).workflow_runs?.[0]
    return run?.html_url ? { passed: run.conclusion === 'success', url: run.html_url } : null
  } catch { return null }
}
