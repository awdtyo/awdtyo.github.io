import { motion } from "motion/react";
import { profile } from "../data/profile";
import { fadeInUp } from "../animations/transitions";
import "./Education.css";

const academicRecord = {
  period: {
    start: "2024",
    end: "2028",
  },
  location: "Kolkata, India",
  focus:
    "Computer Vision, Machine Learning, Artificial Intelligence and Software Engineering.",
  research:
    "Medical image segmentation, video understanding and remote sensing applications.",
};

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

        <motion.article
          className="education-record"
          aria-labelledby="education-degree"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <div className="education-timeline" aria-hidden="true">
            <span className="education-timeline-marker" />
          </div>

          <div className="education-meta">
            <p className="education-period">
              <time dateTime={academicRecord.period.start} className="education-period-start">
                {academicRecord.period.start}
              </time>
              <span className="education-period-dash">—</span>
              <time dateTime={academicRecord.period.end} className="education-period-end">
                {academicRecord.period.end}
              </time>
            </p>
            <p className="education-location">{academicRecord.location}</p>
          </div>

          <div className="education-details">
            <h3 id="education-degree" className="education-degree">
              {profile.education.degree}
            </h3>
            <p className="education-institution">{profile.education.institution}</p>

            <div className="education-supporting">
              <div className="education-detail">
                <h4 className="education-detail-label">Academic focus</h4>
                <p className="education-detail-text">{academicRecord.focus}</p>
              </div>

              <div className="education-detail">
                <h4 className="education-detail-label">Research interests</h4>
                <p className="education-detail-text">{academicRecord.research}</p>
              </div>
            </div>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
