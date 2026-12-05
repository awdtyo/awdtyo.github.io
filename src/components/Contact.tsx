import { motion } from "motion/react";
import { ArrowRight, Send } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { profile } from "../data/profile";
import { links } from "../data/links";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import "./Contact.css";

export function Contact() {
  return (
    <section id="contact" className="contact section" aria-labelledby="contact-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">07</span>
          <h2 id="contact-heading" className="section-title">
            Get in Touch
          </h2>
          <p className="section-description">
            Open to research collaborations, interesting problems, and conversations about AI, computer vision, and intelligent systems.
          </p>
        </motion.div>

        <motion.div
          className="contact-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div
            className="contact-info"
            variants={staggerItem}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h3 className="contact-title">Let's connect</h3>
            <p className="contact-description">
              Whether you have a research question, a project proposal, or just want to discuss ideas — I'm always open to meaningful conversations.
            </p>

            <ul className="contact-methods" role="list">
              <li>
                <a
                  href={links.email}
                  className="contact-method"
                  aria-label="Send email"
                >
                  <div className="method-icon" aria-hidden="true">
                    <MailIcon size={20} strokeWidth={2} />
                  </div>
                  <div className="method-content">
                    <span className="method-label">Email</span>
                    <span className="method-value">{profile.email}</span>
                  </div>
                  <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-method"
                  aria-label="View GitHub profile"
                >
                  <div className="method-icon" aria-hidden="true">
                    <GithubIcon size={20} strokeWidth={2} />
                  </div>
                  <div className="method-content">
                    <span className="method-label">GitHub</span>
                    <span className="method-value">github.com/awdtyo</span>
                  </div>
                  <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-method"
                  aria-label="View LinkedIn profile"
                >
                  <div className="method-icon" aria-hidden="true">
                    <LinkedinIcon size={20} strokeWidth={2} />
                  </div>
                  <div className="method-content">
                    <span className="method-label">LinkedIn</span>
                    <span className="method-value">linkedin.com/in/aditya-sarkar-awdtyo</span>
                  </div>
                  <ArrowRight size={18} strokeWidth={2.5} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </motion.div>

          <motion.div
            className="contact-form-wrapper"
            variants={staggerItem}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <form className="contact-form" action="https://formspree.io/f/your-form-id" method="POST">
              <div className="form-group">
                <label htmlFor="name" className="form-label">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  placeholder="Your name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="subject" className="form-label">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="form-input"
                  placeholder="What's this about?"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="message" className="form-label">Message</label>
                <textarea
                  id="message"
                  name="message"
                  className="form-textarea"
                  rows={5}
                  placeholder="Tell me about your project, idea, or question..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary form-submit">
                <Send size={18} strokeWidth={2.5} aria-hidden="true" />
                <span>Send Message</span>
              </button>
              <p className="form-note">
                Or email directly at <a href={links.email}>{profile.email}</a>
              </p>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}