import { motion } from "motion/react";
import { Eye, Zap, Globe, Cpu, Microscope, GitGraph } from "lucide-react";
import { fadeInUp, staggerContainer, staggerItem } from "../animations/transitions";
import "./Research.css";

interface ResearchArea {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  topics: string[];
}

const researchAreas: ResearchArea[] = [
  {
    id: 1,
    title: "Computer Vision",
    description: "Deep learning for visual understanding, segmentation, detection, and representation learning across medical and general domains.",
    icon: <Eye size={24} strokeWidth={1.5} />,
    topics: ["Segmentation", "Detection", "Classification", "Self-Supervised Learning", "Medical Imaging"],
  },
  {
    id: 2,
    title: "Video Understanding",
    description: "Temporal reasoning, action recognition, and hallucination mitigation in video-language models.",
    icon: <Zap size={24} strokeWidth={1.5} />,
    topics: ["Temporal Segmentation", "Video QA", "Hallucination Reduction", "Action Recognition", "Moment Localization"],
  },
  {
    id: 3,
    title: "Remote Sensing & Earth Observation",
    description: "Multispectral, SAR, and multitemporal analysis for environmental monitoring and geospatial intelligence.",
    icon: <Globe size={24} strokeWidth={1.5} />,
    topics: ["Multispectral Analysis", "SAR Processing", "Change Detection", "Land Cover Classification", "Time Series Analysis"],
  },
  {
    id: 4,
    title: "Edge AI and Tiny ML",
    description: "Developing lightweight machine learning systems for resource-constrained devices, focusing on efficient inference, model optimisation and on-device intelligence.",
    icon: <Cpu size={24} strokeWidth={1.5} />,
    topics: ["Edge Computing", "TinyML", "Model Quantization", "On-device AI"],
  },
  {
    id: 5,
    title: "Medical Image Processing",
    description: "Exploring computational methods for analysing medical imagery, with an emphasis on image enhancement, segmentation, feature extraction and AI-assisted diagnostics.",
    icon: <Microscope size={24} strokeWidth={1.5} />,
    topics: ["Image Segmentation", "Computer Vision", "Medical Imaging", "Deep Learning"],
  },
  {
    id: 6,
    title: "Knowledge Graphs",
    description: "Investigating structured knowledge representation and semantic relationships to enable contextual reasoning, information retrieval and intelligent systems.",
    icon: <GitGraph size={24} strokeWidth={1.5} />,
    topics: ["Knowledge Representation", "Graph Databases", "Semantic Reasoning", "Graph RAG"],
  },
];

export function Research() {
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
            Focus areas spanning computer vision, video understanding, remote sensing, and the foundations of reliable intelligent systems.
          </p>
        </motion.div>

        <motion.div
          className="research-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          role="list"
          aria-label="Research areas"
        >
          {researchAreas.map((area) => (
            <motion.article
              key={area.id}
              className="research-card"
              variants={staggerItem}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              role="listitem"
            >
              <div className="research-icon" aria-hidden="true">
                {area.icon}
              </div>
              <h3 className="research-title">{area.title}</h3>
              <p className="research-description">{area.description}</p>
              <ul className="research-topics" role="list">
                {area.topics.map((topic) => (
                  <li key={topic} className="topic-tag">{topic}</li>
                ))}
              </ul>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}