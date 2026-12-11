import { motion } from "motion/react";
import { ExternalLink, Clock, Tag } from "lucide-react";
import { BookOpenIcon } from "./SocialIcons";
import { writings } from "../data/writing";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import "./Writing.css";

export function Writing() {
  return (
    <section id="writing" className="writing section" aria-labelledby="writing-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">05</span>
          <h2 id="writing-heading" className="section-title">
            Writing
          </h2>
          <p className="section-description">
            Essays and notes on AI, philosophy, technology, and the intersections between them.
          </p>
        </motion.div>

        <motion.div
          className="writing-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          role="list"
          aria-label="Writing entries"
        >
          {writings.map((entry) => (
            <motion.article
              key={entry.id}
              className={`writing-card ${entry.external ? "external" : ""}`}
              variants={staggerItem}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              role="listitem"
            >
              {entry.featured && (
                <span className="writing-badge">Featured</span>
              )}
              <h3 className="writing-title">
                {entry.external ? (
                  <a
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="writing-link"
                    aria-label={`Read ${entry.title} on Substack`}
                  >
                    {entry.title}
                    <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                  </a>
                ) : (
                  entry.title
                )}
              </h3>
              <p className="writing-description">{entry.description}</p>
              <div className="writing-meta">
                <span className="writing-category">
                  <Tag size={12} strokeWidth={2} aria-hidden="true" />
                  {entry.category}
                </span>
                <span className="writing-date">
                  <Clock size={12} strokeWidth={2} aria-hidden="true" />
                  <time>{entry.date}</time>
                </span>
                {!entry.external && (
                  <span className="writing-read-time">
                    <BookOpenIcon size={12} strokeWidth={2} aria-hidden="true" />
                    {entry.readTime} read
                  </span>
                )}
              </div>
              {entry.external && entry.link && (
                <a
                  href={entry.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary writing-cta"
                  aria-label={`Visit ${entry.title}`}
                >
                  Read on Substack
                  <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              )}
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}