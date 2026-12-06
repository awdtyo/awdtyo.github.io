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
    "Raspberry Pi 5": "/images/hardware/raspberry-pi-5.svg",
    "Arduino Uno Q": "/images/hardware/arduino-uno-q.svg",
    ESP32: "/images/hardware/esp32.svg",
    "Raspberry Pi Pico": "/images/hardware/raspberry-pi-pico.svg",
  };

  const hardwareImagesAlt: Record<string, string> = {
    "Raspberry Pi 5": "Raspberry Pi 5 single-board computer with GPIO header",
    "Arduino Uno Q": "Arduino Uno Q microcontroller board",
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
                        width={320}
                        height={200}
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
              <svg viewBox="0 0 600 480" className="diagram-svg" preserveAspectRatio="xMidYMid meet">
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
                  <rect x="20" y="20" width="260" height="440" rx="10" fill="none" stroke="#C6A66B" strokeWidth="0.8" opacity="0.3" strokeDasharray="8,10" />
                  <text x="150" y="50" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="13" fill="#C6A66B" fontWeight="500" letterSpacing="0.05em">HARDWARE</text>

                  {/* Raspberry Pi 5 - Central Hub */}
                  <g className="diagram-node central" filter="url(#softGlow)">
                    <circle cx="150" cy="120" r="65" fill="none" stroke="#C6A66B" strokeWidth="1.5" strokeDasharray="10,8" opacity="0.4" />
                    <circle cx="150" cy="120" r="48" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" opacity="0.95" />
                    <text x="150" cy="122" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#C6A66B" fontWeight="600">Raspberry Pi 5</text>
                    <text x="150" cy="138" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="9" fill="#858585">Central Hub</text>
                  </g>

                  {/* Raspberry Pi Pico */}
                  <g className="diagram-node hardware">
                    <circle cx="60" cy="240" r="42" fill="#1a1a2e" stroke="#3a7bd5" strokeWidth="1.2" />
                    <text x="60" y="238" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#3a7bd5" fontWeight="600">Raspberry Pi Pico</text>
                    <text x="60" y="256" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">MCU</text>
                  </g>

                  {/* Arduino Uno Q */}
                  <g className="diagram-node hardware">
                    <circle cx="240" cy="240" r="42" fill="#1a1a2e" stroke="#e8a84d" strokeWidth="1.2" />
                    <text x="240" y="238" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#e8a84d" fontWeight="600">Arduino Uno Q</text>
                    <text x="240" y="256" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">MCU</text>
                  </g>

                  {/* ESP32 */}
                  <g className="diagram-node hardware">
                    <circle cx="150" cy="340" r="42" fill="#1a1a2e" stroke="#5aa3e8" strokeWidth="1.2" />
                    <text x="150" y="338" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#5aa3e8" fontWeight="600">ESP32</text>
                    <text x="150" y="356" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="#858585">Wi-Fi / BT</text>
                  </g>

                  {/* Connection lines from Pi 5 to hardware */}
                  <g className="diagram-connections hardware-links" stroke="#C6A66B" strokeWidth="1" opacity="0.25" strokeDasharray="6,6">
                    <line x1="150" y1="168" x2="60" y2="198" />
                    <line x1="150" y1="168" x2="240" y2="198" />
                    <line x1="150" y1="168" x2="150" y2="298" />
                  </g>
                </g>

                {/* Services Group */}
                <g className="diagram-group services-group">
                  <rect x="300" y="20" width="280" height="440" rx="10" fill="none" stroke="#C6A66B" strokeWidth="0.8" opacity="0.3" strokeDasharray="8,10" />
                  <text x="440" y="50" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="13" fill="#C6A66B" fontWeight="500" letterSpacing="0.05em">SELF-HOSTED SERVICES</text>

                  {/* Network Attached Storage (NAS) */}
                  <g className="diagram-node service">
                    <rect x="315" y="80" width="210" height="50" rx="8" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" />
                    <text x="420" y="110" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">Network Attached Storage (NAS)</text>
                  </g>

                  {/* Jellyfin Media Server */}
                  <g className="diagram-node service">
                    <rect x="315" y="145" width="210" height="50" rx="8" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" />
                    <text x="420" y="175" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">Jellyfin Media Server</text>
                  </g>

                  {/* Vaultwarden Password Manager */}
                  <g className="diagram-node service">
                    <rect x="315" y="210" width="210" height="50" rx="8" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" />
                    <text x="420" y="240" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">Vaultwarden Password Manager</text>
                  </g>

                  {/* OpenMausBot */}
                  <g className="diagram-node service">
                    <rect x="315" y="275" width="210" height="50" rx="8" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" />
                    <text x="420" y="305" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">OpenMausBot</text>
                  </g>

                  {/* Athena - Personal AI Assistant */}
                  <g className="diagram-node service">
                    <rect x="315" y="340" width="210" height="50" rx="8" fill="#1a1a2e" stroke="#C6A66B" strokeWidth="1.5" />
                    <text x="420" y="370" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="#C6A66B" fontWeight="600">Athena — Personal AI Assistant</text>
                  </g>

                  {/* Connection lines from central hub to services group */}
                  <g className="diagram-connections service-links" stroke="#C6A66B" strokeWidth="1" opacity="0.25" strokeDasharray="8,8">
                    <line x1="210" y1="120" x2="300" y2="105" />
                    <line x1="210" y1="120" x2="300" y2="170" />
                    <line x1="210" y1="120" x2="300" y2="235" />
                    <line x1="210" y1="120" x2="300" y2="300" />
                    <line x1="210" y1="120" x2="300" y2="365" />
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