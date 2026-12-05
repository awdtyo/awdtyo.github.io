import { motion } from "motion/react";
import { Briefcase, FlaskConical, FolderGit2, Calendar, MapPin, Building2 } from "lucide-react";
import { experiences } from "../data/experience";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import "./Experience.css";

export function Experience() {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "research":
        return <FlaskConical size={16} strokeWidth={2} />;
      case "work":
        return <Briefcase size={16} strokeWidth={2} />;
      case "project":
        return <FolderGit2 size={16} strokeWidth={2} />;
      default:
        return <Briefcase size={16} strokeWidth={2} />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "research":
        return "Research";
      case "work":
        return "Experience";
      case "project":
        return "Project";
      default:
        return "Experience";
    }
  };

  return (
    <section id="experience" className="experience section" aria-labelledby="experience-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">02</span>
          <h2 id="experience-heading" className="section-title">
            Experience
          </h2>
          <p className="section-description">
            Research, engineering, and project work across computer vision, machine learning, and full-stack development.
          </p>
        </motion.div>

        <motion.div
          className="experience-timeline"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          role="list"
          aria-label="Experience timeline"
        >
          {experiences.map((exp) => (
            <motion.article
              key={exp.id}
              className="experience-item"
              variants={staggerItem}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              role="listitem"
            >
              <div className="timeline-marker" aria-hidden="true">
                <span className="marker-dot" />
                <span className="marker-line" />
              </div>

              <div className="experience-content">
                <div className="experience-header">
                  <div className="experience-type">
                    {getTypeIcon(exp.type)}
                    <span>{getTypeLabel(exp.type)}</span>
                  </div>
                  <div className="experience-period">
                    <Calendar size={14} strokeWidth={2} aria-hidden="true" />
                    <time>{exp.period}</time>
                  </div>
                </div>

                <h3 className="experience-role">{exp.role}</h3>
                <div className="experience-org">
                  <Building2 size={16} strokeWidth={2} aria-hidden="true" />
                  <span>{exp.organization}</span>
                </div>
                <div className="experience-location">
                  <MapPin size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{exp.location}</span>
                </div>

                <ul className="experience-description" role="list">
                  {exp.description.map((desc, i) => (
                    <li key={i}>{desc}</li>
                  ))}
                </ul>

                <div className="experience-tech" aria-label="Technologies used">
                  {exp.technologies.map((tech) => (
                    <span key={tech} className="tech-tag">{tech}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}