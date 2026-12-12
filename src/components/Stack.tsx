import { motion } from "motion/react";
import { fadeInUp, staggerContainer, staggerItem, scaleIn } from "../animations/transitions";
import { GlassCard } from "./liquid-glass";
import "./Stack.css";

interface StackCategory {
  title: string;
  items: string[];
  icon?: React.ReactNode;
}

const stackCategories: StackCategory[] = [
  {
    title: "Languages",
    items: ["Python", "C", "C++", "Java", "JavaScript", "TypeScript", "SQL"],
  },
  {
    title: "Frameworks & Libraries",
    items: ["React", "Node.js", "PyTorch", "TensorFlow", "OpenCV", "scikit-learn", "Hugging Face Transformers"],
  },
  {
    title: "Tools & Platforms",
    items: ["Git", "Linux", "Docker", "PostgreSQL", "Redis", "AWS", "Vercel"],
  },
  {
    title: "Domains",
    items: ["Computer Vision", "Deep Learning", "NLP", "Video Understanding", "Remote Sensing", "MLOps", "Software Architecture"],
  },
];

export function Stack() {
  return (
    <section id="stack" className="stack section section-sm" aria-labelledby="stack-heading">
      <div className="container-custom">
        <motion.div
          className="section-header"
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <span className="section-label">04</span>
          <h2 id="stack-heading" className="section-title">
            Technology Stack
          </h2>
          <p className="section-description">
            Technologies and domains I work with across research and engineering projects.
          </p>
        </motion.div>

        <motion.div
          className="stack-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          role="list"
          aria-label="Technology categories"
        >
          {stackCategories.map((category) => (
            <GlassCard
              key={category.title}
              className="stack-category"
              material="clear"
            >
              <motion.div
                variants={staggerItem}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                role="listitem"
              >
                <h3 className="stack-category-title">{category.title}</h3>
                <ul className="stack-items" role="list">
                  {category.items.map((item, i) => (
                    <motion.li
                      key={item}
                      className="stack-item"
                      variants={scaleIn}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      style={{ transitionDelay: `${i * 50}ms` }}
                    >
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </GlassCard>
          ))}
        </motion.div>
      </div>
    </section>
  );
}