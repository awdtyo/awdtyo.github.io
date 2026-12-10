import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  BriefcaseBusiness,
  FlaskConical,
  FolderKanban,
  Home,
  Mail,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { navigation } from "../data/links";
import "./Navbar.css";

const NAV_ICONS: Record<string, LucideIcon> = {
  "#home": Home,
  "#projects": FolderKanban,
  "#experience": BriefcaseBusiness,
  "#research": FlaskConical,
  "#contact": Mail,
};

/* The dock is compact, so the long destination keeps its full accessible
   name while using its shorter display name. */
const SHORT_LABELS: Record<string, string> = {
  "Research Interests": "Research",
};

const SECTION_IDS = navigation.map((item) => item.href.slice(1));
const ACTIVE_PROBE = 0.38;
const ANCHOR_GAP = 24;
const SCROLL_LOCK_MS = 1000;

function getActiveSection(): string {
  let active = SECTION_IDS[0];
  const probe = window.innerHeight * ACTIVE_PROBE;

  for (const id of SECTION_IDS) {
    const element = document.getElementById(id);
    if (!element) continue;
    if (element.getBoundingClientRect().top <= probe) {
      active = id;
    }
  }

  const documentHeight = document.documentElement.scrollHeight;
  if (window.scrollY + window.innerHeight >= documentHeight - 2) {
    active = SECTION_IDS[SECTION_IDS.length - 1];
  }

  return active;
}

export function Navbar() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [activeSection, setActiveSection] = useState(SECTION_IDS[0]);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollLockRef = useRef<{ id: string; until: number } | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const tickingRef = useRef(false);

  const updateActiveSection = useCallback(() => {
    const lock = scrollLockRef.current;
    if (lock && performance.now() < lock.until) return;
    if (lock) scrollLockRef.current = null;

    const next = getActiveSection();
    setActiveSection((current) => (current === next ? current : next));
  }, []);

  useEffect(() => {
    const scheduleUpdate = () => {
      if (tickingRef.current) return;
      tickingRef.current = true;
      frameRef.current = window.requestAnimationFrame(() => {
        tickingRef.current = false;
        updateActiveSection();
      });
    };

    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        setIsScrolling(false);
      }, 500);
      scheduleUpdate();
    };

    const handleResize = () => scheduleUpdate();
    const releaseLock = () => {
      scrollLockRef.current = null;
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("wheel", releaseLock, { passive: true });
    window.addEventListener("touchstart", releaseLock, { passive: true });
    window.addEventListener("keydown", releaseLock);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("wheel", releaseLock);
      window.removeEventListener("touchstart", releaseLock);
      window.removeEventListener("keydown", releaseLock);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [updateActiveSection]);

  const navigateToSection = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    event.preventDefault();
    const id = href.slice(1);
    const element = document.getElementById(id);
    if (!element) return;

    const top =
      id === SECTION_IDS[0]
        ? 0
        : window.scrollY + element.getBoundingClientRect().top - ANCHOR_GAP;

    scrollLockRef.current = {
      id,
      until: performance.now() + SCROLL_LOCK_MS,
    };
    setActiveSection(id);
    setIsScrolling(false);
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const indicatorTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 38, mass: 0.8 };

  return (
    <div className="nav-dock-layer">
      <motion.nav
        className={`nav-dock${isScrolling ? " is-scrolling" : ""}`}
        aria-label="Primary"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 260, damping: 30, mass: 0.9 }
        }
      >
        <ul className="nav-dock-list">
          {navigation.map((item) => {
            const id = item.href.slice(1);
            const isActive = activeSection === id;
            const Icon = NAV_ICONS[item.href] ?? Home;
            const displayLabel = SHORT_LABELS[item.label] ?? item.label;

            return (
              <li key={item.href} className="nav-dock-item">
                <a
                  href={item.href}
                  className={`nav-dock-link${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={item.label}
                  data-label={displayLabel}
                  onClick={(event) => navigateToSection(event, item.href)}
                >
                  {isActive && (
                    <motion.span
                      className="nav-dock-indicator"
                      layoutId="nav-dock-indicator"
                      transition={indicatorTransition}
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className="nav-dock-icon"
                    size={18}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span className="nav-dock-label">{displayLabel}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </motion.nav>
    </div>
  );
}
