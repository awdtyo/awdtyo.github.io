import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ExternalLink, ChevronDown, Code, FolderOpen } from "lucide-react";
import type { Project } from "../data/projects";
import { scaleIn } from "../animations/transitions";
import { ProjectVisual } from "./ProjectVisual";
import "./ProjectItem.css";

interface ProjectItemProps {
  project: Project;
  index: number;
  variants: any;
}

export function ProjectItem({ project, variants }: ProjectItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.article
      className={`project-card ${isExpanded ? "expanded" : ""}`}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      whileHover={isExpanded ? {} : "hover"}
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
        <motion.p className="project-description" variants={scaleIn}>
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
                  className="btn btn--secondary detail-link"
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
        className="btn btn--ghost project-toggle"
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