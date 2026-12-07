import { motion } from "motion/react";
import "./ProjectVisual.css";

type VisualType =
  | "rocket-trajectory"
  | "satellite-query"
  | "apollo-dsky"
  | "orbital-scheduling"
  | "diffusion-process"
  | "agent-workflow";

interface ProjectVisualProps {
  type: VisualType;
  isFeatured?: boolean;
  isPreview?: boolean;
}

export function ProjectVisual({ type, isFeatured, isPreview }: ProjectVisualProps) {
  const wrapperClass = isPreview ? "project-visual-wrapper preview" : isFeatured ? "project-visual-wrapper featured" : `project-visual-wrapper ${type}`;

  return (
    <div className={wrapperClass} aria-hidden="true">
      {type === "rocket-trajectory" && <RocketTrajectory isFeatured={isFeatured} isPreview={isPreview} />}
      {type === "satellite-query" && <SatelliteQuery isFeatured={isFeatured} isPreview={isPreview} />}
      {type === "apollo-dsky" && <ApolloDSKY isFeatured={isFeatured} isPreview={isPreview} />}
      {type === "orbital-scheduling" && <OrbitalScheduling isFeatured={isFeatured} isPreview={isPreview} />}
      {type === "diffusion-process" && <DiffusionProcess isFeatured={isFeatured} isPreview={isPreview} />}
      {type === "agent-workflow" && <AgentWorkflow isFeatured={isFeatured} isPreview={isPreview} />}
    </div>
  );
}

