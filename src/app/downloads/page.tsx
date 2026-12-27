import Link from 'next/link'
import type { Metadata } from 'next'
import { EditorialPage, EditorialPageSection } from '@/components/portfolio/designs/EditorialPage'
import { getPublishedPortfolio } from '@/lib/server/portfolio'
import { downloadableProjects, readPublicRelease } from '@/lib/downloads'

export const metadata: Metadata = { title: 'Get the apps', description: 'The desktop apps I have built, which version is current and how to get each one.' }

export default async function DownloadsPage() {
  const { projects } = await getPublishedPortfolio()
  const apps = await Promise.all(downloadableProjects.map(async (app) => ({
    ...app, project: projects.find((project) => project.id === app.id), release: await readPublicRelease(app.repository),
  })))
  const canDownload = apps.some((app) => app.release.assets.length > 0)

  return (
    <EditorialPage name="Apps" title="Get the apps." lead={canDownload
      ? 'Desktop apps I have built. Download a published version below, or ask me for the others.'
      : 'Desktop apps I have built. There is no public download yet, so ask me for a build or a demo and I will help you set it up.'}>
      <section id="apps" className="ed-section ed-section--wide" aria-label="Apps">
        <ul className="ed-timeline">
          {apps.map(({ id, platform, version, access, project, release }) => project && (
            <li key={id}>
              <p className="ed-timeline__date">{platform}</p>
              <div>
                <h2><Link href={`/projects/${id}/`}>{project.title}</Link></h2>
                <p>{project.description}</p>
                <p>{release.assets.length ? `Version ${release.version} is ready to download.` : `${version} ${access}`}</p>
                {release.assets.map((asset) => (
                  <p key={asset.url} className="ed-timeline__file">
                    <a href={asset.url} data-no-transition>Download {asset.name}</a> ({asset.platform}, {(asset.bytes / 1024 / 1024).toFixed(1)} MB)
                    {asset.checksum && <code>{asset.checksum}</code>}
                  </p>
                ))}
              </div>
              <p className="ed-timeline__state">
                {project.links.github
                  ? <a href={project.links.github} target="_blank" rel="noreferrer" data-no-transition>Source code</a>
                  : <Link href="/#contact">Ask for {id === 'evergreen' ? 'a demo' : 'a build'}</Link>}
              </p>
            </li>
          ))}
        </ul>
      </section>
      {canDownload && (
        <EditorialPageSection id="install" title="How to install.">
          <ol className="ed-plain-list">
            <li>Download the file for your system.</li>
            <li>Check that its name and version match this page.</li>
            <li>Open it and follow the steps. If Windows warns about an unknown publisher, check the file before you continue.</li>
          </ol>
        </EditorialPageSection>
      )}
    </EditorialPage>
  )
}
