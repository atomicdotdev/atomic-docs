# Atomic VCS Documentation

Official documentation site for Atomic VCS - a mathematically sound distributed version control system.

Built with [Docusaurus](https://docusaurus.io/), a modern static website generator.

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Local Development

```bash
npm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## 📁 Project Structure

```
atomic-docs/
├── docs/                       # Documentation markdown files
│   ├── intro.md               # Introduction page
│   ├── getting-started/       # Getting started guides
│   │   ├── installation.md
│   │   ├── first-repository.md
│   │   ├── basic-workflow.md
│   │   └── configuration.md
│   ├── concepts/              # Core concepts
│   ├── commands/              # Command reference
│   ├── remote/                # Remote operations
│   ├── advanced/              # Advanced topics
│   ├── guides/                # How-to guides
│   └── api/                   # API reference
├── src/                       # Custom React components
│   ├── css/                   # Custom CSS
│   └── pages/                 # Custom pages
├── static/                    # Static assets (images, etc.)
├── docusaurus.config.ts       # Site configuration
├── sidebars.ts                # Sidebar structure
└── package.json               # Dependencies
```

## 📝 Writing Documentation

### Creating a New Page

1. Create a new markdown file in the appropriate directory under `docs/`
2. Add frontmatter at the top:

```markdown
---
sidebar_position: 1
title: Your Page Title
---

# Your Page Title

Content goes here...
```

For a better link preview, add a one- or two-sentence `description` to the frontmatter. The production build uses the page’s title and description to create an Open Graph and X image. If no description is supplied, Docusaurus extracts one from the page. Set a frontmatter `image` only if the page needs its own artwork instead of the generated card.

3. The page will automatically appear in the sidebar based on the directory structure

### Markdown Features

Docusaurus supports extended markdown features:

#### Code Blocks

```bash
atomic init
atomic add .
atomic record -m "Initial commit"
```

#### Admonitions

```markdown
:::tip
This is a tip!
:::

:::warning
This is a warning!
:::

:::info
This is info!
:::
```

#### Tabs

```markdown
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

<Tabs>
  <TabItem value="linux" label="Linux">
    Instructions for Linux
  </TabItem>
  <TabItem value="mac" label="macOS">
    Instructions for macOS
  </TabItem>
</Tabs>
```

## 🚢 Deployment

The docs are moving from GitHub Pages to Netlify. Keep `https://docs.atomic.dev` as the canonical URL and deploy this repository separately from the `atomic.dev` marketing site.

1. Import `atomicdotdev/atomic-docs` into Netlify, use `release` as the production branch, and leave the base directory at the repository root. [`netlify.toml`](netlify.toml) tells Netlify to use Node 22, run `npm run build`, and publish `build/`. The build includes `llms-full.txt`.
2. Before changing DNS, open `/getting-started/installation` directly on the preview, confirm a missing URL returns HTTP 404 with the branded page, and check `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and `/llms-full.txt`. Do not add a catch-all rewrite to `index.html`: Docusaurus generates static pages and a `404.html`.
3. Add `docs.atomic.dev` to the Netlify docs site and update only the `docs` DNS record to the target Netlify provides. Verify HTTPS, direct links, and Algolia search on the custom domain.
4. Leave the GitHub Pages workflow running through the cutover so the `docs` DNS record can be pointed back to GitHub Pages if needed. Retire that workflow separately once Netlify is stable.

## 🎨 Customization

### Theme Configuration

Edit `docusaurus.config.ts` to customize:

- Site title and tagline
- Color mode (light/dark)
- Navbar items
- Footer links
- Logo and favicon

### Custom CSS

Edit `src/css/custom.css` to add custom styles:

```css
:root {
  --ifm-color-primary: #0ea5e9;
  --ifm-color-primary-dark: #0284c7;
  --ifm-color-primary-darker: #0369a1;
}
```

### Custom Components

Create React components in `src/components/` and import them in your markdown:

```markdown
import MyComponent from '@site/src/components/MyComponent';

<MyComponent />
```

## 🔍 Search

### Algolia DocSearch

The classic Docusaurus preset includes Algolia DocSearch, so no additional package is required. Public DocSearch credentials are configured in `docusaurus.config.ts`; they can be overridden when running or deploying the site:

```bash
ALGOLIA_APP_ID=your_application_id \
ALGOLIA_SEARCH_API_KEY=your_search_only_api_key \
ALGOLIA_INDEX_NAME="Atomic Docs Docusaurus" \
npm run build
```

The search-only API key is designed for browser use and is safe to include in the site configuration. Never provide an Algolia admin API key.

The crawler must target `https://docs.atomic.dev/` and should use Algolia's recommended Docusaurus v3 crawler configuration. After changing crawler or index settings, trigger a new crawl in the Algolia dashboard.

## 📊 Analytics

The docs load one GA4 property (`G-NWP8LGDP27`) and one AttriFast site from
the `scripts` entries in `docusaurus.config.ts`. The GA4 bootstrap that runs
before them lives in `src/analytics/docs-analytics.js` and is inlined into
every page's `<head>`. It:

- disables GA4 on any host other than `docs.atomic.dev`, so local servers and
  previews never report to production (events still appear in
  `window.dataLayer` and the browser console);
- reads the two-minute `atomic_docs_handoff` cookie that atomic.dev sets when a
  visitor who accepted analytics there follows a Docs or Get started CTA, and
  adds `cta_type`, `placement`, `entry_source`, `entry_medium`,
  `entry_campaign`, and `entry_page` to that landing `page_view` only;
- sends `cta_click` (`cta_type: founding_team`, `placement`) for links to
  `https://atomic.dev/founding/`.

Link to atomic.dev pages without UTM parameters: they would replace the
visitor's original campaign on atomic.dev. Links to Atomic's own sites keep the
referrer instead (`rel="noopener"`, not Docusaurus's default
`noopener noreferrer`): markdown links through `src/theme/MDXComponents/A`, and
navbar and footer items through `rel: ownSiteRel` in `docusaurus.config.ts`.
atomic.dev then records a visit from the docs, but only when the visitor has no
other source stored. Run `npm test` after `npm run build` to check the bootstrap
and the built pages.

## 🧪 Testing

### Check for Broken Links

```bash
npm run build
npm run serve
```

Then test all links manually or use a link checker.

### Lighthouse Audit

Run Lighthouse audit on your deployed site:

```bash
npm install -g @lhci/cli
lhci autorun --upload.target=temporary-public-storage
```

## 🤝 Contributing

### Documentation Guidelines

1. **Be Clear**: Write for users who are new to Atomic
2. **Be Concise**: Get to the point quickly
3. **Use Examples**: Show code examples for commands
4. **Add Context**: Explain why, not just how
5. **Cross-Reference**: Link to related topics

### Style Guide

- Use present tense ("Atomic creates" not "Atomic will create")
- Use second person ("you can" not "the user can")
- Use active voice ("run the command" not "the command should be run")
- Keep paragraphs short (3-4 sentences max)
- Use code formatting for commands, file names, and code

### Submitting Changes

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally with `npm start`
5. Build to verify: `npm run build`
6. Submit a pull request

## 📚 Resources

- [Docusaurus Documentation](https://docusaurus.io/docs)
- [Markdown Guide](https://www.markdownguide.org/)
- [Atomic VCS GitHub](https://github.com/atomic-vcs/atomic)
- [Fly.io Documentation](https://fly.io/docs/)

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Build Errors

```bash
# Clear cache and rebuild
rm -rf .docusaurus build node_modules
npm install
npm run build
```

### Deployment Issues

Check the build logs:

```bash
fly logs
```

## 📄 License

This documentation is licensed under the MIT License. See the main Atomic VCS repository for the software license.

---

**Need help?** Join our [Discord community](https://discord.gg/atomic-vcs) or [open an issue](https://github.com/atomic-vcs/atomic/issues).
