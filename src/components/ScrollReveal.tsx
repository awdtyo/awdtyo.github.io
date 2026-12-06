import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "../hooks/useCursor";
import React from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  threshold?: number;
  rootMargin?: string;
  className?: string;
}

export function ScrollReveal({ 
  children, 
  delay = 0, 
  threshold = 0.1, 
  rootMargin = "0px 0px -50px 0px",
  className = ""
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const element = elementRef.current;
    if (!element || prefersReduced) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, prefersReduced]);

  return (
    <motion.div
      ref={elementRef}
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.4, 0, 0.2, 1],
        delay: delay 
      }}
      style={{ willChange: "transform, opacity" }}
    >
      {children}
    </motion.div>
  );
}

interface ScrollRevealStaggeredProps {
  children: React.ReactNode;
  delay?: number;
  staggerDelay?: number;
  threshold?: number;
  rootMargin?: string;
  className?: string;
}

export function ScrollRevealStaggered({ 
  children, 
  delay = 0, 
  staggerDelay = 0.1,
  threshold = 0.1,
  rootMargin = "0px 0px -50px 0px",
  className = ""
}: ScrollRevealStaggeredProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const element = elementRef.current;
    if (!element || prefersReduced) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, prefersReduced]);

  const childElements = React.Children.map(children, (child, index) => 
    React.isValidElement(child) ? (
      <motion.div
        key={child.key || index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.5, 
          ease: [0.4, 0, 0.2, 1],
          delay: index * staggerDelay
        }}
      >
        {(child.props as { children: React.ReactNode }).children}
      </motion.div>
    ) : null
  );

  return (
    <motion.div
      ref={elementRef}
      className={className}
      initial={{ opacity: 0 }}
      animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.4, 0, 0.2, 1],
        delay: delay,
        staggerChildren: staggerDelay
      }}
    >
      {childElements}
    </motion.div>
  );
}