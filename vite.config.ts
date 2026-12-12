import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const SITE_ORIGIN = 'https://awdtyo.github.io'

interface CaseStudyMeta {
  path: string
  url: string
  title: string
  description: string
  headline: string
  jsonLdId: string
  about: string[]
  repoUrl: string
  image?: string
}

const CASE_STUDIES: CaseStudyMeta[] = [
  {
    path: '/projects/moonknight',
    url: `${SITE_ORIGIN}/projects/moonknight`,
    title: 'MoonKnight — Apollo 11 Lunar Descent DSKY on ESP32 | Aditya Sarkar',
    description:
      'A case study of MoonKnight: an ESP32-based reconstruction of the Apollo Guidance Computer’s DSKY interface and the Apollo 11 descent program sequence, using an MPU6050, an SSD1306 OLED and tap-gesture input.',
    headline: 'MoonKnight — Apollo 11 Lunar Descent DSKY on ESP32',
    jsonLdId: 'moonknight-case-study-jsonld',
    about: [
      'Embedded systems',
      'Apollo Guidance Computer',
      'DSKY',
      'ESP32',
      'MPU6050',
      'SSD1306',
      'I2C',
      'Lunar descent simulation',
    ],
    repoUrl: 'https://github.com/awdtyo/MoonKnight',
    image: `${SITE_ORIGIN}/case-studies/moonknight/oled-closeup.jpg`,
  },
  {
    path: '/projects/rocket-launch-anomaly-detection',
    url: `${SITE_ORIGIN}/projects/rocket-launch-anomaly-detection`,
    title: 'Rocket Launch Anomaly Detection — Case Study | Aditya Sarkar',
    description:
      'An unsupervised computer-vision case study: a GRU autoencoder trained only on normal rocket ascent footage, evaluated against CRS-7, Challenger STS-51L and Antares Orb-3.',
    headline: 'Rocket Launch Anomaly Detection using Computer Vision',
    jsonLdId: 'rocket-launch-case-study-jsonld',
    about: [
      'Computer vision',
      'Video anomaly detection',
      'Unsupervised learning',
      'GRU autoencoder',
      'Rocket launch footage',
    ],
    repoUrl: 'https://github.com/awdtyo/Rocket-Launch-Anomaly-Detection-using-CV',
  },
  {
    path: '/projects/satquery-ai',
    url: `${SITE_ORIGIN}/projects/satquery-ai`,
    title: 'SatQuery AI — Geospatial Vision-Language Case Study | Aditya Sarkar',
    description:
      'A case study of SatQuery AI: a controller-routed vision-language assistant for Earth observation, built on Qwen2-VL-2B with a three-stage QLoRA curriculum, Sentinel-2/Sentinel-1 retrieval, and first-class execution traces.',
    headline: 'SatQuery AI — Geospatial Vision-Language Assistant',
    jsonLdId: 'satquery-case-study-jsonld',
    about: [
      'Vision-language models',
      'Remote sensing',
      'Earth observation',
      'QLoRA fine-tuning',
      'Qwen2-VL',
      'Sentinel-2',
      'Sentinel-1',
    ],
    repoUrl: 'https://github.com/awdtyo/SatQueryAI-SIH26',
    image: `${SITE_ORIGIN}/case-studies/satquery/hero-aoi.jpg`,
  },
  {
    path: '/projects/argus',
    url: `${SITE_ORIGIN}/projects/argus`,
    title: 'Argus — Autonomous Satellite Scheduling with Reinforcement Learning | Aditya Sarkar',
    description:
      'A case study of Argus: a PPO agent for autonomous Earth-observation satellite scheduling, built on a custom Gymnasium MDP and evaluated against Greedy, Random and FCFS baselines over 20 shared-seed episodes.',
    headline: 'Argus — Autonomous Satellite Scheduling with Reinforcement Learning',
    jsonLdId: 'argus-case-study-jsonld',
    about: [
      'Reinforcement learning',
      'Proximal Policy Optimization',
      'Earth observation',
      'Satellite task scheduling',
      'Gymnasium',
      'Autonomous systems',
    ],
    repoUrl: 'https://github.com/awdtyo/Argus',
  },
  {
    path: '/projects/tiny-diffusion',
    url: `${SITE_ORIGIN}/projects/tiny-diffusion`,
    title: 'TinyDiffusion — A Diffusion Model on an ESP32 | Aditya Sarkar',
    description:
      'A case study of TinyDiffusion: a 36,393-parameter conditional residual U-Net trained on MNIST for a 1,000-step v-prediction diffusion process, sampled with DDIM, and audited for an ESP32-WROOM-32 with no PSRAM — including the INT8 and FP16 failures and the hardware run that stopped at AllocateTensors().',
    headline: 'TinyDiffusion — A Diffusion Model on an ESP32',
    jsonLdId: 'tiny-diffusion-case-study-jsonld',
    about: [
      'Diffusion models',
      'DDIM sampling',
      'Edge AI',
      'TensorFlow Lite Micro',
      'ESP32',
      'Model quantisation',
      'Embedded machine learning',
    ],
    repoUrl: 'https://github.com/awdtyo/TinyDiffusion',
  },
]

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function withCaseStudyMeta(html: string, meta: CaseStudyMeta): string {
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: meta.headline,
    description: meta.description,
    url: meta.url,
    inLanguage: 'en',
    author: {
      '@type': 'Person',
      name: 'Aditya Sarkar',
      url: `${SITE_ORIGIN}/`,
    },
    about: meta.about,
    isBasedOn: meta.repoUrl,
  }).replaceAll('<', '\\u003c')

  const headTags = [
    `<link rel="canonical" href="${meta.url}" />`,
    '<meta property="og:type" content="article" />',
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${meta.url}" />`,
    '<meta property="og:site_name" content="Aditya Sarkar" />',
    ...(meta.image ? [`<meta property="og:image" content="${meta.image}" />`] : []),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    ...(meta.image
      ? [`<meta name="twitter:image" content="${meta.image}" />`]
      : []),
    `<script type="application/ld+json" id="${meta.jsonLdId}">${structuredData}</script>`,
  ].join('\n    ')

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    )
    .replace('</head>', `    ${headTags}\n  </head>`)
}

