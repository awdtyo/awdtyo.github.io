import { motion } from "motion/react";
import { projects } from "../data/projects";
import { ProjectItem } from "./ProjectItem";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import "./Projects.css";

export function Projects() {
  return (
    <section id="projects" className="projects section" aria-labelledby="projects-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">01</span>
          <h2 id="projects-heading" className="section-title">
            Selected Projects
          </h2>
          <p className="section-description">
            A curated collection of research and engineering work spanning computer vision, video understanding, remote sensing, and AI-powered systems.
          </p>
        </motion.div>

        <motion.div
          className="projects-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          role="list"
          aria-label="Projects"
        >
          {projects.map((project, index) => (
            <ProjectItem
              key={project.id}
              project={project}
              index={index}
              variants={staggerItem}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}