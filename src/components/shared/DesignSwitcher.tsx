'use client'

import { DESIGN_OPTIONS, useDesign, type PortfolioDesign } from './DesignProvider'

interface DesignSwitcherProps {
  variant?: 'cinematic' | 'grid' | 'editorial'
  compact?: boolean
}

export function DesignSwitcher({ variant, compact = false }: DesignSwitcherProps) {
  const { design, setDesign } = useDesign()
  const activeVariant = variant ?? design

  return (
    <div
      className={`design-switcher design-switcher--${activeVariant} ${compact ? 'is-compact' : ''}`}
      role="group"
      aria-label="Portfolio design style"
    >
      {DESIGN_OPTIONS.map((option) => {
        const active = design === option.id
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            title={`${option.label}: ${option.description}`}
            onClick={() => setDesign(option.id as PortfolioDesign)}
            className={`design-switcher__btn ${active ? 'is-active' : ''}`}
            data-design-option={option.id}
            data-cursor="link"
          >
            <span
              className="design-switcher__swatch"
              style={{ backgroundColor: option.swatch }}
              aria-hidden="true"
            />
            <span>{compact ? option.shortLabel : option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
