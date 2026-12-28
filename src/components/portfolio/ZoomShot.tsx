'use client'

import { useRef, type ComponentProps } from 'react'
import { Maximize2, X } from 'lucide-react'
import { ProjectShot } from '@/components/portfolio/ProjectShot'

/** A project picture that opens larger when clicked. On a phone the large picture can be moved sideways. */
export function ZoomShot(props: ComponentProps<typeof ProjectShot>) {
  const viewer = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="shot-open" aria-label={`Enlarge picture: ${props.alt}`} onClick={() => viewer.current?.showModal()}>
        <ProjectShot {...props} />
        <span className="shot-open__icon"><Maximize2 size={16} aria-hidden="true" /></span>
      </button>
      <dialog ref={viewer} className="shot-view" aria-label={props.alt} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <div className="shot-view__bar">
          <p>{props.alt}</p>
          <button type="button" onClick={() => viewer.current?.close()}><X size={18} aria-hidden="true" /> Close</button>
        </div>
        {/* tabIndex lets keyboard users scroll the picture with the arrow keys */}
        <div className="shot-view__area" tabIndex={0} role="group" aria-label="Large picture">
          <ProjectShot id={props.id} src={props.src} alt={props.alt} sizes="(max-width: 1000px) 1000px, 96vw" />
        </div>
      </dialog>
    </>
  )
}
