import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Code } from "lucide-react";
import { projects } from "../data/projects";
import { ProjectVisual } from "./ProjectVisual";
import { fadeInUp, staggerContainer, staggerItem, slideInLeft } from "../animations/transitions";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { GlassButton } from "./liquid-glass";
import "./Projects.css";

const featuredProject = projects[0];
const indexProjects = projects.slice(1);

export function Projects() {
  const prefersReduced = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [previewPosition, setPreviewPosition] = useState({ x: 0, y: 0 });
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (hoveredIndex !== null && previewRef.current) {
        const rect = previewRef.current.getBoundingClientRect();
        setPreviewPosition({
          x: e.clientX - rect.left + 16,
          y: e.clientY - rect.top - 16,
        });
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => document.removeEventListener("mousemove", handleMouseMove);
  }, [hoveredIndex]);

  const handleProjectMouseEnter = (index: number) => {
    if (!prefersReduced) setHoveredIndex(index);
  };

  const handleProjectMouseLeave = () => {
    setHoveredIndex(null);
  };

  return (
    <section id="projects" className="projects section" aria-labelledby="projects-heading">
      <div className="container-custom">
        <div ref={previewRef} className="projects-wrapper">
          {/* Section Introduction */}
          <motion.div
            className="section-intro"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <span className="section-eyebrow">Selected work / 2025–26</span>
            <h2 id="projects-heading" className="section-heading">
              Projects.
            </h2>
            <p className="section-description">
              A curated collection of research and engineering work spanning computer vision, video understanding, remote sensing, and AI-powered systems.
            </p>
          </motion.div>

          {/* Featured Project */}
          <motion.div
            className="featured-project"
            variants={slideInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <div className="featured-visual">
              <ProjectVisual type={featuredProject.visualType} isFeatured={true} />
            </div>
            <div className="featured-content">
              <div className="featured-meta">
                <span className="featured-number">01</span>
                <span className="featured-category">{featuredProject.category}</span>
              </div>
              <h3 className="featured-title">{featuredProject.title}</h3>
              <p className="featured-description">{featuredProject.description}</p>
              <div className="featured-tech">
                {featuredProject.tags.map((tag) => (
                  <span key={tag} className="featured-tech-tag">{tag}</span>
                ))}
              </div>
              <div className="featured-actions">
                {featuredProject.caseStudyUrl && (
                  <GlassButton
                    asChild
                    className="featured-action featured-action--primary"
                    size="md"
                    icon={<ArrowRight size={16} strokeWidth={2} aria-hidden="true" />}
                  >
                    <a href={featuredProject.caseStudyUrl}>Read the case study</a>
                  </GlassButton>
                )}
                <GlassButton
                  asChild
                  className="featured-action featured-action--secondary"
                  size="md"
                  material="clear"
                  icon={<>
                    <Code size={17} strokeWidth={2} aria-hidden="true" />
                    <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                  </>}
                >
                  <a
                    href={featuredProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${featuredProject.title} on GitHub`}
                  >
                    View on GitHub
                  </a>
                </GlassButton>
              </div>
            </div>
          </motion.div>

          {/* Divider between featured and index */}
          <div className="index-divider-wrapper">
            <div className="index-divider">
              <h3 className="index-label">More Projects.</h3>
            </div>
          </div>

          {/* Editorial Project Index */}
          <motion.div
            className="project-index"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            role="list"
            aria-label="More projects"
          >
            <div className="index-rows" role="list">
              {indexProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  className={`index-row${project.caseStudyUrl ? " index-row--with-case" : ""}`}
                  variants={staggerItem}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-50px" }}
                  role="listitem"
                  onMouseEnter={() => handleProjectMouseEnter(index)}
                  onMouseLeave={handleProjectMouseLeave}
                >
                  <span className="index-number">{String(project.number).padStart(2, "0")}</span>
                  <div className="index-content">
                    <div className="index-header">
                      <h4 className="index-title">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="index-title-link"
                          aria-label={`View ${project.title} on GitHub`}
                        >
                          {project.title}
                        </a>
                      </h4>
                      <span className="index-category">{project.category}</span>
                    </div>
                    <p className="index-description">{project.description}</p>
                    <div className="index-tech">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="index-tech-tag">{tag}</span>
                      ))}
                      {project.tags.length > 4 && (
                        <span className="index-tech-more">+{project.tags.length - 4} more</span>
                      )}
                    </div>
                  </div>
                  <div className="index-actions">
                    <GlassButton
                      asChild
                      className="index-github-link"
                      size="sm"
                      material="clear"
                    >
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.title} on GitHub`}
                      >
                        <Code size={16} strokeWidth={2} aria-hidden="true" />
                      </a>
                    </GlassButton>
                    {project.caseStudyUrl ? (
                      <GlassButton
                        asChild
                        className="index-case-link"
                        size="sm"
                        material="clear"
                        icon={<ArrowRight size={14} strokeWidth={2} aria-hidden="true" />}
                      >
                        <a href={project.caseStudyUrl} aria-label={`Read the ${project.title} case study`}>
                          Case study
                        </a>
                      </GlassButton>
                    ) : (
                      <ArrowUpRight
                        size={18}
                        strokeWidth={2}
                        className="index-arrow"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>

          {/* Hover Preview Image */}
          {hoveredIndex !== null && !prefersReduced && (
            <motion.div
              className="hover-preview"
              style={{
                left: previewPosition.x,
                top: previewPosition.y,
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              aria-hidden="true"
            >
              <ProjectVisual type={indexProjects[hoveredIndex].visualType} isPreview={true} />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}