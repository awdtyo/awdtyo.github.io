import { motion } from "motion/react";
import { Brain, Eye, Zap, Globe, Search, Lightbulb } from "lucide-react";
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
    title: "Intelligent Systems",
    description: "Architectures for reasoning, retrieval-augmented generation, and reliable AI deployment.",
    icon: <Brain size={24} strokeWidth={1.5} />,
    topics: ["RAG Systems", "Agent Architectures", "Model Evaluation", "MLOps", "Reliability Engineering"],
  },
  {
    id: 5,
    title: "Machine Learning Theory",
    description: "Representation learning, generalization, and the theoretical foundations of deep learning.",
    icon: <Lightbulb size={24} strokeWidth={1.5} />,
    topics: ["Representation Learning", "Generalization", "Optimization", "Information Theory", "Scaling Laws"],
  },
  {
    id: 6,
    title: "Natural Language Interfaces",
    description: "Bridging human language with structured data and complex reasoning tasks.",
    icon: <Search size={24} strokeWidth={1.5} />,
    topics: ["Semantic Parsing", "Text-to-SQL", "Code Generation", "Multi-Modal Reasoning", "Query Understanding"],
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