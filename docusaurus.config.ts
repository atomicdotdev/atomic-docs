import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const algoliaAppId = process.env.ALGOLIA_APP_ID ?? "WZS81GGIUF";
const algoliaSearchApiKey =
  process.env.ALGOLIA_SEARCH_API_KEY ?? "71552cb8da2740b81b8901d5d5ec1b1c";
const algoliaIndexName =
  process.env.ALGOLIA_INDEX_NAME ?? "Atomic Docs Docusaurus";

const config: Config = {
  title: "Atomic",
  tagline:
    "Mathematically sound distributed version control for AI-scale development",
  favicon: "img/atomic-favicon.png",

  future: {
    v4: true,
  },

  url: process.env.DOCS_SITE_URL || "https://docs.atomic.dev/",
  baseUrl: "/",

  organizationName: "atomicdotdev",
  projectName: "atomic-docs",
  trailingSlash: false,

  // Use Cloudflare Web Analytics at the edge to avoid duplicate browser tags.
  headTags: [
    {
      tagName: "meta",
      attributes: {
        name: "algolia-site-verification",
        content: "3894BB5FA41C71AB",
      },
    },
  ],

  onBrokenLinks: "throw",
  onBrokenMarkdownLinks: "warn",

  markdown: {
    mermaid: true,
  },

  themes: ["@docusaurus/theme-mermaid"],

  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          routeBasePath: "/",
          // Docusaurus appends the site-relative source path (which already
          // starts with `docs/`), so this base must be the REPO ROOT of this
          // repo — not the atomic repo, and not a path ending in `docs/`.
          editUrl: "https://github.com/atomicdotdev/atomic-docs/tree/release/",
        },
        blog: false,

        theme: {
          customCss: ["./src/css/fonts.css", "./src/css/custom.css"],
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: "/assets/og/docs.png",
    colorMode: {
      defaultMode: "dark",
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: "",
      logo: {
        alt: "Atomic",
        src: "img/atomic-logo-horizontal.png",
        srcDark: "img/atomic-logo-horizontal.png",
        style: { height: "50px" },
      },
      items: [
        {
          type: "docSidebar",
          sidebarId: "docsSidebar",
          position: "right",
          label: "Documentation",
        },
        {
          href: "https://atomic.dev",
          rel: "noopener",
          referrerPolicy: "strict-origin",
          label: "Platform",
          position: "right",
        },
        {
          href: "https://github.com/atomicdotdev/atomic",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      style: "light",
      links: [
        {
          title: "Documentation",
          items: [
            {
              label: "Introduction",
              to: "/",
            },
            {
              label: "Quick Start",
              to: "/getting-started/quick-start",
            },
            {
              label: "Your First Repository",
              to: "/getting-started/first-repository",
            },
            {
              label: "Git Fundamentals and Import",
              to: "/getting-started/migrating-from-git",
            },
            {
              label: "Scenarios",
              to: "/scenarios",
            },
            {
              label: "Command Reference",
              to: "/commands/overview",
            },
          ],
        },
        {
          title: "Resources",
          items: [
            {
              label: "GitHub",
              href: "https://github.com/atomicdotdev/atomic",
            },
            {
              label: "Contributing",
              href: "https://github.com/atomicdotdev/atomic/blob/main/CONTRIBUTING.md",
            },
            {
              label: "Changelog",
              href: "https://github.com/atomicdotdev/atomic/blob/main/CHANGELOG.md",
            },
          ],
        },
        {
          title: "Community",
          items: [
            {
              label: "Discord",
              href: "https://discord.gg/atomicdotdev",
            },
            {
              label: "Twitter / X",
              href: "https://x.com/atomicdotdev",
            },
            {
              label: "LinkedIn",
              href: "https://www.linkedin.com/company/atomic-software-co",
            },
          ],
        },
        {
          title: "Company",
          items: [
            {
              label: "Platform",
              href: "https://atomic.dev",
              rel: "noopener",
              referrerPolicy: "strict-origin",
            },
            {
              label: "Careers",
              href: "https://atomic.dev/careers",
              rel: "noopener",
              referrerPolicy: "strict-origin",
            },
            {
              label: "About",
              href: "https://atomic.dev/about",
              rel: "noopener",
              referrerPolicy: "strict-origin",
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Atomic Software, Co. All rights reserved.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ["rust", "toml", "bash", "json", "typescript"],
      magicComments: [
        {
          className: "theme-code-block-highlighted-line",
          line: "highlight-next-line",
          block: { start: "highlight-start", end: "highlight-end" },
        },
      ],
    },
    algolia: {
      appId: algoliaAppId,
      apiKey: algoliaSearchApiKey,
      indexName: algoliaIndexName,
      contextualSearch: true,
      searchPagePath: "search",
      placeholder: "Search Atomic docs",
    },
    mermaid: {
      // "base" is the only Mermaid theme that accepts custom variables;
      // map it onto the atomic.dev Midnight + Atomic Pink palette.
      theme: { light: "base", dark: "base" },
      options: {
        fontSize: 15,
        themeVariables: {
          fontFamily: "var(--font-mono, ui-monospace, monospace)",
          // Surfaces
          background: "#07041a",
          primaryColor: "#130a36",
          primaryTextColor: "#f4eefe",
          primaryBorderColor: "#ff0a8c",
          secondaryColor: "#0c0726",
          tertiaryColor: "#0a0620",
          // Flowchart
          clusterBkg: "#0c0726",
          clusterBorder: "rgba(255, 255, 255, 0.14)",
          titleColor: "#f4eefe",
          nodeTextColor: "#f4eefe",
          lineColor: "#ff4ea8",
          edgeLabelBackground: "#0c0726",
          // Sequence diagram
          actorBkg: "#130a36",
          actorBorder: "#ff0a8c",
          actorTextColor: "#f4eefe",
          actorLineColor: "rgba(244, 238, 254, 0.42)",
          signalColor: "#f4eefe",
          signalTextColor: "#f4eefe",
          noteBkgColor: "#130a36",
          noteTextColor: "#f4eefe",
          noteBorderColor: "#c9006a",
          labelBoxBkgColor: "#0c0726",
          labelBoxBorderColor: "#ff0a8c",
          labelTextColor: "#f4eefe",
          loopTextColor: "#f4eefe",
          activationBkgColor: "#c9006a",
          activationBorderColor: "#ff0a8c",
          sequenceNumberColor: "#07041a",
        },
      },
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
