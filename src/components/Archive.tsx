import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import {
  archiveEntries,
  archiveCategories,
  getEntriesByCategory,
  type ArchiveEntry,
  type ArchiveCategoryId,
} from "../data/archive";
import { GlassLayer, GlassStyles, type GlassMaterial } from "./liquid-glass";
import { GlassButton } from "./liquid-glass";
import "./Archive.css";

const CATEGORY_ORDER: ArchiveCategoryId[] = ["all", "books", "films", "series"];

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
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      setImageLoaded(true);
    }
  }, []);

  const handleLoad = () => setImageLoaded(true);
  const handleError = () => setImageError(true);

  const aspectRatio = entry.category === "books" ? "2 / 3" : "2 / 3";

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
      initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
      animate={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: prefersReducedMotion ? 0 : index * 0.05,
        ease: [0.4, 0, 0.2, 1],
      }}
      style={{ "--card-index": index }}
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
                key={entry.artworkUrl}
                src={entry.artworkUrl}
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

function CategoryFilters({
  activeCategory,
  onCategoryChange,
}: {
  activeCategory: ArchiveCategoryId;
  onCategoryChange: (category: ArchiveCategoryId) => void;
}) {
  const prefersReducedMotion = useReducedMotion();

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
      <div className="filters-inner" role="tablist" aria-label="Filter by category">
        {archiveCategories.map((category) => (
          <button
            key={category.id}
            role="tab"
            aria-selected={activeCategory === category.id}
            aria-controls={`archive-panel-${category.id}`}
            id={`archive-tab-${category.id}`}
            className={`filter-btn${activeCategory === category.id ? " is-active" : ""}`}
            onClick={() => onCategoryChange(category.id)}
          >
            <span className="filter-btn-text">{category.label}</span>
            {activeCategory === category.id && (
              <motion.span
                className="filter-indicator"
                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                animate={prefersReducedMotion ? false : { scaleX: 1 }}
                exit={prefersReducedMotion ? false : { scaleX: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 30,
                }}
              />
            )}
          </button>
        ))}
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
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={prefersReducedMotion ? false : { opacity: 1 }}
            exit={prefersReducedMotion ? false : { opacity: 0 }}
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