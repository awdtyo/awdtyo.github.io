// @ts-nocheck
'use client'

// GlassSection — shared section wrapper for case study pages
// Provides consistent rail + body layout with scroll-margin for sticky nav

import type { ReactNode } from 'react'
import { GlassCard } from '../../liquid-glass'

export interface GlassSectionProps {
  id?: string
  index: string
  label: string
  children: ReactNode
  bordered?: boolean
  className?: string
  railColor?: string
  /** Custom class names for the inner elements (for case study specific styles) */
  containerClassName?: string
  railClassName?: string
  bodyClassName?: string
}

export function GlassSection({
  id,
  index,
  label,
  children,
  bordered = false,
  className = '',
  railColor = 'var(--color-accent)',
  containerClassName = 'cs-container cs-section-inner',
  railClassName = 'cs-rail',
  bodyClassName = 'cs-section-body',
}: GlassSectionProps) {
  return (
    <section
      id={id}
      className={`cs-section ${bordered ? 'cs-section--bordered' : ''} ${className}`}
      aria-labelledby={`${id}-title`}
    >
      <div className={containerClassName}>
        <div className={railClassName} style={{ color: railColor }} aria-hidden="true">
          <span className="cs-rail-index">{index}</span>
          <span className="cs-rail-label">{label}</span>
        </div>

        <div className={bodyClassName}>
          {children}
        </div>
      </div>
    </section>
  )
}

export interface GlassSubblockProps {
  children: ReactNode
  className?: string
}

export function GlassSubblock({ children, className = '' }: GlassSubblockProps) {
  return (
    <div className={`cs-subblock ${className}`}>
      {children}
    </div>
  )
}

export interface GlassProseSplitProps {
  main: ReactNode
  aside: ReactNode
  className?: string
}

export function GlassProseSplit({ main, aside, className = '' }: GlassProseSplitProps) {
  return (
    <div className={`cs-prose-split ${className}`}>
      <div className="cs-prose">{main}</div>
      <aside className="cs-callout">{aside}</aside>
    </div>
  )
}

export interface GlassCalloutProps {
  kicker: ReactNode
  children: ReactNode
  className?: string
}

export function GlassCallout({ kicker, children, className = '' }: GlassCalloutProps) {
  return (
    <div className={`cs-callout ${className}`}>
      <span className="cs-callout-kicker">{kicker}</span>
      <ul>{children}</ul>
    </div>
  )
}

export default GlassSection