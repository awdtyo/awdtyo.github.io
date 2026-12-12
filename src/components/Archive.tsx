import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import {
  archiveEntries,
  archiveCategories,
  getEntriesByCategory,
  type ArchiveEntry,
  type ArchiveCategoryId,
} from "../data/archive";
import { GlassLayer, GlassStyles } from "./liquid-glass";
import "./Archive.css";

function ArchiveArtwork({
  entry,
  index,
  isActive,
  onClick,
}: {
  entry: ArchiveEntry;
  index: number;
  isActive: boolean;
  onClick: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const imgRef = useRef<HTMLImageElement>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [imageError, setImageError] = useState(false);

  const currentSrc =
    useFallback && entry.fallbackArtworkUrl
      ? entry.fallbackArtworkUrl
      : entry.artworkUrl;

  const validateAndAcceptImage = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      // Reject broken images and 1x1 placeholder pixels (e.g. Open Library missing-cover GIFs)
      if (img.naturalWidth <= 1 || img.naturalHeight <= 1) {
        if (entry.fallbackArtworkUrl && !useFallback) {
          setUseFallback(true);
        } else {
          setImageError(true);
        }
      }
    },
    [entry.fallbackArtworkUrl, useFallback]
  );

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      validateAndAcceptImage(img);
    }
  }, [currentSrc, validateAndAcceptImage]);

  const handleLoad = () => {
    validateAndAcceptImage(imgRef.current);
  };

  const handleError = () => {
    if (entry.fallbackArtworkUrl && !useFallback) {
      setUseFallback(true);
      return;
    }
    setImageError(true);
  };

  const aspectRatio = "2 / 3";

  return (
    <motion.article
      className={`archive-card${isActive ? " is-active" : ""}`}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 30 }}
      animate={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: prefersReducedMotion ? 0 : index * 0.05,
        ease: [0.4, 0, 0.2, 1],
      }}
    >
      <div className="archive-card-inner" data-glass-host>
        <GlassLayer
          material="clear"
          swell={false}
          tint={0.15}
          blur={2}
          optics={{
            borderAlpha: 0.08,
            borderWidth: 0.5,
            saturation: 1.1,
            refraction: 0.8,
            light: 0.3,
            shadow: 0.5,
            shadowSoftness: 1.5,
            shadowOffset: 1.2,
          }}
        />
        <div className="artwork-wrapper" style={{ aspectRatio }}>
          <AnimatePresence mode="wait">
            {!imageError && (
              <motion.img
                ref={imgRef}
                key={currentSrc}
                src={currentSrc}
                alt={`${entry.title} by ${entry.creator}`}
                className="artwork-image"
                onLoad={handleLoad}
                onError={handleError}
                loading="lazy"
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              />
            )}
            {imageError && (
              <motion.div
                key="fallback"
                className="artwork-fallback"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span className="fallback-category">{entry.category}</span>
                <span className="fallback-title">{entry.title}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="archive-card-content">
          <h3 className="archive-card-title">{entry.title}</h3>
          <p className="archive-card-creator">{entry.creator}</p>
          <span className="archive-card-category">{entry.category}</span>
        </div>
      </div>
    </motion.article>
  );
}

type FilterIndicatorState = {
  x: number;
  width: number;
  opacity: number;
  animated: boolean;
};

