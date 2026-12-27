import Image from 'next/image'

/** These sit on the warm accent tint; every other project sits on sand, so the list has a rhythm. */
const CLAY = new Set(['ultimate', 'ecoloop', 'velo', 'os', 'nexora', 'findthemnow'])

/** EverGreen's own screen is very colourful, so it gets a softer, warmer grade. */
const SOFT = new Set(['evergreen'])

type Props = { id: string; src: string; alt: string; sizes: string; priority?: boolean }

export function ProjectShot({ id, src, alt, sizes, priority }: Props) {
  return (
    <span className="shot" data-tone={CLAY.has(id) ? 'clay' : undefined} data-grade={SOFT.has(id) ? 'soft' : undefined}>
      <span className="shot__window">
        <Image src={src} alt={alt} width={1600} height={1000} sizes={sizes} quality={90} priority={priority} />
      </span>
    </span>
  )
}
