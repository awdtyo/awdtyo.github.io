import { motion } from "motion/react";
import { FlaskConical, Calendar, MapPin, Building2 } from "lucide-react";
import { experiences } from "../data/experience";
import { fadeInUp } from "../animations/transitions";
import "./Experience.css";

export function Experience() {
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
            Research internships in computer vision, medical imaging, and multimodal video understanding.
          </p>
        </motion.div>

        <div className="experience-timeline" role="list" aria-label="Experience timeline">
          {experiences.map((exp, index) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1], delay: index * 0.1 }}
              role="listitem"
            >
              <div className="timeline-marker" aria-hidden="true">
                <span className="marker-dot" />
                <span className="marker-line" />
              </div>

              <div className="experience-content">
                <div className="experience-header">
                  <div className="experience-type">
                    <FlaskConical size={16} strokeWidth={2} aria-hidden="true" />
                    <span>Research</span>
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

                {exp.technicalHighlights && exp.technicalHighlights.length > 0 && (
                  <div className="experience-highlights">
                    <h4 className="highlights-title">Technical Highlights</h4>
                    <ul className="highlights-list" role="list">
                      {exp.technicalHighlights.map((highlight, i) => (
                        <li key={i}>{highlight}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="experience-tech" aria-label="Technologies used">
                  {exp.tags.map((tag) => (
                    <span key={tag} className="tech-tag">{tag}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}