import { useEffect, useRef } from "react";
import { useCursorPosition, useIsTouchDevice, useReducedMotion } from "../hooks/useCursor";

export function CursorSpotlight() {
  const { x: _x, y: _y } = useCursorPosition();
  const isTouch = useIsTouchDevice();
  const prefersReduced = useReducedMotion();
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isTouch || prefersReduced) return;

    const element = spotlightRef.current;
    if (!element) return;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      element.style.transform = `translate(${currentX - 300}px, ${currentY - 300}px)`;
      requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    animate();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  if (isTouch || prefersReduced) {
    return null;
  }

  return (
    <div
      ref={spotlightRef}
      className="cursor-spotlight"
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "600px",
        height: "600px",
        transform: `translate(-300px, -300px)`,
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(145, 184, 242, 0.08) 0%, rgba(145, 184, 242, 0.02) 40%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 0,
        willChange: "transform",
        contain: "strict",
      }}
    />
  );
}