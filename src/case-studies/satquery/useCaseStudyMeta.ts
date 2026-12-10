import { useEffect } from "react";
import {
  CASE_STUDY_DESCRIPTION,
  CASE_STUDY_TITLE,
  CASE_STUDY_URL,
  REPO_URL,
  SITE_ORIGIN,
} from "./content";

const OG_IMAGE = `${SITE_ORIGIN}/case-studies/satquery/hero-aoi.jpg`;

type MetaAttribute = "name" | "property";

interface MetaSpec {
  attribute: MetaAttribute;
  key: string;
  content: string;
}

const META_TAGS: MetaSpec[] = [
  { attribute: "name", key: "description", content: CASE_STUDY_DESCRIPTION },
  { attribute: "property", key: "og:type", content: "article" },
  { attribute: "property", key: "og:title", content: CASE_STUDY_TITLE },
  { attribute: "property", key: "og:description", content: CASE_STUDY_DESCRIPTION },
  { attribute: "property", key: "og:url", content: CASE_STUDY_URL },
  { attribute: "property", key: "og:site_name", content: "Aditya Sarkar" },
  { attribute: "property", key: "og:image", content: OG_IMAGE },
  { attribute: "name", key: "twitter:card", content: "summary_large_image" },
  { attribute: "name", key: "twitter:title", content: CASE_STUDY_TITLE },
  { attribute: "name", key: "twitter:description", content: CASE_STUDY_DESCRIPTION },
];

function applyMeta({ attribute, key, content }: MetaSpec): () => void {
  const existing = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  const created = existing === null;
  const previous = existing?.getAttribute("content") ?? null;
  const element = existing ?? document.createElement("meta");

  if (created) {
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);

  return () => {
    if (created) {
      element.remove();
    } else if (previous !== null) {
      element.setAttribute("content", previous);
    }
  };
}

function applyCanonical(href: string): () => void {
  const existing = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  const created = existing === null;
  const previous = existing?.getAttribute("href") ?? null;
  const element = existing ?? document.createElement("link");

  if (created) {
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);

  return () => {
    if (created) {
      element.remove();
    } else if (previous !== null) {
      element.setAttribute("href", previous);
    }
  };
}

function applyStructuredData(): () => void {
  const id = "satquery-case-study-jsonld";
  document.getElementById(id)?.remove();

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = id;
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "SatQuery AI — Geospatial Vision-Language Assistant",
    description: CASE_STUDY_DESCRIPTION,
    url: CASE_STUDY_URL,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: "Aditya Sarkar",
      url: "https://awdtyo.github.io/",
    },
    about: [
      "Vision-language models",
      "Remote sensing",
      "Earth observation",
      "QLoRA fine-tuning",
      "Qwen2-VL",
      "Sentinel-2",
      "Sentinel-1",
    ],
    isBasedOn: REPO_URL,
  });
  document.head.appendChild(script);

  return () => script.remove();
}

/**
 * Keeps document metadata in sync with the SatQuery case study while mounted.
 * The build plugin writes the same tags into the route's static HTML.
 */
export function useCaseStudyMeta(): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = CASE_STUDY_TITLE;

    const cleanups = [
      ...META_TAGS.map(applyMeta),
      applyCanonical(CASE_STUDY_URL),
      applyStructuredData(),
    ];

    return () => {
      document.title = previousTitle;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
}
