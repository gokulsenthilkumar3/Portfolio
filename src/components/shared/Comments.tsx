'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { portfolioConfig } from '@/config/portfolio.config'
const Giscus = dynamic(() => import('@giscus/react'), { ssr: false })
export function Comments({ guestbook = false }: { guestbook?: boolean }) {
 const [enabled, setEnabled] = useState(guestbook)
 const config = portfolioConfig.giscus
 return <section className={guestbook ? 'comments is-guestbook' : 'comments'}>
 {!guestbook && <><h2>Discussion</h2><p>Comments are hosted on GitHub Discussions. Sign in with GitHub to write a note.</p></>}
 {!enabled ? <button onClick={() => setEnabled(true)}>Load comments from GitHub</button> : <Giscus repo={config.repo as `${string}/${string}`} repoId={config.repoId} category={config.category} categoryId={config.categoryId} mapping="pathname" strict="1" reactionsEnabled="1" emitMetadata="0" inputPosition="top" theme="light" lang="en" loading="lazy" />}
 </section>
}
