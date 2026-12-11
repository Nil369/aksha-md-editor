import { useState } from "react";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Layout from "@theme/Layout";
import Heading from "@theme/Heading";
import CodeBlock from "@theme/CodeBlock";
import {
  ArrowRight,
  Check,
  Circle,
  Code2,
  Copy,
  Cpu,
  Github,
  Layers,
  Package,
  Palette,
  Smartphone,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import styles from "./index.module.css";
import LiveAkshaEditor from "../components/LiveAkshaEditor";

function HomepageHero() {
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("npm install aksha-md-editor");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <header className={styles.heroSection}>
      <div className={styles.heroInner}>
        <div className={styles.badgePill}>
          <Sparkles size={14} />
          <span>v2.0 • Fast Editor Engine + shadcn/ui + Aksha Diagrams</span>
        </div>

        <Heading as="h1" className={styles.heroTitle}>
          The Modern React{" "}
          <span className={styles.heroGradientText}>Markdown Editor</span>{" "}
          for Code, Math &amp; Scientific Diagrams
        </Heading>

        <p className={styles.heroSubtitle}>
          Built with a lightning-fast editor engine and accessible{" "}
          <strong>shadcn/ui</strong> controls. Zero-lag typing, native mobile
          touch selection, right-click formatting toolbar, custom color pickers,
          KaTeX math, Mermaid, ECharts, and 47+{" "}
          <a
            href="https://aksha-diagrams.akashhalder.in/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <strong>Aksha Diagrams</strong>
          </a>{" "}
          vector SVGs — powering{" "}
          <a
            href="https://akshadocs.akashhalder.in/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <strong>Aksha Docs</strong>
          </a>
          .
        </p>

        <div className={styles.installRow}>
          <button
            type="button"
            className={styles.installCommand}
            onClick={copyInstall}
            aria-label="Copy npm install command"
          >
            <span>
              <span className={styles.installPrompt}>$</span> npm install
              aksha-md-editor
            </span>
            {copied ? (
              <Check size={16} color="#16a34a" />
            ) : (
              <Copy size={16} />
            )}
          </button>
        </div>

        <div className={styles.ctaGroup}>
          <Link className={styles.primaryBtn} to="/docs/getting-started">
            <span>Get Started</span>
            <ArrowRight size={17} />
          </Link>

          <a className={styles.secondaryBtn} href="#live-playground">
            <Zap size={17} />
            <span>Try Live Editor</span>
          </a>

          <Link className={styles.secondaryBtn} to="/docs/aksha-diagrams">
            <Workflow size={17} />
            <span>Aksha Diagrams Guide</span>
          </Link>

          <a
            className={styles.secondaryBtn}
            href="https://github.com/Nil369/aksha-md-editor"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={17} />
            <span>GitHub</span>
          </a>

          <a
            className={styles.secondaryBtn}
            href="https://www.npmjs.com/package/aksha-md-editor"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Package size={17} />
            <span>npm</span>
          </a>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>Zero-Lag Typing</div>
            <div className={styles.statLabel}>Instant mount, rock-solid cursor</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>47+ SVG Diagrams</div>
            <div className={styles.statLabel}>Mini previews across 7 domains</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>Mobile First</div>
            <div className={styles.statLabel}>Native touch selection &amp; scroll</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>CDN Ready</div>
            <div className={styles.statLabel}>Drop-in unpkg auto bundle</div>
          </div>
        </div>
      </div>
    </header>
  );
}

function HomepageDemo() {
  return (
    <section id="live-playground" className={styles.demoSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionEyebrow}>
          <Circle
            size={10}
            fill="#16a34a"
            color="#16a34a"
            className={styles.liveDot}
          />
          <span>Interactive Playground</span>
        </div>
        <Heading as="h2" className={styles.sectionTitle}>
          Experience v2 Live in Your Browser
        </Heading>
        <p className={styles.sectionDesc}>
          Select any text and <strong>right-click</strong> for the floating
          formatting toolbar, open <strong>Diagrams</strong> for live SVG
          previews, or toggle the navbar sun/moon switch to sync dark &amp; light
          themes!
        </p>
      </div>

      <div className={styles.playgroundShell}>
        <BrowserOnly
          fallback={
            <div style={{ padding: "3rem", textAlign: "center" }}>
              Loading interactive editor...
            </div>
          }
        >
          {() => <LiveAkshaEditor />}
        </BrowserOnly>
      </div>
    </section>
  );
}