function CategoryFilters({
  activeCategory,
  onCategoryChange,
}: {
  activeCategory: ArchiveCategoryId;
  onCategoryChange: (category: ArchiveCategoryId) => void;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Map<ArchiveCategoryId, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState<FilterIndicatorState>({
    x: 0,
    width: 0,
    opacity: 0,
    animated: false,
  });

  const measureIndicator = useCallback(() => {
    const activeButton = buttonRefs.current.get(activeCategory);
    if (!activeButton) return;

    const btnWidth = activeButton.offsetWidth;
    const width = Math.round(btnWidth * 0.6 * 100) / 100;
    const x = Math.round((activeButton.offsetLeft + (btnWidth - width) / 2) * 100) / 100;

    setIndicator((current) => {
      if (current.opacity === 1 && current.x === x && current.width === width) {
        return current;
      }
      return { x, width, opacity: 1, animated: current.opacity === 1 };
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [activeCategory, measureIndicator]);

  useEffect(() => {
    const list = listRef.current;
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => measureIndicator())
        : null;

    if (observer && list) {
      observer.observe(list);
      for (const btn of buttonRefs.current.values()) {
        observer.observe(btn);
      }
    }

    window.addEventListener("resize", measureIndicator);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measureIndicator();
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", measureIndicator);
    };
  }, [measureIndicator]);

  const indicatorTransition =
    prefersReducedMotion || !indicator.animated
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 500, damping: 35 };

  return (
    <div className="archive-filters" data-glass-host>
      <GlassLayer
        material="clear"
        swell={false}
        tint={0.2}
        blur={8}
        optics={{
          borderAlpha: 0.15,
          borderWidth: 1,
          saturation: 1.2,
          refraction: 0.6,
          light: 0.2,
          shadow: 0.4,
          shadowSoftness: 1.8,
          shadowOffset: 1.5,
        }}
      />
      <div
        ref={listRef}
        className="filters-inner"
        role="tablist"
        aria-label="Filter by category"
      >
        {archiveCategories.map((category) => (
          <button
            key={category.id}
            ref={(el) => {
              if (el) buttonRefs.current.set(category.id, el);
              else buttonRefs.current.delete(category.id);
            }}
            role="tab"
            aria-selected={activeCategory === category.id}
            aria-controls={`archive-panel-${category.id}`}
            id={`archive-tab-${category.id}`}
            className={`filter-btn${activeCategory === category.id ? " is-active" : ""}`}
            onClick={() => onCategoryChange(category.id)}
          >
            <span className="filter-btn-text">{category.label}</span>
          </button>
        ))}
        <motion.span
          className="filter-indicator"
          initial={false}
          animate={{
            x: indicator.x,
            width: indicator.width,
            opacity: indicator.opacity,
          }}
          transition={indicatorTransition}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function BackNavigation() {
  return (
    <a href="/" className="archive-back" data-glass-host>
      <GlassLayer
        material="clear"
        swell={false}
        tint={0.18}
        blur={10}
        optics={{
          borderAlpha: 0.12,
          borderWidth: 1,
          saturation: 1.1,
          refraction: 0.5,
          light: 0.15,
          shadow: 0.3,
          shadowSoftness: 2,
          shadowOffset: 1,
        }}
      />
      <span className="back-content">
        <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
        <span>Back</span>
      </span>
    </a>
  );
}

export function Archive() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<ArchiveCategoryId>("all");
  const [filteredEntries, setFilteredEntries] = useState<ArchiveEntry[]>(archiveEntries);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const entries = getEntriesByCategory(activeCategory);
    setFilteredEntries(entries);
  }, [activeCategory]);

  const handleCategoryChange = useCallback((category: ArchiveCategoryId) => {
    setActiveCategory(category);
  }, []);

  return (
    <section id="archive" className="archive section" aria-labelledby="archive-heading">
      <GlassStyles />
      <div className="container-custom">
        <div className="archive-header">
          <BackNavigation />
          <div className="archive-intro">
            <h1 id="archive-heading" className="archive-title">
              Things that stay with me.
            </h1>
            <p className="archive-subtitle">
              A small collection of stories, ideas and worlds I've enjoyed.
            </p>
          </div>
        </div>

        <CategoryFilters
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />

        <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              className="archive-grid"
              ref={gridRef}
              role="list"
              aria-label={`${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} collection`}
              initial={prefersReducedMotion ? undefined : { opacity: 0 }}
              animate={prefersReducedMotion ? undefined : { opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
            {filteredEntries.map((entry, index) => (
              <ArchiveArtwork
                key={entry.id}
                entry={entry}
                index={index}
                isActive={activeCategory !== "all" && filteredEntries.length === 1}
                onClick={() => {}}
              />
            ))}
            {filteredEntries.length === 0 && (
              <div className="archive-empty" role="status">
                <p>No entries in this category.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export default Archive;