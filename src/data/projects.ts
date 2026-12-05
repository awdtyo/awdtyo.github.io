export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  longDescription?: string;
  techStack: string[];
  year: string;
  github?: string;
  live?: string;
  featured: boolean;
}

export const projects: Project[] = [
  {
    id: 1,
    title: "Meta-Polyp",
    category: "Medical Image Segmentation · Computer Vision Research",
    description: "Deep learning architectures for polyp segmentation in medical imaging. Focus on model evaluation and clinical applicability.",
    longDescription: "Meta-Polyp explores advanced deep learning architectures for automated polyp detection and segmentation in colonoscopy images. The research investigates encoder-decoder architectures, attention mechanisms, and ensemble methods to improve segmentation accuracy across varying polyp morphologies and imaging conditions.",
    techStack: ["Python", "PyTorch", "OpenCV", "scikit-learn", "Medical Imaging"],
    year: "2024",
    github: "https://github.com/awdtyo/meta-polyp",
    featured: true,
  },
  {
    id: 2,
    title: "Video Hallucination Reduction",
    category: "Video Understanding · VQA · Hallucination Mitigation",
    description: "A framework for reducing hallucinations in video question answering through temporal segmentation, query classification, and retrieval-augmented generation.",
    longDescription: "This framework addresses the critical challenge of hallucination in Video Question Answering systems. It employs a Meta-Harness architecture combining temporal segmentation for precise moment localization, query classification for reasoning type identification, and retrieval-augmented generation to ground answers in visual evidence.",
    techStack: ["Python", "PyTorch", "Transformers", "Video Processing", "RAG"],
    year: "2024",
    github: "https://github.com/awdtyo/video-hallucination-reduction",
    featured: true,
  },
  {
    id: 3,
    title: "SatQuery AI",
    category: "Remote Sensing · Multispectral Analysis · NLP",
    description: "Natural-language assistant for remote-sensing and satellite imagery analysis. Supports multispectral, SAR, and multitemporal queries.",
    longDescription: "SatQuery AI enables natural-language interaction with satellite imagery data. The system processes multispectral optical imagery, Synthetic Aperture Radar (SAR) data, and multitemporal sequences to answer complex queries about land cover change, environmental monitoring, and geological features.",
    techStack: ["Python", "PyTorch", "Rasterio", "Transformers", "Geospatial"],
    year: "2024",
    github: "https://github.com/awdtyo/satquery-ai",
    featured: true,
  },
  {
    id: 4,
    title: "Marketpool Intelligence",
    category: "AI Commerce · Consumer Intelligence · Recommendation Systems",
    description: "AI-powered commerce intelligence system for purchasing recommendations, price optimization, and personalized buying decisions.",
    longDescription: "Marketpool Intelligence leverages consumer behavior analytics, price history modeling, and preference learning to provide intelligent purchasing recommendations. The system integrates real-time market data with user profiles to optimize buying decisions across product categories.",
    techStack: ["TypeScript", "React", "Node.js", "Python", "PostgreSQL", "Redis"],
    year: "2023",
    github: "https://github.com/awdtyo/marketpool-intelligence",
    featured: true,
  },
  {
    id: 5,
    title: "Defence Asset Readiness System",
    category: "Enterprise Java · Asset Management · Defence Applications",
    description: "Advanced Java engineering project for asset management and readiness tracking in defence applications.",
    longDescription: "A comprehensive asset management system designed for defence logistics. Implements real-time readiness tracking, maintenance scheduling, inventory management, and reporting modules using enterprise Java patterns and multi-tier architecture.",
    techStack: ["Java", "Spring Boot", "Hibernate", "PostgreSQL", "Maven"],
    year: "2023",
    github: "https://github.com/awdtyo/defence-asset-readiness",
    featured: false,
  },
];