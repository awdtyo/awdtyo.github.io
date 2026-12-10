import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const CASE_STUDY_PATH = '/projects/rocket-launch-anomaly-detection'
const SITE_ORIGIN = 'https://awdtyo.github.io'
const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`
const CASE_STUDY_TITLE = 'Rocket Launch Anomaly Detection — Case Study | Aditya Sarkar'
const CASE_STUDY_DESCRIPTION =
  'An unsupervised computer-vision case study: a GRU autoencoder trained only on normal rocket ascent footage, evaluated against CRS-7, Challenger STS-51L and Antares Orb-3.'
const REPO_URL = 'https://github.com/awdtyo/Rocket-Launch-Anomaly-Detection-using-CV'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function withCaseStudyMeta(html: string): string {
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'Rocket Launch Anomaly Detection using Computer Vision',
    description: CASE_STUDY_DESCRIPTION,
    url: CASE_STUDY_URL,
    inLanguage: 'en',
    author: {
      '@type': 'Person',
      name: 'Aditya Sarkar',
      url: `${SITE_ORIGIN}/`,
    },
    about: [
      'Computer vision',
      'Video anomaly detection',
      'Unsupervised learning',
      'GRU autoencoder',
      'Rocket launch footage',
    ],
    isBasedOn: REPO_URL,
  }).replaceAll('<', '\\u003c')

  const headTags = [
    `<link rel="canonical" href="${CASE_STUDY_URL}" />`,
    '<meta property="og:type" content="article" />',
    `<meta property="og:title" content="${escapeHtml(CASE_STUDY_TITLE)}" />`,
    `<meta property="og:description" content="${escapeHtml(CASE_STUDY_DESCRIPTION)}" />`,
    `<meta property="og:url" content="${CASE_STUDY_URL}" />`,
    '<meta property="og:site_name" content="Aditya Sarkar" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(CASE_STUDY_TITLE)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(CASE_STUDY_DESCRIPTION)}" />`,
    `<script type="application/ld+json" id="rocket-launch-case-study-jsonld">${structuredData}</script>`,
  ].join('\n    ')

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(CASE_STUDY_TITLE)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/,
      `<meta name="description" content="${escapeHtml(CASE_STUDY_DESCRIPTION)}" />`,
    )
    .replace('</head>', `    ${headTags}\n  </head>`)
}

/**
 * GitHub Pages serves static files. Copy the built SPA shell into the case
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
      const routeDir = path.join(
        outDir,
        ...CASE_STUDY_PATH.split('/').filter(Boolean),
      )

      await mkdir(routeDir, { recursive: true })
      const routeHtml = withCaseStudyMeta(html)
      await writeFile(path.join(routeDir, 'index.html'), routeHtml, 'utf8')
      // Also emit the extensionless sibling so hosts that resolve `/route`
      // to `/route.html` before a directory index still serve the page.
      await writeFile(
        path.join(outDir, `${CASE_STUDY_PATH}.html`),
        routeHtml,
        'utf8',
      )
      await writeFile(path.join(outDir, '404.html'), html, 'utf8')
    },
  }
}

export default defineConfig({
  plugins: [react(), caseStudyRoutes()],
  base: '/',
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
