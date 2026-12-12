import { motion, useReducedMotion } from "motion/react";
import { fadeInUp } from "../animations/transitions";
import { GlassCard } from "./liquid-glass";
import "./Research.css";

interface ResearchArea {
  id: number;
  title: string;
  description: string;
}

const researchAreas: ResearchArea[] = [
  {
    id: 1,
    title: "Computer Vision",
    description: "Visual recognition, feature extraction and image understanding.",
  },
  {
    id: 2,
    title: "Deep Neural Networks",
    description: "Representation learning, neural architectures and optimization.",
  },
  {
    id: 3,
    title: "Video Understanding",
    description: "Temporal reasoning, video retrieval and multimodal analysis.",
  },
  {
    id: 4,
    title: "Medical Image Processing",
    description: "Biomedical imaging, segmentation and anomaly detection.",
  },
  {
    id: 5,
    title: "Edge AI & TinyML",
    description: "Model efficiency, quantization and embedded inference.",
  },
  {
    id: 6,
    title: "Knowledge Graphs",
    description: "Knowledge representation, graph structures and reasoning.",
  },
];

function padIndex(id: number): string {
  return String(id).padStart(2, "0");
}

export function Research() {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <section id="research" className="research section section-sm" aria-labelledby="research-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">03</span>
          <h2 id="research-heading" className="section-title">
            Research Interests
          </h2>
          <p className="section-description">
            Six interconnected areas spanning visual intelligence, representation
            learning and efficient, structured systems.
          </p>
        </motion.div>

        <div className="research-grid" role="list" aria-label="Research interest areas">
          {researchAreas.map((area, index) => (
            <GlassCard
              key={area.id}
              className="research-card"
              material="clear"
              live={false}
            >
              <motion.div
                role="listitem"
                tabIndex={0}
                aria-labelledby={`research-area-${area.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.5,
                  delay: prefersReducedMotion ? 0 : index * 0.06,
                  ease: [0.4, 0, 0.2, 1],
                }}
              >
                <span className="research-card-number" aria-hidden="true">
                  {padIndex(area.id)}
                </span>
                <div className="research-card-body">
                  <h3 id={`research-area-${area.id}`} className="research-card-title">
                    {area.title}
                  </h3>
                  <p className="research-card-description">{area.description}</p>
                </div>
              </motion.div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
