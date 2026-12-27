'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { portfolioConfig } from '@/config/portfolio.config'

const Giscus = dynamic(() => import('@giscus/react'), { ssr: false })

export function Comments() {
  const [enabled, setEnabled] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'slow'>('loading')
  const config = portfolioConfig.giscus

  // The comment box reports its size once it has loaded. Until then the page says what is happening.
  useEffect(() => {
    if (!enabled) return
    const onMessage = (event: MessageEvent) => { if (event.origin === 'https://giscus.app') setState('ready') }
    window.addEventListener('message', onMessage)
    const timer = window.setTimeout(() => setState((now) => now === 'loading' ? 'slow' : now), 10_000)
    return () => { window.removeEventListener('message', onMessage); window.clearTimeout(timer) }
  }, [enabled])

  return (
    <section className="comments">
      <h2>Discussion</h2>
      <p>Comments are hosted on GitHub Discussions. Sign in with GitHub to write a note.</p>
      {!enabled ? <button type="button" onClick={() => setEnabled(true)}>Load comments from GitHub</button> : <>
        {state !== 'ready' && (
          <p role="status">
            {state === 'loading' ? 'Loading the comment box from GitHub…' : <>The comment box did not load. You can <a href={`https://github.com/${config.repo}/discussions`} target="_blank" rel="noreferrer" data-no-transition>write on GitHub</a> instead.</>}
          </p>
        )}
        <Giscus repo={config.repo as `${string}/${string}`} repoId={config.repoId} category={config.category} categoryId={config.categoryId} mapping="pathname" strict="1" reactionsEnabled="1" emitMetadata="0" inputPosition="top" theme="light" lang="en" loading="lazy" />
      </>}
    </section>
  )
}
