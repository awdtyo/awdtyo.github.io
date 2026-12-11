export interface FlagshipProject {
  id: number;
  number: string;
  title: string;
  category: string;
  description: string;
  stack: string[];
  result: string;
  resultLabel: string;
  href: string;
  cta: string;
  primary?: boolean;
}

/*
 * The three flagship entries are deliberately drawn from the existing
 * project and experience records. The two research entries do not have
 * dedicated case study pages, so they link to the Experience section.
 */
export const flagshipProjects: FlagshipProject[] = [
  {
    id: 1,
    number: "01",
    title: "SatQuery AI",
    category: "Satellite imagery · Vision-language models",
    description:
      "A controller-routed assistant that answers questions about Sentinel-2 and Sentinel-1 imagery and returns evidence with an execution trace.",
    stack: ["Qwen2-VL", "QLoRA", "FastAPI", "React"],
    result: "Deployed prototype",
    resultLabel: "4 real specialists · 1 documented stub",
    href: "/projects/satquery-ai",
    cta: "Read the case study",
    primary: true,
  },
  {
    id: 2,
    number: "02",
    title: "Query-adaptive video question answering",
    category: "Video understanding · Research at NIT Durgapur",
    description:
      "A multimodal VideoQA framework that routes each question to temporal, spatial, counting or audio retrieval and reasoning branches.",
    stack: ["Qwen2.5-VL", "CLIP", "Whisper", "ChromaDB"],
    result: "93.34% accuracy",
    resultLabel: "MovieChat-1k · ActivityNetQA · MusicAVQA",
    href: "#experience",
    cta: "See the research record",
  },
  {
    id: 3,
    number: "03",
    title: "Polyp segmentation with generated reports",
    category: "Medical imaging · Research at Jadavpur University",
    description:
      "A dual-encoder segmentation model for colorectal polyps, with an LLM reporting stage that turns the binary mask into a written report.",
    stack: ["ConvNeXt", "CAFormer", "PyTorch"],
    result: "Dice 0.9262 · IoU 0.8752",
    resultLabel: "Kvasir · ColonDB · ClinicDB · ETIS · CVC-300",
    href: "#experience",
    cta: "See the research record",
  },
];
