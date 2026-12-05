export interface Experience {
  id: number;
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string[];
  technologies: string[];
  type: "research" | "work" | "project";
}

export const experiences: Experience[] = [
  {
    id: 1,
    role: "Research Assistant — Computer Vision",
    organization: "Amity University Kolkata",
    period: "2024 — Present",
    location: "Kolkata, India",
    description: [
      "Conducting research on medical image segmentation using deep learning architectures",
      "Developing frameworks for hallucination reduction in video question answering systems",
      "Building natural-language interfaces for satellite imagery analysis",
    ],
    technologies: ["Python", "PyTorch", "OpenCV", "Transformers", "Hugging Face"],
    type: "research",
  },
  {
    id: 2,
    role: "AI Research Intern",
    organization: "Independent Research",
    period: "2023 — 2024",
    location: "Remote",
    description: [
      "Designed and implemented Meta-Polyp for polyp segmentation in colonoscopy images",
      "Developed Video Hallucination Reduction framework with Meta-Harness architecture",
      "Published technical writings on computer vision and ML model evaluation",
    ],
    technologies: ["Python", "PyTorch", "TensorFlow", "scikit-learn", "MLOps"],
    type: "research",
  },
  {
    id: 3,
    role: "Software Engineering Intern",
    organization: "Marketpool Intelligence",
    period: "2023",
    location: "Remote",
    description: [
      "Built full-stack AI-powered commerce recommendation platform",
      "Implemented real-time price tracking and consumer intelligence pipelines",
      "Designed microservices architecture with TypeScript, Node.js, and Python",
    ],
    technologies: ["TypeScript", "React", "Node.js", "Python", "PostgreSQL", "Redis"],
    type: "work",
  },
  {
    id: 4,
    role: "Java Development Project Lead",
    organization: "Defence Asset Readiness System",
    period: "2022 — 2023",
    location: "Academic Project",
    description: [
      "Led development of enterprise asset management system for defence logistics",
      "Implemented Spring Boot microservices with Hibernate ORM",
      "Designed database schema and REST APIs for readiness tracking",
    ],
    technologies: ["Java", "Spring Boot", "Hibernate", "PostgreSQL", "Maven"],
    type: "project",
  },
];