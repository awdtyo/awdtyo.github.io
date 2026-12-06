import { motion } from "motion/react";
import { Cpu, Server, Network, FlaskConical, HardDrive, Monitor, Zap } from "lucide-react";
import {
  homelabHardware,
  homelabServices,
  homelabInfoCategories,
} from "../data/homelab";
import { fadeInUp, staggerContainer, staggerItem, textRevealVariants } from "../animations/transitions";
import "./Homelab.css";

export function Homelab() {
  const hardwareIcons: Record<string, React.ReactNode> = {
    "Raspberry Pi 5": <Cpu size={24} strokeWidth={1.5} />,
    "Arduino Uno Q": <Monitor size={24} strokeWidth={1.5} />,
    ESP32: <Zap size={24} strokeWidth={1.5} />,
    "Raspberry Pi Pico": <Cpu size={24} strokeWidth={1.5} />,
  };

  const serviceIcons: Record<string, React.ReactNode> = {
    NAS: <HardDrive size={24} strokeWidth={1.5} />,
    Jellyfin: <Monitor size={24} strokeWidth={1.5} />,
    Vaultwarden: <Server size={24} strokeWidth={1.5} />,
    OpenMausBot: <Zap size={24} strokeWidth={1.5} />,
    Athena: <Cpu size={24} strokeWidth={1.5} />,
  };

  return (
    <section id="homelab" className="homelab section" aria-labelledby="homelab-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">03</span>
          <motion.div className="homelab-headline" variants={textRevealVariants}>
            <motion.h2 id="homelab-heading" className="section-title hero-headline-line--primary">
              A place to experiment.
            </motion.h2>
            <motion.p className="hero-headline-line hero-headline-line--secondary">
              Build. Tinker. Self-host.
            </motion.p>
          </motion.div>
          <p className="section-description">
            Exploring infrastructure, automation and hardware experiments through a personal homelab built around single-board computers, microcontrollers and self-hosted services.
          </p>
        </motion.div>

        <motion.div
          className="homelab-content"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div className="homelab-main" variants={staggerItem}>
            <motion.div className="hardware-section" variants={staggerItem}>
              <h3 className="subsection-title">Hardware</h3>
              <div className="hardware-grid" role="list">
                {homelabHardware.map((item) => (
                  <motion.article
                    key={item.id}
                    className="hardware-card"
                    variants={staggerItem}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    role="listitem"
                  >
                    <div className="hardware-icon" aria-hidden="true">
                      {hardwareIcons[item.name] || <Cpu size={24} strokeWidth={1.5} />}
                    </div>
                    <h4 className="hardware-name">{item.name}</h4>
                    <p className="hardware-description">{item.description}</p>
                  </motion.article>
                ))}
              </div>
            </motion.div>

            <motion.div className="services-section" variants={staggerItem}>
              <h3 className="subsection-title">Self-Hosted Services</h3>
              <div className="services-list" role="list">
                {homelabServices.map((service) => (
                  <motion.article
                    key={service.id}
                    className="service-card"
                    variants={staggerItem}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    role="listitem"
                  >
                    <div className="service-icon" aria-hidden="true">
                      {serviceIcons[service.name] || <Server size={20} strokeWidth={1.5} />}
                    </div>
                    <div className="service-content">
                      <h4 className="service-name">{service.name}</h4>
                      <p className="service-description">{service.description}</p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div className="homelab-visual" variants={staggerItem}>
            <div className="visual-diagram" aria-hidden="true" role="img" aria-label="Homelab architecture overview">
              <svg viewBox="0 0 400 300" className="diagram-svg" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C6A66B" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#C6A66B" stopOpacity="0.1" />
                  </linearGradient>
                  <filter id="softGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Central hub - Raspberry Pi 5 */}
                <g className="diagram-node central" filter="url(#softGlow)">
                  <circle cx="200" cy="150" r="50" fill="none" stroke="#C6A66B" strokeWidth="1.5" strokeDasharray="6,4" opacity="0.5" />
                  <circle cx="200" cy="150" r="32" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1" opacity="0.9" />
                  <text x="200" y="155" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#C6A66B" fontWeight="500">RPi 5</text>
                  <text x="200" y="168" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#858585">Hub</text>
                </g>

                {/* Hardware nodes */}
                <g className="diagram-node hardware" opacity="0.8">
                  <circle cx="80" cy="80" r="24" fill="#1a1a2e" stroke="#3a7bd5" strokeWidth="1" />
                  <text x="80" y="84" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#3a7bd5" fontWeight="500">Pi Pico</text>
                  <text x="80" y="95" textAnchor="middle" fontFamily="monospace" fontSize="6" fill="#858585">MCU</text>
                </g>

                <g className="diagram-node hardware" opacity="0.8">
                  <circle cx="320" cy="80" r="24" fill="#1a1a2e" stroke="#e8a84d" strokeWidth="1" />
                  <text x="320" y="84" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#e8a84d" fontWeight="500">Arduino</text>
                  <text x="320" y="95" textAnchor="middle" fontFamily="monospace" fontSize="6" fill="#858585">MCU</text>
                </g>

                <g className="diagram-node hardware" opacity="0.8">
                  <circle cx="80" cy="220" r="24" fill="#1a1a2e" stroke="#5aa3e8" strokeWidth="1" />
                  <text x="80" y="224" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#5aa3e8" fontWeight="500">ESP32</text>
                  <text x="80" y="235" textAnchor="middle" fontFamily="monospace" fontSize="6" fill="#858585">WiFi/BT</text>
                </g>

                {/* Service nodes */}
                <g className="diagram-node service" opacity="0.7">
                  <rect x="270" y="190" width="80" height="24" rx="4" fill="#1a1a2e" stroke="#5de85d" strokeWidth="1" />
                  <text x="310" y="206" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#5de85d" fontWeight="500">Jellyfin</text>
                </g>

                <g className="diagram-node service" opacity="0.7">
                  <rect x="270" y="220" width="80" height="24" rx="4" fill="#1a1a2e" stroke="#e8a84d" strokeWidth="1" />
                  <text x="310" y="236" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#e8a84d" fontWeight="500">Vaultwarden</text>
                </g>

                <g className="diagram-node service" opacity="0.7">
                  <rect x="50" y="190" width="80" height="24" rx="4" fill="#1a1a2e" stroke="#5aa3e8" strokeWidth="1" />
                  <text x="90" y="206" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#5aa3e8" fontWeight="500">NAS</text>
                </g>

                <g className="diagram-node service" opacity="0.7">
                  <rect x="50" y="220" width="80" height="24" rx="4" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1" />
                  <text x="90" y="236" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#C6A66B" fontWeight="500">Athena</text>
                </g>

                <g className="diagram-node service" opacity="0.7">
                  <rect x="160" y="260" width="80" height="24" rx="4" fill="#1a1a2e" stroke="#e84d4d" strokeWidth="1" />
                  <text x="200" y="276" textAnchor="middle" fontFamily="monospace" fontSize="7" fill="#e84d4d" fontWeight="500">OpenMausBot</text>
                </g>

                {/* Connection lines - subtle, not implying full topology */}
                <g className="diagram-connections" stroke="#C6A66B" strokeWidth="0.8" opacity="0.3" strokeDasharray="4,6">
                  <line x1="200" y1="118" x2="80" y2="104" />
                  <line x1="200" y1="118" x2="320" y2="104" />
                  <line x1="200" y1="182" x2="80" y2="196" />
                  <line x1="200" y1="182" x2="50" y2="214" />
                  <line x1="200" y1="182" x2="270" y2="202" />
                  <line x1="200" y1="182" x2="270" y2="232" />
                  <line x1="200" y1="182" x2="200" y2="260" />
                </g>
              </svg>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="homelab-info-strip"
          variants={staggerItem}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <div className="info-strip-grid">
            {homelabInfoCategories.map((category) => (
              <div key={category.label} className="info-item">
                <div className="info-icon" aria-hidden="true">
                  {category.icon === "cpu" && <Cpu size={18} strokeWidth={1.5} />}
                  {category.icon === "server" && <Server size={18} strokeWidth={1.5} />}
                  {category.icon === "network" && <Network size={18} strokeWidth={1.5} />}
                  {category.icon === "flask-conical" && <FlaskConical size={18} strokeWidth={1.5} />}
                </div>
                <div className="info-content">
                  <span className="info-count">{category.count}</span>
                  <span className="info-label">{category.label}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}