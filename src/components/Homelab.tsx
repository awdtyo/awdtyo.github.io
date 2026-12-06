import { motion } from "motion/react";
import { Server, Network, FlaskConical, HardDrive, Monitor, Zap, Cpu } from "lucide-react";
import {
  homelabHardware,
  homelabServices,
  homelabInfoCategories,
} from "../data/homelab";
import { fadeInUp, staggerContainer, staggerItem, textRevealVariants } from "../animations/transitions";
import "./Homelab.css";

export function Homelab() {
  const hardwareImages: Record<string, string> = {
    "Raspberry Pi 5": "https://images.raspberrypi.com/products/114/1200/114.png",
    "Arduino Uno Q": "https://docs.arduino.cc/static/6b8c3b8e9c5b4a2e8f7c9d4e1a2b3c4d/uno_r4_wifi.webp",
    ESP32: "https://docs.espressif.com/projects/esp-idf/en/latest/_images/esp32-devkitc-1-v4.1.png",
    "Raspberry Pi Pico": "https://images.raspberrypi.com/products/93/1200/93.png",
  };

  const hardwareImagesAlt: Record<string, string> = {
    "Raspberry Pi 5": "Raspberry Pi 5 single-board computer with GPIO header",
    "Arduino Uno Q": "Arduino Uno R4 WiFi microcontroller board",
    ESP32: "ESP32 development board with Wi-Fi and Bluetooth",
    "Raspberry Pi Pico": "Raspberry Pi Pico microcontroller board",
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
                    <div className="hardware-image-wrapper" aria-hidden="true">
                      <img
                        src={hardwareImages[item.name]}
                        alt={hardwareImagesAlt[item.name]}
                        className="hardware-image"
                        loading="lazy"
                        width={120}
                        height={90}
                      />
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
              <svg viewBox="0 0 520 380" className="diagram-svg" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <filter id="softGlow">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Hardware Group */}
                <g className="diagram-group hardware-group">
                  <rect x="20" y="20" width="220" height="340" rx="8" fill="none" stroke="#C6A66B" strokeWidth="0.8" opacity="0.3" strokeDasharray="6,8" />
                  <text x="130" y="48" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#C6A66B" fontWeight="500" letterSpacing="0.05em">HARDWARE</text>

                  {/* Raspberry Pi 5 - Central Hub */}
                  <g className="diagram-node central" filter="url(#softGlow)">
                    <circle cx="130" cy="100" r="55" fill="none" stroke="#C6A66B" strokeWidth="1.5" strokeDasharray="8,6" opacity="0.4" />
                    <circle cx="130" cy="100" r="38" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" opacity="0.95" />
                    <text x="130" y="102" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">Raspberry Pi 5</text>
                    <text x="130" y="118" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">Central Hub</text>
                  </g>

                  {/* Raspberry Pi Pico */}
                  <g className="diagram-node hardware">
                    <circle cx="55" cy="200" r="35" fill="#1a1a2e" stroke="#3a7bd5" strokeWidth="1.2" />
                    <text x="55" y="198" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#3a7bd5" fontWeight="600">Raspberry Pi Pico</text>
                    <text x="55" y="216" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">MCU</text>
                  </g>

                  {/* Arduino Uno Q */}
                  <g className="diagram-node hardware">
                    <circle cx="205" cy="200" r="35" fill="#1a1a2e" stroke="#e8a84d" strokeWidth="1.2" />
                    <text x="205" y="198" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#e8a84d" fontWeight="600">Arduino Uno Q</text>
                    <text x="205" y="216" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">MCU</text>
                  </g>

                  {/* ESP32 */}
                  <g className="diagram-node hardware">
                    <circle cx="130" cy="280" r="35" fill="#1a1a2e" stroke="#5aa3e8" strokeWidth="1.2" />
                    <text x="130" y="278" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#5aa3e8" fontWeight="600">ESP32</text>
                    <text x="130" y="296" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">Wi-Fi / BT</text>
                  </g>

                  {/* Connection lines from Pi 5 to hardware */}
                  <g className="diagram-connections hardware-links" stroke="#C6A66B" strokeWidth="1" opacity="0.25" strokeDasharray="5,5">
                    <line x1="130" y1="138" x2="55" y2="165" />
                    <line x1="130" y1="138" x2="205" y2="165" />
                    <line x1="130" y1="138" x2="130" y2="245" />
                  </g>
                </g>

                {/* Services Group */}
                <g className="diagram-group services-group">
                  <rect x="270" y="20" width="230" height="340" rx="8" fill="none" stroke="#C6A66B" strokeWidth="0.8" opacity="0.3" strokeDasharray="6,8" />
                  <text x="385" y="48" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#C6A66B" fontWeight="500" letterSpacing="0.05em">SERVICES</text>

                  {/* NAS */}
                  <g className="diagram-node service">
                    <rect x="285" y="80" width="160" height="40" rx="6" fill="#1a1a2e" stroke="#5aa3e8" strokeWidth="1.2" />
                    <text x="365" y="104" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#5aa3e8" fontWeight="600">Network Attached Storage (NAS)</text>
                  </g>

                  {/* Jellyfin */}
                  <g className="diagram-node service">
                    <rect x="285" y="135" width="160" height="40" rx="6" fill="#1a1a2e" stroke="#5de85d" strokeWidth="1.2" />
                    <text x="365" y="159" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#5de85d" fontWeight="600">Jellyfin Media Server</text>
                  </g>

                  {/* Vaultwarden */}
                  <g className="diagram-node service">
                    <rect x="285" y="190" width="160" height="40" rx="6" fill="#1a1a2e" stroke="#e8a84d" strokeWidth="1.2" />
                    <text x="365" y="214" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#e8a84d" fontWeight="600">Vaultwarden Password Manager</text>
                  </g>

                  {/* OpenMausBot */}
                  <g className="diagram-node service">
                    <rect x="285" y="245" width="160" height="40" rx="6" fill="#1a1a2e" stroke="#e84d4d" strokeWidth="1.2" />
                    <text x="365" y="269" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#e84d4d" fontWeight="600">OpenMausBot</text>
                  </g>

                  {/* Athena */}
                  <g className="diagram-node service">
                    <rect x="285" y="300" width="160" height="40" rx="6" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.2" />
                    <text x="365" y="324" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="10" fill="#C6A66B" fontWeight="600">Athena — Personal AI Assistant</text>
                  </g>

                  {/* Connection lines from central hub to services group */}
                  <g className="diagram-connections service-links" stroke="#C6A66B" strokeWidth="1" opacity="0.25" strokeDasharray="6,6">
                    <line x1="185" y1="100" x2="270" y2="100" />
                    <line x1="185" y1="100" x2="270" y2="155" />
                    <line x1="185" y1="100" x2="270" y2="210" />
                    <line x1="185" y1="100" x2="270" y2="265" />
                    <line x1="185" y1="100" x2="270" y2="320" />
                  </g>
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