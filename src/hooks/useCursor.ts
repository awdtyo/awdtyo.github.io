import { useEffect, useRef, useState, useCallback } from "react";

// Hook for tracking mouse position with smooth interpolation
export function useCursorPosition() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const animationRef = useRef<number | null>(null);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion.current = mediaQuery.matches;
    return () => {};
  }, []);

  const animate = useCallback(() => {
    if (prefersReducedMotion.current) return;

    const current = { ...mousePosition };
    const target = targetRef.current;
    const smoothing = 0.12; // Smooth interpolation factor

    // Smooth interpolation
    const newX = current.x + (target.x - current.x) * smoothing;
    const newY = current.y + (target.y - current.y) * smoothing;

    // Check if we've reached close enough to target
    const distance = Math.hypot(target.x - newX, target.y - newY);
    
    if (distance > 0.5) {
      setMousePosition({ x: newX, y: newY });
      animationRef.current = requestAnimationFrame(animate);
    } else {
      setMousePosition(target);
      animationRef.current = null;
    }
  }, [mousePosition]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (prefersReducedMotion.current) return;
    
    targetRef.current = {
      x: e.clientX,
      y: e.clientY,
    };

    // Start animation if not already running
    if (animationRef.current === null) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [handleMouseMove]);

  return mousePosition;
}

// Hook for detecting touch device
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouch(
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0 ||
        (window.navigator as any).msMaxTouchPoints > 0
      );
    };
    
    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  return isTouch;
}

// Hook for reduced motion preference
export function useReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return prefersReduced;
}

// Hook for scroll direction
export function useScrollDirection() {
  const [scrollDir, setScrollDir] = useState<"up" | "down">("up");
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > lastScrollY.current) {
        setScrollDir("down");
      } else if (currentY < lastScrollY.current) {
        setScrollDir("up");
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return scrollDir;
}