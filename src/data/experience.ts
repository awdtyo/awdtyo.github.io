export interface Experience {
  id: number;
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string[];
  technicalHighlights: string[];
  tags: string[];
  type: "research" | "work" | "project";
}

export const experiences: Experience[] = [
  {
    id: 1,
    role: "Research Intern",
    organization: "Jadavpur University",
    period: "October 2026 – Present",
    location: "Kolkata, India",
    description: [
      "Developing a dual-encoder binary-mask segmentation model for colorectal polyp segmentation, combining ConvNeXt and Meta-Polyp CAFormer with per-stage fusion and a U-Net decoder.",
      "Achieved best Dice coefficient of 0.9262 and best IoU of 0.8752 across Kvasir, ColonDB, ClinicDB, ETIS, and CVC-300 datasets.",
      "Sole researcher on the project, currently developing an LLM-based natural-language reporting stage for segmentation outputs.",
    ],
    technicalHighlights: [
      "Dual-encoder architecture (ConvNeXt + CAFormer)",
      "Per-stage feature fusion",
      "U-Net decoder with binary mask output",
      "LLM-based reporting integration",
    ],
    tags: ["Computer Vision", "Medical Imaging", "Deep Learning", "PyTorch", "Image Segmentation"],
    type: "research",
  },
  {
    id: 2,
    role: "Research Intern",
    organization: "National Institute of Technology, Durgapur",
    period: "July 2026 – September 2026",
    location: "Durgapur, India",
    description: [
      "Query-Adaptive Multimodal VideoQA: Proposed and implemented a query-adaptive multimodal VideoQA framework achieving 93.34% accuracy across MovieChat-1k, ActivityNetQA, and MusicAVQA with reduced latency through query-specific retrieval and execution.",
      "Five specialized branches: temporal, spatial, spatio-temporal, counting, and audio, with shared BGE + BM25 hybrid retrieval over ChromaDB, integrating CLIP, Grounding DINO, RT-DETR, Whisper, and AST.",
      "VideoQA with Knowledge Graphs: Proposed and implemented a VideoQA framework integrating Qwen2.5-VL, Whisper, PANNs, and NetworkX for structured reasoning over video content.",
      "Conducted ablations on caching, reranking, and retrieval scope to optimize performance.",
    ],
    technicalHighlights: [
      "Query-adaptive multimodal routing (5 branches)",
      "BGE + BM25 hybrid retrieval with ChromaDB",
      "CLIP, Grounding DINO, RT-DETR, Whisper, AST integration",
      "Knowledge Graph reasoning with Qwen2.5-VL and NetworkX",
      "Caching, reranking, and retrieval scope ablations",
    ],
    tags: ["Video Understanding", "Multimodal AI", "VideoQA", "RAG", "Knowledge Graphs", "Retrieval Systems"],
    type: "research",
  },
];