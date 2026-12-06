import { motion } from "motion/react";
import { ArrowRight, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { Orb } from "@yogesharc/thinking-orbs";
import { octahedron } from "@yogesharc/thinking-orbs/shapes";
import { crosses } from "@yogesharc/thinking-orbs/renders";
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
            <motion.div className="hero-headline" variants={staggerItem}>
              <motion.h1
                id="hero-heading"
                className="hero-headline-line hero-headline-line--primary"
                variants={textRevealVariants}
              >
                {profile.headline.line1}
              </motion.h1>
              <motion.p className="hero-headline-line hero-headline-line--secondary" variants={textRevealVariants}>
                {profile.headline.line2}
              </motion.p>
            </motion.div>

            <motion.div className="hero-badge" variants={staggerItem}>
              <span className="badge-text">Computer Engineering Student</span>
              <span className="badge-separator" aria-hidden="true">·</span>
              <span className="badge-text">AI & Software Developer</span>
              <span className="badge-separator" aria-hidden="true">·</span>
              <span className="badge-text">Research Enthusiast</span>
            </motion.div>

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
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={20} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={links.email}
                className="social-link"
                aria-label="Email"
              >
                <MailIcon size={20} strokeWidth={2} aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>

          <motion.div className="hero-orb" variants={staggerItem}>
            <div className="orb-wrapper">
              <Orb
                state="working"
                variant="gyro"
                size={420}
                speed={0.55}
                shape={octahedron}
                render={crosses}
                density={1.6}
                dotSize={0.85}
                tilt={22}
                label="Thinking"
                className="thinking-orb"
              />
              <motion.p className="orb-label" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.6 }}>
                AN EXPLORING MIND
              </motion.p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}