function RocketTrajectory({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="trajectoryGradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#91B8F2" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#A8C8F5" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E84D4D" stopOpacity="0.9" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Ground */}
      <path d="M0,110 Q50,105 100,110 Q150,115 200,110 L200,120 L0,120 Z" fill="#0E121A" stroke="#1E2430" strokeWidth="0.5" />
      {/* Normal trajectory */}
      <path
        d="M20,100 Q40,70 80,40 Q120,20 160,15 Q180,10 190,20"
        fill="none"
        stroke="#91B8F2"
        strokeWidth="1.5"
        strokeDasharray="4,3"
        opacity="0.5"
      />
      {/* Anomaly trajectory */}
      <path
        d="M20,100 Q40,70 80,40 Q120,20 150,35 Q170,55 185,75"
        fill="none"
        stroke="url(#trajectoryGradient)"
        strokeWidth="2"
        filter="url(#glow)"
      >
        <motion.animate
          attributeName="stroke-dashoffset"
          from="300"
          to="0"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>
      {/* Rocket at top */}
      <g transform="translate(185, 15)">
        <motion.path
          d="M0,0 L-4,10 L4,10 Z"
          fill="#91B8F2"
          animate={{ y: [-3, 3, -3], rotate: [-2, 2, -2] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <rect x="-3" y="10" width="6" height="12" fill="#91B8F2" rx="1" />
        <rect x="-5" y="22" width="10" height="4" fill="#E84D4D" rx="1" />
      </g>
      {/* Anomaly markers */}
      <circle cx="150" cy="35" r="4" fill="#E84D4D" opacity="0.8">
        <motion.animate attributeName="r" from="3" to="8" dur="1.5s" repeatCount="indefinite" />
        <motion.animate attributeName="opacity" from="0.8" to="0" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="170" cy="55" r="3" fill="#E84D4D" opacity="0.6">
        <motion.animate attributeName="r" from="2" to="6" dur="1.5s" repeatCount="indefinite" begin="0.5s" />
        <motion.animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" begin="0.5s" />
      </circle>
      {/* Error spike indicator */}
      <path d="M145,80 L150,50 L155,80" fill="none" stroke="#E84D4D" strokeWidth="2" opacity="0.7" />
      <text x="150" y="95" fontFamily="monospace" fontSize="6" fill="#E84D4D" textAnchor="middle" opacity="0.7">~16\u00D7 error peak</text>
    </svg>
  );
}

function SatelliteQuery({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="earthGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A3A5E" />
          <stop offset="100%" stopColor="#051020" />
        </radialGradient>
        <filter id="satGlow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Earth */}
      <circle cx="100" cy="60" r="45" fill="url(#earthGradient)" />
      <circle cx="85" cy="45" r="8" fill="#2D7A4E" opacity="0.6" />
      <circle cx="120" cy="70" r="5" fill="#8B6B3A" opacity="0.5" />
      <circle cx="70" cy="75" r="4" fill="#2D7A4E" opacity="0.4" />
      <circle cx="135" cy="50" r="3" fill="#6B5B3A" opacity="0.5" />
      {/* Satellite orbit */}
      <ellipse cx="100" cy="60" rx="70" ry="30" fill="none" stroke="#91B8F2" strokeWidth="1" strokeDasharray="6,4" opacity="0.4" />
      {/* Satellite */}
      <g transform="translate(160, 25)" filter="url(#satGlow)">
        <motion.rect x="-6" y="-4" width="12" height="8" rx="1" fill="#91B8F2" animate={{ y: [-2, 2, -2] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
        <rect x="-10" y="0" width="4" height="12" fill="#91B8F2" />
        <rect x="6" y="0" width="4" height="12" fill="#91B8F2" />
      </g>
      {/* Query beam */}
      <path d="M160,25 Q130,45 100,60" fill="none" stroke="#91B8F2" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.6">
        <motion.animate attributeName="stroke-dashoffset" from="50" to="0" dur="2s" repeatCount="indefinite" />
      </path>
      {/* Data packets */}
      <g>
        <motion.circle cx="145" cy="35" r="2" fill="#91B8F2" opacity="0.8" animate={{ cx: [145, 110], cy: [35, 55], opacity: [0.8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }} />
        <motion.circle cx="135" cy="30" r="1.5" fill="#91B8F2" opacity="0.6" animate={{ cx: [135, 105], cy: [30, 50], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }} />
        <motion.circle cx="150" cy="40" r="1.5" fill="#91B8F2" opacity="0.6" animate={{ cx: [150, 115], cy: [40, 60], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 1 }} />
      </g>
      {/* Ground station */}
      <g transform="translate(40, 95)">
        <rect x="-8" y="-12" width="16" height="12" fill="#0E121A" rx="1" />
        <rect x="-3" y="-12" width="6" height="4" fill="#91B8F2" />
        <path d="M0,-12 L0,-20" stroke="#91B8F2" strokeWidth="2" strokeLinecap="round" />
        <circle cx="0" cy="-20" r="3" fill="#91B8F2" />
      </g>
      {/* Labels */}
      <text x="100" y="15" fontFamily="monospace" fontSize="7" fill="#91B8F2" textAnchor="middle" opacity="0.6">SATELLITE QUERY ROUTING</text>
      <text x="160" y="10" fontFamily="monospace" fontSize="6" fill="#91B8F2" textAnchor="middle" opacity="0.5">VLM</text>
      <text x="40" y="105" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle" opacity="0.4">GROUND</text>
    </svg>
  );
}

function ApolloDSKY({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="dskyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1A1A1A" />
          <stop offset="100%" stopColor="#0A0A0A" />
        </linearGradient>
        <filter id="dskyGlow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* DSKY Panel */}
      <rect x="30" y="10" width="140" height="100" rx="4" fill="url(#dskyGradient)" stroke="#333" strokeWidth="1" filter="url(#dskyGlow)" />
      {/* Display areas */}
      <rect x="40" y="20" width="120" height="24" rx="2" fill="#0A0A0A" stroke="#1A3A1A" strokeWidth="1" />
      <g fontFamily="monospace" fontSize="10" fill="#0F0" filter="url(#dskyGlow)">
        <text x="50" y="36">PROG  <motion.text animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>63</motion.text></text>
        <text x="50" y="50">VERB  <motion.text animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}>37</motion.text></text>
        <text x="50" y="64">NOUN  <motion.text animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.6 }}>06</motion.text></text>
      </g>
      {/* Register displays */}
      <rect x="40" y="72" width="36" height="18" rx="2" fill="#0A0A0A" stroke="#1A3A1A" strokeWidth="0.5" />
      <rect x="82" y="72" width="36" height="18" rx="2" fill="#0A0A0A" stroke="#1A3A1A" strokeWidth="0.5" />
      <rect x="124" y="72" width="36" height="18" rx="2" fill="#0A0A0A" stroke="#1A3A1A" strokeWidth="0.5" />
      <g fontFamily="monospace" fontSize="8" fill="#0F0" filter="url(#dskyGlow)">
        <text x="46" y="85"><motion.text animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>+00000</motion.text></text>
        <text x="88" y="85"><motion.text animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.7, repeat: Infinity }}>+12345</motion.text></text>
        <text x="130" y="85"><motion.text animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }}>+00012</motion.text></text>
      </g>
      {/* Labels */}
      <g fontFamily="monospace" fontSize="5" fill="#333">
        <text x="42" y="70">R1</text>
        <text x="84" y="70">R2</text>
        <text x="126" y="70">R3</text>
      </g>
      {/* Key panel */}
      <g transform="translate(180, 20)">
        <rect x="0" y="0" width="16" height="70" rx="1" fill="#1A1A1A" stroke="#333" strokeWidth="0.5" />
        <g fontFamily="monospace" fontSize="5" fill="#888">
          <text x="3" y="12">VERB</text>
          <text x="3" y="28">NOUN</text>
          <text x="3" y="44">PRO</text>
          <text x="3" y="60">KEY</text>
          <text x="3" y="76">REL</text>
          <text x="3" y="92">RSET</text>
        </g>
      </g>
      {/* Title */}
      <text x="100" y="5" fontFamily="monospace" fontSize="6" fill="#91B8F2" textAnchor="middle" opacity="0.5">APOLLO GUIDANCE COMPUTER DSKY</text>
      {/* Tap indicator */}
      <circle cx="170" cy="110" r="8" fill="none" stroke="#91B8F2" strokeWidth="1" strokeDasharray="2,3" opacity="0.4">
        <motion.animate attributeName="r" from="6" to="12" dur="1.5s" repeatCount="indefinite" />
        <motion.animate attributeName="opacity" from="0.4" to="0" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <text x="170" y="113" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle" opacity="0.4">TAP</text>
    </svg>
  );
}

