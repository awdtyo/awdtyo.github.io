export interface Writing {
  id: number;
  title: string;
  description: string;
  category: string;
  date: string;
  readTime: string;
  link?: string;
  external: boolean;
  featured: boolean;
}

export const writings: Writing[] = [
  {
    id: 1,
    title: "On the Nature of Consciousness in Advaita Vedanta",
    description: "An exploration of non-dual consciousness through the lens of classical Indian philosophy and its resonance with modern theories of mind.",
    category: "Philosophy · Advaita Vedanta",
    date: "2024",
    readTime: "12 min",
    external: false,
    featured: true,
  },
  {
    id: 2,
    title: "Latent Spaces and the Structure of Understanding",
    description: "How high-dimensional representations in neural networks mirror philosophical concepts of abstraction and conceptual space.",
    category: "AI · Philosophy",
    date: "2024",
    readTime: "8 min",
    external: false,
    featured: true,
  },
  {
    id: 3,
    title: "Video Understanding Beyond Frame-Level Analysis",
    description: "Why temporal reasoning requires architectural changes, not just more data. Notes from building hallucination-resistant VQA systems.",
    category: "Computer Vision · Deep Learning",
    date: "2024",
    readTime: "10 min",
    external: false,
    featured: true,
  },
  {
    id: 4,
    title: "Reading the Earth: Multispectral Imagery as Language",
    description: "Treating spectral bands as tokens. How transformer architectures adapt to remote sensing data.",
    category: "Remote Sensing · ML",
    date: "2023",
    readTime: "7 min",
    external: false,
    featured: false,
  },
  {
    id: 5,
    title: "The Craft of Building Intelligent Systems",
    description: "Lessons from deploying ML models in production: the gap between benchmark performance and real-world reliability.",
    category: "Software Engineering · MLOps",
    date: "2023",
    readTime: "9 min",
    external: false,
    featured: false,
  },
  {
    id: 6,
    title: "Substack: Aditya Sarkar",
    description: "Long-form writing on AI, philosophy, and the intersection of technology and contemplative traditions.",
    category: "Publication",
    date: "Ongoing",
    readTime: "—",
    link: "https://adityasarkar.substack.com",
    external: true,
    featured: false,
  },
];