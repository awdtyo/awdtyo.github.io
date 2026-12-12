import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Code } from "lucide-react";
import {
  caseStudySections,
  PROJECTS_URL,
  REPO_URL,
  type CaseStudySectionId,
} from "../content";

function getActiveSection(): CaseStudySectionId {
  let active: CaseStudySectionId = caseStudySections[0].id;

  for (const section of caseStudySections) {
    const element = document.getElementById(section.id);
    if (element && element.getBoundingClientRect().top <= 148) {
      active = section.id;
    }
  }

  const documentHeight = document.documentElement.scrollHeight;
  if (window.scrollY + window.innerHeight >= documentHeight - 2) {
    active = caseStudySections[caseStudySections.length - 1].id;
  }

  return active;
}

export function ProjectNav() {
  const [active, setActive] = useState<CaseStudySectionId>(
    caseStudySections[0].id,
  );
  const progressRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      frameRef.current = null;

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const next = getActiveSection();
      setActive((current) => (current === next ? current : next));
    };

    const schedule = () => {
      if (frameRef.current !== null) return;
      frameRef.current = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return (
    <div className="mk-subnav">
      <div className="mk-subnav-inner mk-container">
        <a className="mk-subnav-back" href={PROJECTS_URL}>
          <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
          <span>Projects</span>
        </a>

        <nav className="mk-subnav-sections" aria-label="Case study sections">
          <ul>
            {caseStudySections.map((section) => {
              const isActive = active === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={isActive ? "is-active" : undefined}
                    aria-current={isActive ? "location" : undefined}
                  >
                    {section.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <a
          className="btn btn--icon mk-subnav-action"
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the MoonKnight repository on GitHub"
        >
          <Code size={18} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Repository</span>
        </a>

        <a
          className="btn btn--icon mk-subnav-top"
          href="#top"
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
        </a>
      </div>
      <div className="mk-progress" aria-hidden="true">
        <div ref={progressRef} className="mk-progress-bar" />
      </div>
    </div>
  );
}
