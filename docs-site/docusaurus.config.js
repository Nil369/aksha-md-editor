// @ts-check
import { themes as prismThemes } from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Aksha MD Editor',
  tagline: 'Modern, Mobile-Responsive Markdown Editor for React with Aksha Diagrams, KaTeX & Live Preview',
  favicon: 'https://aksha-md-editor-docs.akashhalder.in/favicon.ico',

  url: 'https://aksha-md-editor-docs.akashhalder.in',
  baseUrl: '/',

  organizationName: 'Nil369',
  projectName: 'aksha-md-editor',

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  markdown: {
    mermaid: true,
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    path: 'i18n',
  },

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'keywords',
        content:
          'react markdown editor, aksha md editor, aksha diagrams, aksha docs, shadcn markdown editor, mobile responsive markdown editor, katex markdown editor, mermaid markdown react, typescript markdown editor',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'author',
        content: 'Akash Halder (Akash Halder Technologia)',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:type',
        content: 'website',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:site_name',
        content: 'Aksha MD Editor',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'canonical',
        href: 'https://aksha-md-editor-docs.akashhalder.in/',
      },
    },
    {
      tagName: 'script',
      attributes: {
        type: 'application/ld+json',
      },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Aksha MD Editor',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, React 18+, React 19+',
        url: 'https://aksha-md-editor-docs.akashhalder.in/',
        downloadUrl: 'https://www.npmjs.com/package/aksha-md-editor',
        softwareVersion: '2.0.0',
        license: 'https://opensource.org/licenses/MIT',
        description:
          'A fast, mobile-responsive, production-ready Markdown Editor for React powered by shadcn/ui, Aksha Diagrams, KaTeX, Mermaid, and ECharts.',
        author: {
          '@type': 'Person',
          name: 'Akash Halder',
          url: 'https://akashhalder.in/',
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      }),
    },
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          editUrl:
            'https://github.com/Nil369/aksha-md-editor/tree/main/docs-site/',
          path: 'docs',
          routeBasePath: 'docs',
        },
        blog: false,
        sitemap: {
          changefreq: 'weekly',
          priority: 0.8,
          filename: 'sitemap.xml',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themes: ['@docusaurus/theme-live-codeblock'],

  plugins: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image:
        'https://ik.imagekit.io/AkashPortfolioAssets/product_demo_videos/aksha_docs/aksha-md-editor-banner.png',
      metadata: [
        {
          name: 'description',
          content:
            'Aksha MD Editor v2 — Fast, mobile-responsive React Markdown Editor built on shadcn/ui with Aksha Diagrams, KaTeX, Mermaid, and ECharts.',
        },
        {
          property: 'og:title',
          content:
            'Aksha MD Editor — Modern Markdown Editor for React',
        },
        {
          property: 'og:description',
          content:
            'Production-ready React Markdown Editor with shadcn/ui toolbar, Aksha Diagrams vector SVGs, KaTeX math, and mobile touch support.',
        },
      ],
      navbar: {
        title: 'Aksha MD Editor',
        logo: {
          alt: 'Aksha MD Editor Logo',
          src: 'https://ik.imagekit.io/AkashPortfolioAssets/product_demo_videos/aksha_docs/aksha-md-editor-logo.png',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: 'Documentation',
          },
          {
            to: '/docs/aksha-diagrams',
            label: 'Aksha Diagrams',
            position: 'left',
          },
          {
            to: '/docs/api-reference',
            label: 'API',
            position: 'left',
          },
          {
            href: 'https://akshadocs.akashhalder.in/',
            label: 'Aksha Docs',
            position: 'right',
          },
          {
            href: 'https://github.com/Nil369/aksha-md-editor',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Documentation',
            items: [
              {
                label: 'Introduction',
                to: '/docs/introduction',
              },
              {
                label: 'Getting Started',
                to: '/docs/getting-started',
              },
              {
                label: 'Aksha Diagrams Integration',
                to: '/docs/aksha-diagrams',
              },
              {
                label: 'API Reference',
                to: '/docs/api-reference',
              },
            ],
          },
          {
            title: 'Ecosystem',
            items: [
              {
                label: 'Aksha Docs',
                href: 'https://akshadocs.akashhalder.in/',
              },
              {
                label: 'Aksha Diagrams',
                href: 'https://aksha-diagrams.akashhalder.in/',
              },
              {
                label: 'Akash Halder Technologia',
                href: 'https://akashhalder.in/',
              },
            ],
          },
          {
            title: 'Package & Source',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/Nil369/aksha-md-editor',
              },
              {
                label: 'npm',
                href: 'https://www.npmjs.com/package/aksha-md-editor',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Aksha MD Editor — Built by Akash Halder Technologia.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        showLineNumbers: true,
      },
      codeBlock: {
        showCopyButton: true,
        showWrapButton: true,
        defaultWrap: true,
        showLineNumbers: true,
      },
    }),
};

export default config;
