import Image from 'next/image'

/** Background colour behind each project's screen. Projects not listed use sand. */
const TONES: Record<string, string> = {
  evergreen: 'sage', ultimate: 'sand', nexora: 'clay', lang: 'slate', agroos: 'olive', forgeos: 'slate', verilexai: 'rose',
  findthemnow: 'clay', velo: 'sage', os: 'rose', tradebridge: 'sand', ecoloop: 'olive', portfolio: 'clay',
}

type Props = {
  id: string
  title: string
  src: string
  alt: string
  sizes: string
  /** The card view shows a closer crop that runs off the edge. */
  crop?: boolean
  priority?: boolean
}

export function ProjectShot({ id, title, src, alt, sizes, crop, priority }: Props) {
  return (
    <span className="shot" data-tone={TONES[id] ?? 'sand'} data-crop={crop || undefined}>
      <span className="shot__window">
        <span className="shot__bar" aria-hidden="true">{title}</span>
        <Image src={src} alt={alt} width={1600} height={1000} sizes={sizes} priority={priority} />
      </span>
    </span>
  )
}
