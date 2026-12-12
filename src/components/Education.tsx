import { motion } from "motion/react";
import { GraduationCap, MapPin, Calendar } from "lucide-react";
import { profile } from "../data/profile";
import { fadeInUp, slideInLeft } from "../animations/transitions";
import { GlassCard } from "./liquid-glass";
import "./Education.css";

export function Education() {
  return (
    <section id="education" className="education section section-sm" aria-labelledby="education-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">06</span>
          <h2 id="education-heading" className="section-title">
            Education
          </h2>
        </motion.div>

        <GlassCard
          className="education-card"
          material="clear"
        >
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="education-icon" aria-hidden="true">
              <GraduationCap size={32} strokeWidth={1.5} />
            </div>
            <div className="education-content">
              <h3 className="education-degree">{profile.education.degree}</h3>
              <div className="education-institution">
                <span>{profile.education.institution}</span>
              </div>
              <div className="education-meta">
                <div className="meta-item">
                  <Calendar size={16} strokeWidth={2} aria-hidden="true" />
                  <time>{profile.education.period}</time>
                </div>
                <div className="meta-item">
                  <MapPin size={16} strokeWidth={2} aria-hidden="true" />
                  <span>{profile.location}</span>
                </div>
              </div>
              <p className="education-focus">
                Focus on Computer Vision, Machine Learning, Artificial Intelligence, and Software Engineering.
                Active in research on medical image segmentation, video understanding, and remote sensing applications.
              </p>
            </div>
          </motion.div>
        </GlassCard>
      </div>
    </section>
  );
}