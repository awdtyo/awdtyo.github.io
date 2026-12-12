// @ts-nocheck
'use client'

// GlassSubnav — a shared sticky sub-navigation for case study pages
// Uses the same GlassLayer pattern as the homepage navbar
// COPY VERBATIM from liquid-glass patterns

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUp, ArrowUpRight, Code } from 'lucide-react'
import { GlassLayer, GlassButton, type GlassMaterial } from '../../liquid-glass'

export interface SubnavSection {
  id: string
  label: string
}

export interface GlassSubnavProps {
  sections: SubnavSection[]
  projectsUrl: string
  repoUrl: string
  liveUrl?: string
  repoLabel?: string
  liveLabel?: string
  accentColor?: string // CSS variable or color for accent
  className?: string
}

const defaultGetActiveSection = (sections: SubnavSection[]): string => {
  let active = sections[0].id
  for (const section of sections) {
    const element = document.getElementById(section.id)
    if (element && element.getBoundingClientRect().top <= 148) {
      active = section.id
    }
  }
  const documentHeight = document.documentElement.scrollHeight
  if (window.scrollY + window.innerHeight >= documentHeight - 2) {
    active = sections[sections.length - 1].id
  }
  return active
}

export function GlassSubnav({
  sections,
  projectsUrl,
  repoUrl,
  liveUrl,
  repoLabel = 'Repository',
  liveLabel = 'Live app',
  accentColor = 'var(--color-accent)',
  className = '',
}: GlassSubnavProps) {
  const [active, setActive] = useState(sections[0].id)
  const progressRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | null>(null)

  useEffect(() => {
    const update = () => {
      frameRef.current = null

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }

      const next = defaultGetActiveSection(sections)
      setActive((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (frameRef.current !== null) return
      frameRef.current = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current)
      }
    }
  }, [sections])

  return (
    <div className={`cs-subnav ${className}`}>
      <div className="cs-subnav-inner cs-container">
        <GlassButton
          asChild
          material="clear"
          size="sm"
          className="cs-subnav-back"
        >
          <a href={projectsUrl}>
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            <span>Projects</span>
          </a>
        </GlassButton>

        <nav className="cs-subnav-sections" aria-label="Case study sections">
          <ul>
            {sections.map((section) => {
              const isActive = active === section.id
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    {section.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        {liveUrl && (
          <GlassButton
            asChild
            material="clear"
            size="sm"
            className="cs-subnav-action"
          >
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open the ${liveLabel}`}
            >
              <span>{liveLabel}</span>
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </a>
          </GlassButton>
        )}

        <GlassButton
          asChild
          material="clear"
          size="sm"
          className="cs-subnav-action cs-subnav-action--repo"
        >
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open the ${repoLabel} on GitHub`}
          >
            <Code size={18} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">{repoLabel}</span>
          </a>
        </GlassButton>

        <GlassButton
          asChild
          material="clear"
          size="sm"
          className="cs-subnav-top"
        >
          <a href="#top" aria-label="Back to top" title="Back to top">
            <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
          </a>
        </GlassButton>
      </div>
      <div className="cs-progress" aria-hidden="true">
        <div ref={progressRef} className="cs-progress-bar" style={{ background: `linear-gradient(90deg, ${accentColor}, var(--color-accent))` }} />
      </div>
    </div>
  )
}

export default GlassSubnav