import { motion } from "motion/react";
import { ArrowRight, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { profile } from "../data/profile";
import { links } from "../data/links";
import { staggerContainer, staggerItem, textRevealVariants } from "../animations/transitions";
import "./Hero.css";

export function Hero() {
  const scrollToSection = (href: string) => {
    const id = href.slice(1);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="hero section" aria-labelledby="hero-heading">
      <div className="hero-container container-custom">
        <div className="hero-grid">
          <motion.div
            className="hero-content"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            role="region"
            aria-label="Introduction"
          >
            <motion.div className="hero-badge" variants={staggerItem}>
              <span className="badge-text">Computer Engineering Student</span>
              <span className="badge-separator" aria-hidden="true">·</span>
              <span className="badge-text">AI & Software Developer</span>
              <span className="badge-separator" aria-hidden="true">·</span>
              <span className="badge-text">Research Enthusiast</span>
            </motion.div>

            <motion.h1
              id="hero-heading"
              className="hero-name"
              variants={staggerItem}
            >
              <motion.span
                className="name-line"
                variants={textRevealVariants}
              >
                {profile.name}
              </motion.span>
            </motion.h1>

            <motion.div className="hero-description" variants={staggerItem}>
              <motion.p variants={textRevealVariants}>
                {profile.bio}
              </motion.p>
            </motion.div>

            <motion.div className="hero-meta" variants={staggerItem}>
              <div className="meta-item">
                <MapPin size={16} strokeWidth={2} aria-hidden="true" />
                <span>{profile.location}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Education</span>
                <span>{profile.education.degree}, {profile.education.institution} ({profile.education.period})</span>
              </div>
            </motion.div>

            <motion.div className="hero-actions" variants={staggerItem}>
              <button
                onClick={() => scrollToSection("#projects")}
                className="btn btn-primary scroll-indicator"
                aria-label="Scroll to projects"
              >
                <span>View Work</span>
                <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </motion.div>

            <motion.div className="hero-social" variants={staggerItem}>
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="GitHub"
              >
                <GithubIcon size={20} strokeWidth={2} aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={20} strokeWidth={2} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <a
                href={links.email}
                className="social-link"
                aria-label="Email"
              >
                <MailIcon size={20} strokeWidth={2} aria-hidden="true" />
                <span>Email</span>
              </a>
            </motion.div>
          </motion.div>

          <motion.aside className="hero-aside" variants={staggerItem}>
            <div className="aside-card">
              <h3 className="aside-title">Focus Areas</h3>
              <ul className="aside-list" role="list">
                <li>
                  <strong>Computer Vision</strong>
                  <span>Medical imaging, segmentation, detection</span>
                </li>
                <li>
                  <strong>Video Understanding</strong>
                  <span>Temporal reasoning, hallucination reduction</span>
                </li>
                <li>
                  <strong>Remote Sensing</strong>
                  <span>Multispectral, SAR, multitemporal analysis</span>
                </li>
                <li>
                  <strong>Intelligent Systems</strong>
                  <span>RAG, agent architectures, reliability</span>
                </li>
              </ul>
              <a
                href="#projects"
                className="aside-link"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#projects");
                }}
              >
                Explore projects
                <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
              </a>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}