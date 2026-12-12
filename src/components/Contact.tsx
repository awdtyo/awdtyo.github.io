import { motion } from "motion/react";
import { useState, useRef } from "react";
import { ArrowRight, Send, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { GithubIcon, LinkedinIcon, MailIcon } from "./SocialIcons";
import { profile } from "../data/profile";
import { links } from "../data/links";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import { GlassButton, GlassCard } from "./liquid-glass";
import "./Contact.css";

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    _gotcha: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!validateEmail(formData.email)) newErrors.email = "Invalid email format";
    if (!formData.subject.trim()) newErrors.subject = "Subject is required";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    if (formData._gotcha) newErrors._gotcha = "Spam detected";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateForm()) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch(links.formspree, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _gotcha: formData._gotcha,
          _replyto: formData.email,
        }),
      });

      if (response.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "", _gotcha: "" });
        formRef.current?.reset();
      } else {
        const data = await response.json().catch(() => ({}));
        setStatus("error");
        setErrorMessage(data.error || "Submission failed. Please try again.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please check your connection and try again.");
    }
  };

  const inputClasses = (name: string) =>
    `form-input ${errors[name] ? "form-input-error" : ""}`;

  const textareaClasses = (name: string) =>
    `form-textarea ${errors[name] ? "form-input-error" : ""}`;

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
                    <span className="method-value">linkedin.com/in/awdtyo</span>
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
            <GlassCard className="contact-form-wrapper-card" material="clear">
              <form
                ref={formRef}
                className="contact-form"
                onSubmit={handleSubmit}
                noValidate
              >
              {status === "success" && (
                <motion.div
                  className="form-status success"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <CheckCircle size={24} strokeWidth={2} aria-hidden="true" />
                  <div>
                    <h4>Message sent successfully</h4>
                    <p>Thank you for reaching out. I'll get back to you soon.</p>
                  </div>
                </motion.div>
              )}

              {status === "error" && (
                <motion.div
                  className="form-status error"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AlertCircle size={24} strokeWidth={2} aria-hidden="true" />
                  <div>
                    <h4>Submission failed</h4>
                    <p>{errorMessage}</p>
                  </div>
                </motion.div>
              )}

              {(status === "idle" || status === "loading" || status === "error") && (
                <>
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Name <span className="required" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      className={inputClasses("name")}
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={status === "loading"}
                      aria-invalid={errors.name ? "true" : "false"}
                      aria-describedby={errors.name ? "name-error" : undefined}
                    />
                    {errors.name && (
                      <span id="name-error" className="form-error" role="alert">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email" className="form-label">
                      Email <span className="required" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className={inputClasses("email")}
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={status === "loading"}
                      aria-invalid={errors.email ? "true" : "false"}
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                    {errors.email && (
                      <span id="email-error" className="form-error" role="alert">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject" className="form-label">
                      Subject <span className="required" aria-hidden="true">*</span>
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      className={inputClasses("subject")}
                      placeholder="What's this about?"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      disabled={status === "loading"}
                      aria-invalid={errors.subject ? "true" : "false"}
                      aria-describedby={errors.subject ? "subject-error" : undefined}
                    />
                    {errors.subject && (
                      <span id="subject-error" className="form-error" role="alert">
                        {errors.subject}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="message" className="form-label">
                      Message <span className="required" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      className={textareaClasses("message")}
                      rows={5}
                      placeholder="Tell me about your project, idea, or question..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                      disabled={status === "loading"}
                      aria-invalid={errors.message ? "true" : "false"}
                      aria-describedby={errors.message ? "message-error" : undefined}
                    />
                    {errors.message && (
                      <span id="message-error" className="form-error" role="alert">
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    name="_gotcha"
                    className="honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData._gotcha}
                    onChange={handleChange}
                    aria-hidden="true"
                  />

                    <GlassButton
                      type="submit"
                      className="form-submit"
                      disabled={status === "loading"}
                      aria-busy={status === "loading"}
                      size="lg"
                      icon={status === "loading" ? (
                        <Loader2 size={18} strokeWidth={2.5} className="spinner" aria-hidden="true" />
                      ) : (
                        <Send size={18} strokeWidth={2.5} aria-hidden="true" />
                      )}
                    >
                      {status === "loading" ? "Sending..." : "Send Message"}
                    </GlassButton>
                </>
              )}

                <p className="form-note">
                  Or email directly at <a href={links.email}>{profile.email}</a>
                </p>
              </form>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}