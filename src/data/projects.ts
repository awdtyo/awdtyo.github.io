export interface Project {
  id: number;
  number: number;
  title: string;
  category: string;
  description: string;
  highlights: string[];
  technologies: string[];
  tags: string[];
  githubUrl: string;
  caseStudyUrl?: string;
  visualType: "rocket-trajectory" | "satellite-query" | "apollo-dsky" | "orbital-scheduling" | "diffusion-process" | "agent-workflow";
}

export const projects: Project[] = [
  {
    id: 1,
    number: 1,
    title: "Rocket Launch Anomaly Detection",
    category: "Computer Vision · Unsupervised Learning",
    description:
      "An unsupervised video anomaly detection system for rocket ascent footage. Trained exclusively on normal launch videos, it learns typical plume, debris and vehicle behaviour, then identifies anomalous footage through reconstruction error without requiring labelled failure examples.",
    highlights: [
      "GRU autoencoder trained on 10 normal launches, with 3 held out for validation",
      "33-dimensional plume and motion feature extraction via optical flow and ROI tracking",
      "Alarm fires on CRS-7; Challenger peaks above the normal range but stays under its own threshold",
      "CRS-7 error peak reaches ~16× the pooled normal 95th-percentile error",
      "Documented blind spot: immediate-liftoff failures (e.g., Antares Orb-3)",
    ],
    technologies: ["Python", "PyTorch", "OpenCV", "PySceneDetect", "NumPy"],
    tags: ["Computer Vision", "PyTorch", "Unsupervised Learning", "Anomaly Detection", "GRU", "Video Analysis"],
    githubUrl: "https://github.com/awdtyo/Rocket-Launch-Anomaly-Detection-using-CV",
    caseStudyUrl: "/projects/rocket-launch-anomaly-detection",
    visualType: "rocket-trajectory",
  },
  {
    id: 2,
    number: 2,
    title: "SatQuery AI",
    category: "Agentic AI · Remote Sensing · Vision-Language Models",
    description:
      "An agentic vision-language assistant for Earth observation that allows users to query satellite imagery using natural language. A controller validates incoming imagery, classifies the task and routes it to specialized vision-language components to produce evidence-grounded answers and execution traces. Designed for satellite VQA, optical-SAR fusion, bi-temporal change analysis, grounding and counting.",
    highlights: [
      "Controller-based specialist routing with registry pattern",
      "QLoRA fine-tuning of Qwen2-VL-2B for satellite domain",
      "Structured execution traces for transparency",
      "Supports Sentinel-2 optical, SAR, and multitemporal queries",
      "FastAPI backend with React/TypeScript frontend and Gradio interface",
    ],
    technologies: ["Python", "PyTorch", "Qwen2-VL", "QLoRA", "FastAPI", "React", "TypeScript", "Gradio", "Rasterio"],
    tags: ["Remote Sensing", "Agentic AI", "Vision-Language Models", "Qwen2-VL", "QLoRA", "Satellite Imagery", "FastAPI"],
    githubUrl: "https://github.com/awdtyo/SatQueryAI-SIH26",
    caseStudyUrl: "/projects/satquery-ai",
    visualType: "satellite-query",
  },
  {
    id: 3,
    number: 3,
    title: "MoonKnight",
    category: "Embedded Systems · Aerospace Simulation",
    description:
      "An ESP32-based hardware simulation of the Apollo Guidance Computer's DSKY interface and the final descent programs of the Apollo 11 lunar landing. Recreates the verb/noun display convention, descent-program sequence and crew PRO (Proceed) interaction using an SSD1306 OLED display and MPU6050 motion sensor. Tap gestures detected through the accelerometer control the interface instead of physical buttons. This is a behavioural simulation, not a port of the original AGC assembly code.",
    highlights: [
      "DSKY verb/noun display convention on SSD1306 OLED",
      "Apollo 11 descent program sequence (P63/P64/P66/P67)",
      "MPU6050 tap-gesture interaction replacing physical keys",
      "I2C communication with embedded C/C++ on ESP32",
      "Behavioural simulation of AGC descent logic",
    ],
    technologies: ["C/C++", "ESP32", "MPU6050", "SSD1306", "I2C", "Arduino Framework"],
    tags: ["Embedded Systems", "ESP32", "Aerospace", "Microcontrollers", "Hardware", "Simulation"],
    githubUrl: "https://github.com/awdtyo/MoonKnight",
    visualType: "apollo-dsky",
  },
  {
    id: 4,
    number: 4,
    title: "Argus",
    category: "Reinforcement Learning · Space Systems",
    description:
      "An RL-based system for autonomous task scheduling on agile Earth-observation satellites. The agent makes sequential image-or-skip decisions as ground targets pass through a satellite's visibility window, while operating under changing onboard storage and battery constraints. Includes a custom Gymnasium environment, baseline policies, PPO training, controlled evaluation, and real-time orbital visualization. Developed as a SuperNova 2026 hackathon submission.",
    highlights: [
      "Custom Gymnasium environment for satellite scheduling",
      "PPO agent with resource-constrained decision making",
      "Real-time orbital visualization with ground track rendering",
      "Comparative evaluation against greedy and oracle baselines",
      "Storage and battery constraint modeling",
    ],
    technologies: ["Python", "PyTorch", "Gymnasium", "Stable Baselines3", "Matplotlib", "NumPy"],
    tags: ["Reinforcement Learning", "PPO", "Space Technology", "Satellite Scheduling", "Gymnasium", "Simulation"],
    githubUrl: "https://github.com/awdtyo/Argus",
    visualType: "orbital-scheduling",
  },
  {
    id: 5,
    number: 5,
    title: "TinyDiffusion",
    category: "Edge AI · Generative Models · Embedded ML",
    description:
      "A compact conditional diffusion model designed to perform image generation entirely offline on an ESP32 DevKit V1, without external PSRAM. End-to-end pipeline from training a tiny class-conditional CNN on MNIST to DDPM training, DDIM sampling, INT8 quantization, and embedded deployment using TensorFlow Lite Micro.",
    highlights: [
      "Conditional CNN with ~3,277 parameters for MNIST",
      "DDPM training with DDIM sampling (50 steps → 10 steps)",
      "INT8 post-training quantization via TensorFlow Lite Micro",
      "ESP-NN acceleration on ESP32-WROOM-32",
      "On-device generation displayed on SSD1306 OLED",
    ],
    technologies: ["Python", "TensorFlow", "TensorFlow Lite Micro", "ESP-NN", "C++", "ESP32"],
    tags: ["Edge AI", "Diffusion Models", "Generative AI", "ESP32", "TensorFlow Lite Micro", "Quantization", "Embedded ML"],
    githubUrl: "https://github.com/awdtyo/TinyDiffusion",
    visualType: "diffusion-process",
  },
  {
    id: 6,
    number: 6,
    title: "Multi-Agent Research Tool",
    category: "Agentic AI · Full-Stack Development",
    description:
      "A full-stack, multi-agent research assistant that automates the research process: searching the web, extracting relevant sources, drafting cited reports and critically reviewing the generated output. Uses specialized agents and chains for search, reading, writing and critique. Research progress and generated content are streamed to the frontend token by token using Server-Sent Events.",
    highlights: [
      "Four-agent pipeline: Search → Reader → Writer → Critic",
      "LangGraph orchestration with stateful agent chains",
      "Token-by-token streaming via Server-Sent Events (SSE)",
      "Tavily search + BeautifulSoup extraction",
      "Groq / Gemini provider switching",
      "React/TypeScript frontend with Zustand state management",
    ],
    technologies: ["Python", "LangChain", "LangGraph", "FastAPI", "React", "TypeScript", "Zustand", "Tavily", "BeautifulSoup"],
    tags: ["Agentic AI", "Multi-Agent Systems", "LangGraph", "LangChain", "RAG", "FastAPI", "React", "Research Automation"],
    githubUrl: "https://github.com/awdtyo/Multi-Agent-Research-Tool",
    visualType: "agent-workflow",
  },
];