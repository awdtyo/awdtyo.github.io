import { motion } from "motion/react";
import { useState, useEffect, useRef, useMemo } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { Orb } from "@yogesharc/thinking-orbs";
import { profile } from "../data/profile";
import { links } from "../data/links";
import { staggerContainer, staggerItem, textRevealVariants } from "../animations/transitions";
import "./Hero.css";

function TypedLine({ text, className, delay = 0, speed = 70 }: { text: string; className?: string; delay?: number; speed?: number }) {
  const [displayText, setDisplayText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cursorIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const fullTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    return () => {};
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(text);
      setShowCursor(false);
      return;
    }

    let charIndex = 0;
    const totalChars = text.length;

    const typeNextChar = () => {
      if (charIndex < totalChars) {
        setDisplayText(text.slice(0, charIndex + 1));
        charIndex++;
        timeoutRef.current = setTimeout(typeNextChar, speed);
      } else {
        setIsComplete(true);
        setShowCursor(false);
      }
    };

    timeoutRef.current = setTimeout(typeNextChar, delay);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [text, delay, speed, prefersReducedMotion]);

  // Handle cursor blinking separately after completion
  useEffect(() => {
    if (!isComplete || prefersReducedMotion) return;

    cursorIntervalRef.current = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 530);

    // Stop cursor after a brief moment (one blink cycle)
    const stopTimeout = setTimeout(() => {
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
      }
      setShowCursor(false);
    }, 530); // One blink cycle (530ms on, 530ms off = 1060ms total, stop after first blink)

    return () => {
      if (cursorIntervalRef.current) clearInterval(cursorIntervalRef.current);
      clearTimeout(stopTimeout);
    };
  }, [isComplete, prefersReducedMotion]);

  // Reset when text changes
  useEffect(() => {
    setDisplayText("");
    setShowCursor(true);
    setIsComplete(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (cursorIntervalRef.current) clearInterval(cursorIntervalRef.current);
  }, [text, delay, speed, prefersReducedMotion]);

  const fullText = useMemo(() => text, [text]);

  return (
    <span className={`typed-line ${className || ""}`} role="text" aria-label={fullText}>
      {/* Invisible full-width text to reserve space */}
      <span ref={fullTextRef} className="typed-full-text" aria-hidden="true">
        {fullText}
      </span>
      {/* Visible typing text */}
      <span ref={textRef} className="typed-visible-text" aria-hidden="true">
        {displayText}
      </span>
      {showCursor && <span className="typing-cursor" aria-hidden="true" />}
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
                <TypedLine text={profile.headline.line2} speed={70} delay={800} />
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
              <button
                onClick={() => scrollToSection("#projects")}
                className="btn btn-primary scroll-indicator"
                aria-label="Scroll to projects"
              >
                <span>View Work</span>
                <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </motion.div>

            <motion.div className="hero-social" variants={staggerItem}>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="GitHub"
              >
                <GithubIcon size={20} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={20} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={links.email}
                className="social-link"
                aria-label="Email"
              >
                <MailIcon size={20} strokeWidth={2} aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>

          <motion.div className="hero-orb" variants={staggerItem}>
            <div className="orb-wrapper">
              <Orb
                state="working"
                variant="gyro"
                size={420}
                speed={0.75}
                density={0.7}
                dotSize={0.9}
                tilt={18}
                label="Thinking"
                className="thinking-orb"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}