/**
 * GitHub Pages serves static files. Copy the built SPA shell into each case
 * study's directory so a direct visit or refresh works without a router, and
 * add a root 404 fallback for unknown paths.
 */
function caseStudyRoutes(): Plugin {
  return {
    name: 'case-study-routes',
    apply: 'build',
    async closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist')
      const html = await readFile(path.join(outDir, 'index.html'), 'utf8')

      for (const meta of CASE_STUDIES) {
        const routeDir = path.join(
          outDir,
          ...meta.path.split('/').filter(Boolean),
        )
        const routeHtml = withCaseStudyMeta(html, meta)

        await mkdir(routeDir, { recursive: true })
        await writeFile(path.join(routeDir, 'index.html'), routeHtml, 'utf8')
        // Also emit the extensionless sibling so hosts that resolve `/route`
        // to `/route.html` before a directory index still serve the page.
        await writeFile(
          path.join(outDir, `${meta.path}.html`),
          routeHtml,
          'utf8',
        )
      }

      // Also emit /archive so direct visits and refreshes on GitHub Pages
      // succeed with HTTP 200 instead of falling back to 404.html.
      const archiveDir = path.join(outDir, 'archive')
      await mkdir(archiveDir, { recursive: true })
      await writeFile(path.join(archiveDir, 'index.html'), html, 'utf8')
      await writeFile(path.join(outDir, 'archive.html'), html, 'utf8')

      await writeFile(path.join(outDir, '404.html'), html, 'utf8')
    },
  }
}

export default defineConfig({
  plugins: [react(), caseStudyRoutes()],
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) return 'vendor';
            if (id.includes('motion')) return 'motion';
            if (id.includes('gsap') || id.includes('@gsap/react')) return 'gsap';
            if (id.includes('lucide-react')) return 'icons';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
})