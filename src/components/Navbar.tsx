import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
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
import { GlassLayer } from "./liquid-glass";
import "./Navbar.css";

const NAV_ICONS: Record<string, LucideIcon> = {
  "#home": Home,
  "#projects": FolderKanban,
  "#experience": BriefcaseBusiness,
  "#research": FlaskConical,
  "#contact": Mail,
};

/* The dock stays compact, so the long destination keeps its full accessible
   name while using its shorter display name. */
const SHORT_LABELS: Record<string, string> = {
  "Research Interests": "Research",
};

const SECTION_IDS = navigation.map((item) => item.href.slice(1));
const ACTIVE_PROBE = 0.38;
const ANCHOR_GAP = 24;
const SCROLL_LOCK_MS = 1200;
const INITIAL_HASH_LOCK_MS = 2200;
const ACTIVE_SETTLE_MS = 90;

type IndicatorStyle = {
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  animated: boolean;
};

function getInitialSection(): string {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  return SECTION_IDS.includes(hash) ? hash : SECTION_IDS[0];
}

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
  const [activeSection, setActiveSection] = useState(getInitialSection);
  const [isScrolling, setIsScrolling] = useState(false);
  const [indicatorStyle, setIndicatorStyle] = useState<IndicatorStyle>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    opacity: 0,
    animated: false,
  });

  const activeRef = useRef(activeSection);
  const pendingRef = useRef<string | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  /* A direct link to a section should keep that destination highlighted while
     the initial hash scroll glides into place. User input releases the lock. */
  const scrollLockRef = useRef<{ id: string; until: number } | null>(
    activeSection !== SECTION_IDS[0]
      ? { id: activeSection, until: performance.now() + INITIAL_HASH_LOCK_MS }
      : null
  );
  const scrollTimerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const tickingRef = useRef(false);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const listRef = useRef<HTMLUListElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const clearPendingActive = useCallback(() => {
    pendingRef.current = null;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  const commitActiveSection = useCallback((id: string) => {
    if (activeRef.current === id) return;
    activeRef.current = id;
    setActiveSection(id);
  }, []);

  /* A short settle delay keeps the indicator from flickering when a section
     boundary hovers directly on the probe line during slow scrolling. */
  const updateActiveSection = useCallback(() => {
    const lock = scrollLockRef.current;
    if (lock && performance.now() < lock.until) return;
    if (lock) scrollLockRef.current = null;

    const next = getActiveSection();
    if (next === activeRef.current) {
      clearPendingActive();
      return;
    }
    if (pendingRef.current === next) return;

    pendingRef.current = next;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      if (pendingRef.current === next) {
        pendingRef.current = null;
        commitActiveSection(next);
      }
    }, ACTIVE_SETTLE_MS);
  }, [clearPendingActive, commitActiveSection]);

  const measureActiveItem = useCallback(() => {
    const activeItem = itemRefs.current.get(activeRef.current);
    const nav = navRef.current;
    if (!activeItem || !nav) return;

    const itemRect = activeItem.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();

    setIndicatorStyle((current) => {
      const next: IndicatorStyle = {
        opacity: 1,
        width: itemRect.width,
        height: itemRect.height,
        // The indicator is positioned against the dock's padding box, so
        // compensate for the dock border to keep it perfectly aligned.
        x: itemRect.left - navRect.left - nav.clientLeft,
        y: itemRect.top - navRect.top - nav.clientTop,
        animated: current.opacity === 1,
      };

      if (
        current.opacity === next.opacity &&
        current.width === next.width &&
        current.height === next.height &&
        current.x === next.x &&
        current.y === next.y
      ) {
        return current;
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    measureActiveItem();
  }, [activeSection, measureActiveItem]);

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

    const handleResize = () => {
      scheduleUpdate();
      measureActiveItem();
    };
    const releaseLock = () => {
      scrollLockRef.current = null;
    };

    updateActiveSection();
    measureActiveItem();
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
      clearPendingActive();
    };
  }, [updateActiveSection, measureActiveItem, clearPendingActive]);

  /* Fonts and breakpoint changes alter label widths. Re-measure whenever the
     dock itself changes size, not only on window resize. */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => measureActiveItem());
    observer.observe(nav);
    if (listRef.current) observer.observe(listRef.current);
    for (const item of itemRefs.current.values()) {
      observer.observe(item);
    }

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measureActiveItem();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [measureActiveItem]);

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

    clearPendingActive();
    scrollLockRef.current = {
      id,
      until: performance.now() + SCROLL_LOCK_MS,
    };
    commitActiveSection(id);
    setIsScrolling(false);
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const indicatorTransition =
    prefersReducedMotion || !indicatorStyle.animated
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 480, damping: 42, mass: 0.85 };

  return (
    <div className="nav-dock-layer">
      <motion.nav
        ref={navRef}
        data-glass-host=""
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
        <GlassLayer material="clear" swell={false} />
        <ul ref={listRef} className="nav-dock-list">
          {navigation.map((item) => {
            const id = item.href.slice(1);
            const isActive = activeSection === id;
            const Icon = NAV_ICONS[item.href] ?? Home;
            const displayLabel = SHORT_LABELS[item.label] ?? item.label;

            return (
              <li key={item.href} className="nav-dock-item">
                <a
                  ref={(el) => {
                    if (el) itemRefs.current.set(id, el);
                    else itemRefs.current.delete(id);
                  }}
                  href={item.href}
                  className={`nav-dock-link${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={item.label}
                  onClick={(event) => navigateToSection(event, item.href)}
                >
                  <Icon
                    className="nav-dock-icon"
                    size={18}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="nav-dock-label">{displayLabel}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <motion.span
          className="nav-dock-indicator"
          initial={false}
          animate={{
            width: indicatorStyle.width,
            height: indicatorStyle.height,
            x: indicatorStyle.x,
            y: indicatorStyle.y,
            opacity: indicatorStyle.opacity,
          }}
          transition={indicatorTransition}
          aria-hidden="true"
        />
      </motion.nav>
    </div>
  );
}