function OrbitalScheduling({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id="earthGrad2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A3A5E" />
          <stop offset="100%" stopColor="#051020" />
        </radialGradient>
        <filter id="orbitGlow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Earth */}
      <circle cx="100" cy="60" r="35" fill="url(#earthGrad2)" />
      <circle cx="85" cy="50" r="6" fill="#2D5A3E" opacity="0.5" />
      <circle cx="115" cy="70" r="4" fill="#5A4A2E" opacity="0.4" />
      {/* Orbit paths */}
      <ellipse cx="100" cy="60" rx="55" ry="25" fill="none" stroke="#91B8F2" strokeWidth="0.5" strokeDasharray="4,4" opacity="0.3" />
      <ellipse cx="100" cy="60" rx="70" ry="32" fill="none" stroke="#A8C8F5" strokeWidth="0.5" strokeDasharray="3,3" opacity="0.2" />
      {/* Ground targets */}
      <g>
        <motion.circle cx="145" cy="40" r="3" fill="#E84D4D" opacity="0.8" animate={{ r: [3, 6, 3], opacity: [0.8, 0.3, 0.8] }} transition={{ duration: 2, repeat: Infinity }} />
        <motion.circle cx="60" cy="80" r="3" fill="#E84D4D" opacity="0.8" animate={{ r: [3, 6, 3], opacity: [0.8, 0.3, 0.8] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} />
        <motion.circle cx="160" cy="85" r="3" fill="#E84D4D" opacity="0.6" animate={{ r: [3, 6, 3], opacity: [0.6, 0.2, 0.6] }} transition={{ duration: 2, repeat: Infinity, delay: 1 }} />
        <motion.circle cx="35" cy="55" r="3" fill="#91B8F2" opacity="0.7" animate={{ r: [3, 6, 3], opacity: [0.7, 0.2, 0.7] }} transition={{ duration: 2, repeat: Infinity, delay: 1.5 }} />
      </g>
      {/* Satellite */}
      <g transform="translate(130, 30)" filter="url(#orbitGlow)">
        <motion.ellipse cx="0" cy="0" rx="8" ry="4" fill="#91B8F2" opacity="0.9" animate={{ rx: [8, 10, 8], ry: [4, 5, 4] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }} />
        <rect x="-12" y="-1" width="8" height="2" fill="#91B8F2" />
        <rect x="4" y="-1" width="8" height="2" fill="#91B8F2" />
      </g>
      {/* Visibility arc */}
      <path d="M130,30 Q100,10 70,35" fill="none" stroke="#91B8F2" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.5">
        <motion.animate attributeName="stroke-dashoffset" from="50" to="0" dur="3s" repeatCount="indefinite" />
      </path>
      {/* Decision indicator */}
      <g transform="translate(130, 10)">
        <motion.rect x="-12" y="0" width="24" height="8" rx="2" fill="#2D7A2E" animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        <text x="0" y="6" fontFamily="monospace" fontSize="6" fill="#5DE85D" textAnchor="middle" fontWeight="bold"><motion.text animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>IMAGE</motion.text></text>
      </g>
      {/* Resource bars */}
      <g transform="translate(15, 15)">
        <text x="0" y="0" fontFamily="monospace" fontSize="6" fill="#91B8F2">STORAGE</text>
        <rect x="0" y="5" width="60" height="6" rx="1" fill="#1A1A2E" stroke="#2A2A3A" strokeWidth="0.5" />
        <motion.rect x="0" y="5" width="42" height="6" rx="1" fill="#91B8F2" animate={{ width: [42, 55, 42] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} />
        <text x="0" y="22" fontFamily="monospace" fontSize="6" fill="#E8A84D">BATTERY</text>
        <rect x="0" y="27" width="60" height="6" rx="1" fill="#1A1A2E" stroke="#2A2A3A" strokeWidth="0.5" />
        <motion.rect x="0" y="27" width="48" height="6" rx="1" fill="#E8A84D" animate={{ width: [48, 30, 48] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
      </g>
      {/* Title */}
      <text x="100" y="5" fontFamily="monospace" fontSize="6" fill="#91B8F2" textAnchor="middle" opacity="0.5">AUTONOMOUS SATELLITE TASK SCHEDULING</text>
    </svg>
  );
}

function DiffusionProcess({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="diffusionBlur">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
        <linearGradient id="noiseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1A1A2E" />
          <stop offset="50%" stopColor="#2A1A3E" />
          <stop offset="100%" stopColor="#1A1A2E" />
        </linearGradient>
      </defs>
      {/* Diffusion steps visualization */}
      <g>
        {/* Step 0: Pure noise */}
        <g transform="translate(10, 60)" filter="url(#diffusionBlur)">
          <rect x="0" y="-20" width="28" height="40" rx="2" fill="url(#noiseGrad)" opacity="0.3" />
          <g>
            <motion.rect x="2" y="-18" width="4" height="4" fill="#91B8F2" opacity="0.6" animate={{ x: [2, 22, 2], y: [-18, 18, -18] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
            <motion.rect x="10" y="-10" width="3" height="3" fill="#A8C8F5" opacity="0.5" animate={{ x: [10, 2, 10], y: [-10, 10, -10] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }} />
            <motion.rect x="18" y="-5" width="2" height="2" fill="#E84D4D" opacity="0.4" animate={{ x: [18, 5, 18], y: [-5, 5, -5] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }} />
            <motion.rect x="24" y="2" width="3" height="3" fill="#E8A84D" opacity="0.5" animate={{ x: [24, 12, 24], y: [2, -2, 2] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.9 }} />
          </g>
        </g>
        <text x="24" y="115" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle" opacity="0.5">t=T (NOISE)</text>

        {/* Arrow */}
        <path d="M48,70 L62,70 M58,66 L62,70 L58,74" fill="none" stroke="#91B8F2" strokeWidth="1.5" strokeDasharray="3,2" opacity="0.5" />

        {/* Intermediate steps */}
        <g transform="translate(70, 60)" filter="url(#diffusionBlur)">
          <rect x="0" y="-20" width="28" height="40" rx="2" fill="#1A2A3E" opacity="0.5" />
          <g>
            <motion.circle cx="14" cy="-5" r="3" fill="#A8C8F5" opacity="0.7" animate={{ cx: [14, 8, 20, 14], cy: [-5, -12, 2, -5] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
            <motion.rect x="8" y="5" width="8" height="8" rx="1" fill="#91B8F2" opacity="0.5" animate={{ rotate: [0, 180, 0], scale: [1, 1.2, 1] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }} />
          </g>
        </g>
        <text x="84" y="115" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle" opacity="0.5">t=T/2</text>

        {/* Arrow */}
        <path d="M108,70 L122,70 M118,66 L122,70 M118,74" fill="none" stroke="#91B8F2" strokeWidth="1.5" strokeDasharray="3,2" opacity="0.5" />

        {/* Step T: Clean image */}
        <g transform="translate(135, 60)">
          <rect x="0" y="-20" width="28" height="40" rx="2" fill="#0A1A2E" />
          <g filter="url(#diffusionBlur)">
            <rect x="4" y="-16" width="20" height="20" rx="2" fill="#1A3A5E" opacity="0.8" />
            <circle cx="14" cy="-6" r="5" fill="#A8C8F5" opacity="0.9" filter="url(#diffusionBlur)" />
            <circle cx="14" cy="-6" r="2" fill="#FFF" opacity="0.9" />
            <rect x="6" y="8" width="16" height="4" rx="1" fill="#91B8F2" opacity="0.7" />
            <rect x="10" y="14" width="8" height="2" rx="1" fill="#A8C8F5" opacity="0.6" />
          </g>
        </g>
        <text x="149" y="115" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle" opacity="0.5">t=0 (MNIST)</text>
      </g>
      {/* Process labels */}
      <text x="100" y="5" fontFamily="monospace" fontSize="6" fill="#91B8F2" textAnchor="middle" opacity="0.5">DDPM \u2192 DDIM SAMPLING \u2192 INT8 QUANTIZATION</text>
      {/* ESP32 indicator */}
      <g transform="translate(165, 10)">
        <rect x="0" y="0" width="30" height="18" rx="2" fill="#1A1A2E" stroke="#91B8F2" strokeWidth="0.5" />
        <text x="15" y="11" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle">ESP32</text>
        <motion.circle cx="27" cy="9" r="2" fill="#5DE85D" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }} />
      </g>
    </svg>
  );
}

function AgentWorkflow({ isFeatured, isPreview }: { isFeatured?: boolean; isPreview?: boolean }) {
  void isFeatured; void isPreview;
  return (
    <svg viewBox="0 0 200 120" className="visual-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="agentGlow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <marker id="arrowHead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L6,3 L0,6 Z" fill="#91B8F2" />
        </marker>
      </defs>
      {/* Agent boxes */}
      <g fontFamily="monospace" fontSize="7">
        {/* SEARCH */}
        <g transform="translate(10, 30)">
          <motion.rect x="0" y="0" width="40" height="50" rx="3" fill="#1A2A3E" stroke="#91B8F2" strokeWidth="1.5" filter="url(#agentGlow)" animate={{ strokeWidth: [1.5, 2.5, 1.5], opacity: [1, 0.8, 1] }} transition={{ duration: 2, repeat: Infinity }} />
          <text x="20" y="15" fill="#91B8F2" textAnchor="middle" fontWeight="bold">SEARCH</text>
          <text x="20" y="25" fill="#888" textAnchor="middle" fontSize="5">Tavily</text>
          <text x="20" y="33" fill="#888" textAnchor="middle" fontSize="5">Search</text>
          <motion.circle cx="20" cy="43" r="3" fill="#5DE85D" animate={{ r: [3, 6, 3], opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        </g>
        {/* Arrow */}
        <path d="M50,55 L70,55" fill="none" stroke="#91B8F2" strokeWidth="2" markerEnd="url(#arrowHead)" opacity="0.7">
          <motion.animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.5s" repeatCount="indefinite" />
        </path>

        {/* READER */}
        <g transform="translate(75, 30)">
          <motion.rect x="0" y="0" width="40" height="50" rx="3" fill="#1A2A3E" stroke="#E8A84D" strokeWidth="1.5" filter="url(#agentGlow)" animate={{ strokeWidth: [1.5, 2.5, 1.5], opacity: [1, 0.8, 1] }} transition={{ duration: 2, repeat: Infinity, delay: 0.3 }} />
          <text x="20" y="15" fill="#E8A84D" textAnchor="middle" fontWeight="bold">READER</text>
          <text x="20" y="25" fill="#888" textAnchor="middle" fontSize="5">BeautifulSoup</text>
          <text x="20" y="33" fill="#888" textAnchor="middle" fontSize="5">Extract</text>
          <motion.circle cx="20" cy="43" r="3" fill="#E8A84D" animate={{ r: [3, 6, 3], opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity, delay: 0.3 }} />
        </g>
        {/* Arrow */}
        <path d="M115,55 L135,55" fill="none" stroke="#91B8F2" strokeWidth="2" markerEnd="url(#arrowHead)" opacity="0.7">
          <motion.animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.5s" repeatCount="indefinite" />
        </path>

        {/* WRITER */}
        <g transform="translate(140, 30)">
          <motion.rect x="0" y="0" width="40" height="50" rx="3" fill="#1A2A3E" stroke="#91B8F2" strokeWidth="1.5" filter="url(#agentGlow)" animate={{ strokeWidth: [1.5, 2.5, 1.5], opacity: [1, 0.8, 1] }} transition={{ duration: 2, repeat: Infinity, delay: 0.6 }} />
          <text x="20" y="15" fill="#91B8F2" textAnchor="middle" fontWeight="bold">WRITER</text>
          <text x="20" y="25" fill="#888" textAnchor="middle" fontSize="5">Draft</text>
          <text x="20" y="33" fill="#888" textAnchor="middle" fontSize="5">Report</text>
          <motion.circle cx="20" cy="43" r="3" fill="#91B8F2" animate={{ r: [3, 6, 3], opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity, delay: 0.6 }} />
        </g>
        {/* Arrow */}
        <path d="M180,55 L195,55" fill="none" stroke="#91B8F2" strokeWidth="2" markerEnd="url(#arrowHead)" opacity="0.7">
          <motion.animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.5s" repeatCount="indefinite" />
        </path>

        {/* CRITIC */}
        <g transform="translate(195, 30)">
          <motion.rect x="0" y="0" width="40" height="50" rx="3" fill="#1A2A3E" stroke="#E84D4D" strokeWidth="1.5" filter="url(#agentGlow)" animate={{ strokeWidth: [1.5, 2.5, 1.5], opacity: [1, 0.8, 1] }} transition={{ duration: 2, repeat: Infinity, delay: 0.9 }} />
          <text x="20" y="15" fill="#E84D4D" textAnchor="middle" fontWeight="bold">CRITIC</text>
          <text x="20" y="25" fill="#888" textAnchor="middle" fontSize="5">Review</text>
          <text x="20" y="33" fill="#888" textAnchor="middle" fontSize="5">Verify</text>
          <motion.circle cx="20" cy="43" r="3" fill="#E84D4D" animate={{ r: [3, 6, 3], opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: Infinity, delay: 0.9 }} />
        </g>
      </g>
      {/* Feedback loop */}
      <path d="M235,55 Q240,65 240,80 Q240,100 190,100 Q140,100 80,80 Q30,80 30,55" fill="none" stroke="#91B8F2" strokeWidth="1.5" strokeDasharray="6,4" opacity="0.4" markerEnd="url(#arrowHead)">
        <motion.animate attributeName="stroke-dashoffset" from="100" to="0" dur="4s" repeatCount="indefinite" />
      </path>
      <text x="100" y="5" fontFamily="monospace" fontSize="6" fill="#91B8F2" textAnchor="middle" opacity="0.5">MULTI-AGENT RESEARCH PIPELINE (LANGGRAPH)</text>
      {/* SSE indicator */}
      <g transform="translate(100, 105)">
        <motion.rect x="-30" y="0" width="60" height="12" rx="2" fill="#1A1A2E" stroke="#91B8F2" strokeWidth="0.5" animate={{ opacity: [1, 0.6, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
        <text x="0" y="8" fontFamily="monospace" fontSize="5" fill="#91B8F2" textAnchor="middle"><motion.text animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>SSE STREAMING</motion.text></text>
      </g>
    </svg>
  );
}