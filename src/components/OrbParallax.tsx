import { useEffect } from "react";
import { useCursorPosition, useIsTouchDevice, useReducedMotion } from "../hooks/useCursor";

interface OrbParallaxProps {
  children: React.ReactNode;
  maxRotation?: number;
  maxTranslation?: number;
}

export function OrbParallax({ 
  children, 
  maxRotation = 3, 
  maxTranslation = 15 
}: OrbParallaxProps) {
  const { x: _x, y: _y } = useCursorPosition();
  const isTouch = useIsTouchDevice();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || isTouch) return;

    const orbElement = document.querySelector('.thinking-orb') as HTMLElement;
    if (!orbElement) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = orbElement.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (e.clientX - centerX) / (rect.width / 2);
      const deltaY = (e.clientY - centerY) / (rect.height / 2);
      
      const clampedDeltaX = Math.max(-1, Math.min(1, deltaX));
      const clampedDeltaY = Math.max(-1, Math.min(1, deltaY));

      const rotX = -clampedDeltaY * maxRotation;
      const rotY = clampedDeltaX * maxRotation;
      const transX = clampedDeltaX * maxTranslation;
      const transY = -clampedDeltaY * maxTranslation;

      orbElement.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(${transX}px, ${transY}px, 0)`;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [maxRotation, maxTranslation]);

  if (isTouch || prefersReduced) {
    return <>{children}</>;
  }

  return (
    <div className="orb-parallax-wrapper">
      {children}
    </div>
  );
}