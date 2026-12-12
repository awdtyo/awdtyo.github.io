// @ts-nocheck
'use client'

// GlassHero — shared hero section for case study pages
// Uses GlassCard and GlassButton from the liquid-glass system

import { ArrowLeft, ArrowUpRight, Code, TriangleAlert, Cpu, FileText, ScanLine, ArrowDown, ExternalLink } from 'lucide-react'
import type { ReactNode } from 'react'
import { GlassCard, GlassButton, type GlassMaterial } from '../../liquid-glass'

export interface HeroFact {
  label: string
  value: string
  note: string
}

export interface HeroAction {
  label: string
  href: string
  variant: 'primary' | 'ghost'
  icon?: ReactNode
  external?: boolean
  scrollTo?: string
}

export interface GlassHeroProps {
  eyebrow: string
  status?: string
  title: string
  titleAccent?: string
  lede: string
  actions: HeroAction[]
  meta?: Array<{ label: string; value: string }>
  facts?: HeroFact[]
  visual?: ReactNode
  visualClassName?: string
  accentColor?: string
  className?: string
}

export function GlassHero({
  eyebrow,
  status,
  title,
  titleAccent,
  lede,
  actions,
  meta,
  facts,
  visual,
  visualClassName,
  accentColor = 'var(--color-accent)',
  className = '',
}: GlassHeroProps) {
  return (
    <div className={`cs-hero-wrapper ${className}`}>
      <header className="cs-hero">
        <div className="cs-container cs-hero-inner">
          <div className="cs-hero-copy">
            <div className="cs-hero-eyebrow-row">
              <span className="cs-eyebrow">{eyebrow}</span>
              {status && (
                <span className="cs-hero-status">
                  <span className="cs-status-dot" aria-hidden="true" />
                  {status}
                </span>
              )}
            </div>

            <h1 id="cs-title" className="cs-hero-title">
              {title}
              {titleAccent && <span>{titleAccent}</span>}
            </h1>

            <p className="cs-hero-lede">{lede}</p>

            <div className="cs-hero-actions">
              {actions.map((action, index) => (
                <GlassButton
                  key={action.href}
                  asChild
                  material={action.variant === 'primary' ? 'tinted' : 'clear'}
                  size="md"
                  className={`cs-btn cs-btn--${action.variant}`}
                  icon={action.icon}
                >
                  <a
                    href={action.href}
                    target={action.external ? '_blank' : undefined}
                    rel={action.external ? 'noopener noreferrer' : undefined}
                    onClick={action.scrollTo ? (e: React.MouseEvent) => {
                      e.preventDefault()
                      document.getElementById(action.scrollTo?.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' })
                    } : undefined}
                  >
                    {action.label}
                    {action.icon && !action.scrollTo && <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />}
                    {action.scrollTo && <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />}
                  </a>
                </GlassButton>
              ))}
            </div>

            {meta && (
              <dl className="cs-hero-meta">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {visual && (
            <div className={`cs-hero-visual ${visualClassName || ''}`}>
              <GlassCard className="cs-hero-panel" material="clear">
                {visual}
              </GlassCard>
            </div>
          )}
        </div>
      </header>

      {facts && facts.length > 0 && (
        <div className="cs-container cs-hero-facts-wrap">
          <div className="cs-facts-head">
            <span className="cs-kicker">Project facts</span>
            <span className="cs-facts-note">
              Verified from the repository's tracked artifacts
            </span>
          </div>
          <dl className="cs-facts-grid">
            {facts.map((fact) => (
              <div className="cs-fact" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  <strong>{fact.value}</strong>
                  <span>{fact.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}

export default GlassHero