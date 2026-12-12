// @ts-nocheck
'use client'

// GlassCards — shared card components for case study pages
// Uses GlassCard from the liquid-glass system with consistent styling

import type { ReactNode } from 'react'
import { GlassCard, GlassButton, type GlassMaterial } from '../../liquid-glass'

export interface GlassFactCardProps {
  label: string
  value: ReactNode
  note?: string
  className?: string
}

export function GlassFactCard({ label, value, note, className = '' }: GlassFactCardProps) {
  return (
    <GlassCard className={`cs-fact ${className}`} material="clear">
      <dt>{label}</dt>
      <dd>
        <strong>{value}</strong>
        {note && <span>{note}</span>}
      </dd>
    </GlassCard>
  )
}

export interface GlassSpecCardProps {
  title: string
  tag?: string
  children: ReactNode
  className?: string
}

export function GlassSpecCard({ title, tag, children, className = '' }: GlassSpecCardProps) {
  return (
    <GlassCard className={`cs-spec-card ${className}`} material="clear">
      <div className="cs-spec-head">
        <span className="cs-kicker">Training record</span>
        {tag && <span className="cs-spec-tag">{tag}</span>}
      </div>
      <dl className="cs-spec-list">
        {children}
      </dl>
    </GlassCard>
  )
}

export interface GlassOutcomeCardProps {
  badge: string
  badgeTone: 'detected' | 'partial' | 'missed' | 'blocked' | 'good' | 'bad'
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export function GlassOutcomeCard({
  badge,
  badgeTone,
  title,
  subtitle,
  children,
  className = '',
}: GlassOutcomeCardProps) {
  return (
    <GlassCard className={`cs-outcome cs-outcome--${badgeTone} ${className}`} material="clear">
      <div className="cs-outcome-head">
        <span className="cs-outcome-badge cs-outcome-badge--${badgeTone}">{badge}</span>
        <div>
          <h3>{title}</h3>
          {subtitle && <span>{subtitle}</span>}
        </div>
      </div>
      {children}
    </GlassCard>
  )
}

export interface GlassTimelineCardProps {
  phase: string
  title: string
  status: string
  statusTone: 'validated' | 'rejected' | 'blocked' | 'stub' | 'incomplete'
  meta: string
  body: string
  className?: string
}

export function GlassTimelineCard({
  phase,
  title,
  status,
  statusTone,
  meta,
  body,
  className = '',
}: GlassTimelineCardProps) {
  return (
    <GlassCard className={`cs-timeline-card cs-timeline-card--${statusTone} ${className}`} material="clear">
      <div className="cs-timeline-head">
        <div>
          <span className="cs-timeline-phase">{phase}</span>
          <h3>{title}</h3>
        </div>
        <span className={`cs-status cs-status--${statusTone}`}>{status}</span>
      </div>
      <p className="cs-timeline-meta">{meta}</p>
      <p className="cs-timeline-body">{body}</p>
    </GlassCard>
  )
}

export interface GlassModeCardProps {
  tone: 'veg' | 'amber' | 'water' | 'rust' | 'cyan' | 'accent'
  shorthand?: string
  images?: string
  title: string
  description: string
  codes?: string[]
  className?: string
}

export function GlassModeCard({
  tone,
  shorthand,
  images,
  title,
  description,
  codes,
  className = '',
}: GlassModeCardProps) {
  const toneColors: Record<string, string> = {
    veg: 'var(--sq-veg)',
    amber: 'var(--sq-amber)',
    water: 'var(--sq-water)',
    rust: 'var(--sq-rust)',
    cyan: 'var(--td-cyan)',
    accent: 'var(--color-accent)',
  }
  const color = toneColors[tone] || 'var(--color-accent)'

  return (
    <GlassCard
      className={`cs-mode-card ${className}`}
      material="clear"
      style={{ '--tone': color } as React.CSSProperties}
    >
      <div className="cs-mode-card-head">
        {shorthand && <span className="cs-mode-card-shorthand">{shorthand}</span>}
        {images && <span className="cs-mode-card-images">{images}</span>}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {codes && codes.length > 0 && (
        <div className="cs-mode-card-codes">
          {codes.map((code) => (
            <code key={code}>{code}</code>
          ))}
        </div>
      )}
    </GlassCard>
  )
}

export interface GlassArchNodeProps {
  stage: string
  short: string
  badge?: ReactNode
  isSelected?: boolean
  isStub?: boolean
  onClick?: () => void
  className?: string
}

export function GlassArchNode({
  stage,
  short,
  badge,
  isSelected,
  isStub,
  onClick,
  className = '',
}: GlassArchNodeProps) {
  return (
    <GlassCard
      className={`cs-arch-node ${isSelected ? 'is-selected' : ''} ${isStub ? 'is-stub' : ''} ${className}`}
      material="clear"
      onClick={onClick}
    >
      <span className="cs-arch-node-stage">{stage}</span>
      <strong className="cs-arch-node-short">{short}</strong>
      {badge}
    </GlassCard>
  )
}

export interface GlassPanelProps {
  children: ReactNode
  className?: string
  bordered?: boolean
}

export function GlassPanel({ children, className = '', bordered = true }: GlassPanelProps) {
  return (
    <GlassCard className={`cs-panel ${bordered ? 'cs-panel--bordered' : ''} ${className}`} material="clear">
      {children}
    </GlassCard>
  )
}

export interface GlassGridProps {
  children: ReactNode
  columns?: number
  className?: string
}

export function GlassGrid({ children, columns = 3, className = '' }: GlassGridProps) {
  return (
    <GlassCard
      className={`cs-grid cs-grid--${columns} ${className}`}
      material="clear"
      style={{ '--grid-columns': columns } as React.CSSProperties}
    >
      {children}
    </GlassCard>
  )
}

export default GlassFactCard