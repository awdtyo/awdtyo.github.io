import { motion } from "motion/react";
import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, MapPin, BookOpen } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { PerceptionField } from "./PerceptionField";
import { profile } from "../data/profile";
import { links } from "../data/links";
import { staggerContainer, staggerItem, textRevealVariants } from "../animations/transitions";
import { GlassButton } from "./liquid-glass";
import "./Hero.css";

const ROTATING_PHRASES = [
  "Computer Vision Systems.",
  "Research Tools.",
  "AI at the Edge.",
  "Medical Imaging Models.",
  "VideoQA Systems.",
  "Autonomous Agents.",
];

const STATIC_PREFIX = "I create ";

function RotatingTypedLine({ speed = 70, pauseDuration = 1400, deleteSpeed = 40 }: { speed?: number; pauseDuration?: number; deleteSpeed?: number }) {
  const [displayText, setDisplayText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPausing, setIsPausing] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cursorIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const typeNextCharRef = useRef<() => void>(() => { });

  const typeNextChar = useCallback(() => {
    const currentPhrase = ROTATING_PHRASES[phraseIndex];

    if (isDeleting) {
      if (displayText.length > 0) {
        setDisplayText(currentPhrase.slice(0, displayText.length - 1));
        timeoutRef.current = setTimeout(() => typeNextCharRef.current(), deleteSpeed);
      } else {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
        timeoutRef.current = setTimeout(() => typeNextCharRef.current(), speed);
      }
    } else if (isPausing) {
      setIsPausing(false);
      setIsDeleting(true);
      timeoutRef.current = setTimeout(() => typeNextCharRef.current(), deleteSpeed);
    } else {
      if (displayText.length < currentPhrase.length) {
        setDisplayText(currentPhrase.slice(0, displayText.length + 1));
        timeoutRef.current = setTimeout(() => typeNextCharRef.current(), speed);
      } else {
        setIsPausing(true);
        timeoutRef.current = setTimeout(() => typeNextCharRef.current(), pauseDuration);
      }
    }
  }, [displayText, phraseIndex, isDeleting, isPausing, speed, pauseDuration, deleteSpeed]);

  useEffect(() => {
    typeNextCharRef.current = typeNextChar;
  }, [typeNextChar]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(ROTATING_PHRASES[0]);
      setShowCursor(false);
      return;
    }

    timeoutRef.current = setTimeout(() => typeNextCharRef.current(), speed);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (cursorIntervalRef.current) clearInterval(cursorIntervalRef.current);
    };
  }, [speed, prefersReducedMotion]);

  // Handle cursor blinking
  useEffect(() => {
    if (prefersReducedMotion) {
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
        cursorIntervalRef.current = null;
      }
      setShowCursor(false);
      return;
    }

    cursorIntervalRef.current = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 530);

    return () => {
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
        cursorIntervalRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  const longestPhrase = ROTATING_PHRASES.reduce((longest, current) => (current.length > longest.length ? current : longest), "");
  const measureText = STATIC_PREFIX + longestPhrase;

  // Keep the cursor glued to the current word so it can never wrap onto a line by itself.
  const trailingWord = displayText.match(/\S+\s*$/)?.[0] ?? "";
  const leadingText = displayText.slice(0, displayText.length - trailingWord.length);

  return (
    <span className="typed-line" role="text" aria-live="polite" aria-atomic="true">
      {/* Invisible measurement layer reserves the tallest wrapped state of the longest phrase */}
      <span className="typed-measure" aria-hidden="true">
        {measureText}
        <span className="typed-cursor-reserve" />
      </span>
      <span className="typed-visible" aria-hidden="true">
        <span className="typed-prefix">{STATIC_PREFIX}</span>
        <span className="typed-domain">
          {leadingText}
          {trailingWord ? (
            <span className="typed-last">
              {trailingWord}
              {showCursor && <span className="typing-cursor" aria-hidden="true" />}
            </span>
          ) : (
            showCursor && <span className="typing-cursor" aria-hidden="true" />
          )}
        </span>
      </span>
    </span>
  );
}

export function Hero() {
  const scrollToSection = (href: string) => {
    const id = href.slice(1);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="hero section" aria-labelledby="hero-heading">
      <div className="hero-container container-custom">
        <div className="hero-grid">
          <motion.div
            className="hero-content"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            role="region"
            aria-label="Introduction"
          >
            <motion.div className="hero-headline" variants={staggerItem}>
              <motion.h1
                id="hero-heading"
                className="hero-headline-line hero-headline-line--primary"
                variants={textRevealVariants}
              >
                {profile.headline.line1}
              </motion.h1>
              <motion.p className="hero-headline-line hero-headline-line--secondary" variants={staggerItem}>
                <RotatingTypedLine speed={70} pauseDuration={1400} deleteSpeed={40} />
              </motion.p>
            </motion.div>

            <motion.div className="hero-description" variants={staggerItem}>
              <motion.p variants={textRevealVariants}>
                {profile.bio}
              </motion.p>
            </motion.div>

            <motion.div className="hero-meta" variants={staggerItem}>
              <div className="meta-item">
                <MapPin size={16} strokeWidth={2} aria-hidden="true" />
                <span>{profile.location}</span>
              </div>
            </motion.div>

            <motion.div className="hero-actions" variants={staggerItem}>
              <GlassButton
                onClick={() => scrollToSection("#projects")}
                className="scroll-indicator"
                aria-label="Scroll to projects"
                size="lg"
                icon={<ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />}
              >
                View My Work
              </GlassButton>
              <GlassButton
                asChild
                className="archive-cta"
                size="lg"
                material="clear"
                icon={<BookOpen size={18} strokeWidth={2.5} aria-hidden="true" />}
              >
                <a href="/archive">See the archive ↗</a>
              </GlassButton>
            </motion.div>

            <motion.div className="hero-social" variants={staggerItem}>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="GitHub"
              >
                <GlassButton
                  material="clear"
                  size="sm"
                  className="social-glass-btn"
                  aria-label="GitHub"
                >
                  <GithubIcon size={20} strokeWidth={2} aria-hidden="true" />
                </GlassButton>
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn"
              >
                <GlassButton
                  material="clear"
                  size="sm"
                  className="social-glass-btn"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon size={20} strokeWidth={2} aria-hidden="true" />
                </GlassButton>
              </a>
              <a
                href={links.email}
                className="social-link"
                aria-label="Email"
              >
                <GlassButton
                  material="clear"
                  size="sm"
                  className="social-glass-btn"
                  aria-label="Email"
                >
                  <MailIcon size={20} strokeWidth={2} aria-hidden="true" />
                </GlassButton>
              </a>
            </motion.div>
          </motion.div>

          <motion.div className="hero-orb" variants={staggerItem}>
            <div className="orb-wrapper">
              <PerceptionField
                state="working"
                variant="default"
                size={420}
                speed={0.9}
                density={1}
                dotSize={1}
                tilt={20}
                label="Living Perception Field"
                className="perception-field"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}