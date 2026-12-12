// @ts-nocheck
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUp } from "lucide-react";
import { BookOpenIcon, GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { profile } from "../data/profile";
import { socialLinks } from "../data/links";
import { GlassButton } from "./liquid-glass";
import "./Footer.css";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { scrollY } = useScroll();
  const scrollOpacity = useTransform(scrollY, [0, 300], [0, 1]);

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
              <GlassButton
                key={link.label}
                asChild
                material="clear"
                size="sm"
                className="footer-social-btn"
                aria-label={link.label}
              >
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.icon === "github" && <GithubIcon size={20} strokeWidth={2} />}
                  {link.icon === "linkedin" && <LinkedinIcon size={20} strokeWidth={2} />}
                  {link.icon === "mail" && <MailIcon size={20} strokeWidth={2} />}
                  {link.icon === "book-open" && <BookOpenIcon size={20} strokeWidth={2} />}
                </a>
              </GlassButton>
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

        <GlassButton
          className="back-to-top bg-[var(--color-accent)] text-[var(--color-bg)]"
          onClick={scrollToTop}
          aria-label="Back to top"
          material="tinted"
          size="sm"
          style={{ opacity: 1 }}
        >
          <ArrowUp size={20} strokeWidth={2.5} aria-hidden="true" />
        </GlassButton>
      </div>
    </footer>
  );
}