function HomepageFeatures() {
  const features = [
    {
      icon: Zap,
      title: "Instant, Zero-Lag Engine",
      description:
        "Replaced heavy editor workers with a lightweight modular editing core. Instant mount, zero loading blanks, and zero cursor jumps when typing fast.",
    },
    {
      icon: Workflow,
      title: "47+ Aksha Diagrams Gallery",
      description:
        "Browse Physics, Chemistry, Math, Biology, Architecture, Data Viz, and Geology templates with live mini SVG previews, syntax highlighting, and autocomplete.",
    },
    {
      icon: Palette,
      title: "Custom Color Pickers & Right-Click Bar",
      description:
        "Pick and save custom text and highlight colors locally, enable Active Selection Mode only when checked, or right-click any selection for instant styling.",
    },
    {
      icon: Smartphone,
      title: "True Mobile Responsiveness",
      description:
        "Native touch text selection, iOS-safe font sizing, horizontal-scroll toolbars, and smart split-to-edit mobile layout.",
    },
    {
      icon: Layers,
      title: "shadcn/ui + Custom Headers & Tables",
      description:
        "Accessible Popovers, Dropdowns, Tabs, and Checkboxes plus 1-click styled subject banners, callout boxes, and striped HTML tables.",
    },
    {
      icon: Code2,
      title: "Bundled Highlighting & Browser CDN",
      description:
        "Instant dark & light syntax highlighting with zero CDN flash, plus a standalone unpkg browser bundle (dist/auto.global.js) for plain HTML sites.",
    },
  ];

  return (
    <section className={styles.featuresSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionEyebrow}>
          <span>Why Aksha MD Editor v2</span>
        </div>
        <Heading as="h2" className={styles.sectionTitle}>
          Everything You Need for Technical &amp; Academic Writing
        </Heading>
        <p className={styles.sectionDesc}>
          Engineered for documentation portals, online note-taking apps, STEM
          handbooks, and browser-first platforms like Aksha Docs.
        </p>
      </div>

      <div className={styles.bentoGrid}>
        {features.map((feature, idx) => {
          const Icon = feature.icon;
          return (
            <article key={idx} className={styles.bentoCard}>
              <div className={styles.bentoIconWrap}>
                <Icon size={20} />
              </div>
              <Heading as="h3" className={styles.bentoTitle}>
                {feature.title}
              </Heading>
              <p className={styles.bentoText}>{feature.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function HomepageEcosystem() {
  const quickCode = `import { useState } from "react";
import { MarkdownEditor } from "aksha-md-editor";
import "aksha-md-editor/styles.css";

export default function App() {
  const [markdown, setMarkdown] = useState("# Hello Aksha!");

  return (
    <MarkdownEditor
      value={markdown}
      onChange={setMarkdown}
      theme="auto"
      enableAkshaDiagrams={true}
      akshaDiagramsTheme="auto"
      onEditorReady={(editor) => console.log(editor.getValue())}
    />
  );
}`;

  const cdnCode = `<link rel="stylesheet" href="https://unpkg.com/aksha-md-editor/dist/auto.css" />

<div data-aksha-editor data-theme="auto" data-height="600px">
  # Hello from CDN!
</div>

<script src="https://unpkg.com/aksha-md-editor/dist/auto.global.js"></script>`;

  return (
    <section className={styles.ecosystemSection}>
      <div className={styles.ecosystemGrid}>
        <div className={styles.ecosystemCard}>
          <div>
            <div className={styles.sectionEyebrow}>
              <Cpu size={13} />
              <span>Zero-Config Integration</span>
            </div>
            <Heading as="h2" className={styles.sectionTitle}>
              Drop-In React or Plain HTML CDN
            </Heading>
            <p className={styles.sectionDesc}>
              Use it as a React component in Next.js, Vite, or Docusaurus — or
              drop the self-contained <code>unpkg</code> bundle onto any static
              HTML page.
            </p>
          </div>
          <CodeBlock language="tsx" title="App.tsx">
            {quickCode}
          </CodeBlock>
          <CodeBlock language="html" title="index.html (CDN Auto-Mount)">
            {cdnCode}
          </CodeBlock>
        </div>

        <div className={styles.ecosystemCard}>
          <div>
            <div className={styles.sectionEyebrow}>
              <span>The Aksha Ecosystem</span>
            </div>
            <Heading as="h2" className={styles.sectionTitle}>
              Built for Aksha Docs &amp; Aksha Diagrams
            </Heading>
            <p className={styles.sectionDesc}>
              Aksha MD Editor powers{" "}
              <a
                href="https://akshadocs.akashhalder.in/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>Aksha Docs</strong>
              </a>{" "}
              — our browser-first Markdown-to-PDF and office suite — and
              integrates directly with{" "}
              <a
                href="https://aksha-diagrams.akashhalder.in/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>aksha-diagrams</strong>
              </a>{" "}
              for publication-grade scientific diagrams.
            </p>
            <ul style={{ lineHeight: 1.85, paddingLeft: "1.2rem" }}>
              <li>
                <strong>47+ Diagram Templates</strong> with real-time mini SVG
                previews in the toolbar
              </li>
              <li>
                <strong>Physics, Chemistry, Math, Biology</strong> vector
                plates
              </li>
              <li>
                <strong>Software Architecture, Data Viz &amp; Geology</strong>{" "}
                charts
              </li>
              <li>
                <strong>Styled Headers, Callout Boxes &amp; Striped Tables</strong>{" "}
                built into toolbar menus
              </li>
              <li>
                <strong>Print &amp; PDF-safe SVGs</strong> with newspaper text
                wrapping
              </li>
            </ul>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <Link className={styles.primaryBtn} to="/docs/aksha-diagrams">
              <span>Read Integration Guide</span>
              <ArrowRight size={16} />
            </Link>
            <Link className={styles.secondaryBtn} to="/docs/api-reference">
              <span>Explore New v2 APIs</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} — Modern Markdown Editor & Aksha Diagrams for React`}
      description="Fast, mobile-responsive React Markdown Editor powered by shadcn/ui, Aksha Diagrams, KaTeX math, Mermaid, and ECharts."
    >
      <div className={styles.pageWrapper}>
        <HomepageHero />
        <main>
          <HomepageDemo />
          <HomepageFeatures />
          <HomepageEcosystem />
        </main>
      </div>
    </Layout>
  );
}
