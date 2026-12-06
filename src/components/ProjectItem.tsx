import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, ChevronDown, Code, FolderOpen } from "lucide-react";
import type { Project } from "../data/projects";
import { ProjectVisual } from "./ProjectVisual";
import "./ProjectItem.css";

interface ProjectItemProps {
  project: Project;
}

export function ProjectItem({ project }: ProjectItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  // Handle 3D tilt effect on hover
  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const deltaX = (e.clientX - centerX) / (rect.width / 2);
      const deltaY = (e.clientY - centerY) / (rect.height / 2);
      
      // Clamp values
      const clampedDeltaX = Math.max(-1, Math.min(1, deltaX));
      const clampedDeltaY = Math.max(-1, Math.min(1, deltaY));

      // Apply 3D transform - max 3 degrees
      const rotateY = clampedDeltaX * 3;
      const rotateX = -clampedDeltaY * 3;
      const translateX = clampedDeltaX * 5;
      const translateY = -clampedDeltaY * 5;

      element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(${translateX}px, ${translateY}px, 0) translateZ(0)`;
    };

    const handleMouseLeave = () => {
      element.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)";
    };

    if (element) {
      element.addEventListener("mousemove", handleMouseMove);
      element.addEventListener("mouseleave", handleMouseLeave);
    }

    return () => {
      if (element) {
        element.removeEventListener("mousemove", handleMouseMove);
        element.removeEventListener("mouseleave", handleMouseLeave);
        element.style.transform = "";
      }
    };
  }, []);

  const toggleExpand = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.article
      ref={cardRef}
      className={`project-card ${isExpanded ? "expanded" : ""}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      role="listitem"
    >
      <div className="project-header">
        <div className="project-meta">
          <span className="project-number">{String(project.number).padStart(2, "0")}</span>
          <span className="project-category">{project.category}</span>
        </div>
        <h3 className="project-title">{project.title}</h3>
      </div>

      <div className="project-body">
        <motion.p className="project-description" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {project.description}
        </motion.p>

        <div className="project-tech">
          {project.tags.map((tech) => (
            <span key={tech} className="tech-tag">{tech}</span>
          ))}
        </div>

        <div className="project-visual">
          <ProjectVisual type={project.visualType} />
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="project-expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="divider divider-strong" />
            {project.highlights.length > 0 && (
              <motion.div className="project-highlights" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h4 className="highlights-title">Key Highlights</h4>
                <ul className="highlights-list" role="list">
                  {project.highlights.map((highlight, i) => (
                    <li key={i}>{highlight}</li>
                  ))}
                </ul>
              </motion.div>
            )}
            <div className="project-details">
              <div className="detail-item">
                <FolderOpen size={16} strokeWidth={2} aria-hidden="true" />
                <span>Repository</span>
              </div>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-link"
                  aria-label={`View ${project.title} on GitHub`}
                >
                  <Code size={16} strokeWidth={2} aria-hidden="true" />
                  <span>GitHub</span>
                  <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="project-toggle"
        onClick={toggleExpand}
        aria-expanded={isExpanded}
        aria-controls={`project-details-${project.id}`}
        id={`project-toggle-${project.id}`}
      >
        <motion.span
          className="toggle-icon"
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={20} strokeWidth={2.5} />
        </motion.span>
        <span className="toggle-text">{isExpanded ? "Less" : "Details"}</span>
      </button>
    </motion.article>
  );
}