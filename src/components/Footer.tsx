import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUp } from "lucide-react";
import { BookOpenIcon, GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { profile } from "../data/profile";
import { socialLinks } from "../data/links";
import "./Footer.css";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 300], [0, 1]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer" role="contentinfo">
      <div className="container-custom">
        <div className="footer-main">
          <div className="footer-brand">
            <motion.span
              className="brand-text"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              AS
            </motion.span>
            <p className="footer-tagline">
              {profile.title}
            </p>
          </div>

          <nav className="footer-social" aria-label="Social links">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label={link.label}
              >
                {link.icon === "github" && <GithubIcon size={20} strokeWidth={2} />}
                {link.icon === "linkedin" && <LinkedinIcon size={20} strokeWidth={2} />}
                {link.icon === "mail" && <MailIcon size={20} strokeWidth={2} />}
                {link.icon === "book-open" && <BookOpenIcon size={20} strokeWidth={2} />}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-divider" aria-hidden="true" />

        <div className="footer-bottom">
          <p className="copyright">
            © {CURRENT_YEAR} {profile.name}. All rights reserved.
          </p>
          <p className="location">
            {profile.location}
          </p>
        </div>

        <motion.button
          className="back-to-top"
          onClick={scrollToTop}
          aria-label="Back to top"
          style={{ opacity }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <ArrowUp size={20} strokeWidth={2.5} aria-hidden="true" />
        </motion.button>
      </div>
    </footer>
  );
}