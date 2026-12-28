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

### Deploy to Fly.io

1. Install the Fly.io CLI:

```bash
curl -L https://fly.io/install.sh | sh
```

2. Login to Fly.io:

```bash
fly auth login
```

3. Launch your app (first time):

```bash
fly launch
```

This will:
- Create a new Fly.io app
- Set up the configuration
- Deploy your app

4. Deploy updates:

```bash
fly deploy
```

5. Open your deployed site:

```bash
fly open
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

1. Build the site:

```bash
npm run build
```

2. Deploy the `build` directory to Netlify:

```bash
npm install -g netlify-cli
netlify deploy --prod --dir=build
```

### Deploy to GitHub Pages

1. Update `docusaurus.config.ts`:

```typescript
url: 'https://username.github.io',
baseUrl: '/repo-name/',
organizationName: 'username',
projectName: 'repo-name',
```

2. Deploy:

```bash
GIT_USER=<your-username> npm run deploy
```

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

## Social link previews

`npm run build` renders one 1200 × 630 PNG per doc under `build/assets/og/`.
Open Graph and X metadata are present in the initial HTML. The generator uses
the same GT America typography and Atomic mark as the main website. The font
files in `scripts/og-assets` stay in the build environment.

Set `description` in page front matter for a concise, complete summary. The
title and description determine the image URL, so revising either creates a
fresh image. Use `image` in front matter to supply an explicit override.
After changing the design, bump the version in `src/theme/DocItem/Metadata`.

The default origin is `https://docs.atomic.dev`. For a public staging build,
set `DOCS_SITE_URL` to its HTTPS origin before building, or pass it as a Docker
build argument. Preview crawlers need public access to the page and image.
Use a full build to check cards because the development server skips postbuild.

## Cross-site navigation in Cloudflare

The docs use [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/).
Check that the beacon runs once on each production hostname in the same Cloudflare
account. When Cloudflare injects it at the edge, leave the docs bundle free of
analytics scripts. Proxying traffic alone does not confirm Web Analytics coverage.

In Web Analytics, select the destination site and filter **Referer** by the source
host. Use **Path** to see where visitors landed.

| Direction | Destination | Referring host |
| --- | --- | --- |
| Main site to docs | docs.atomic.dev | atomic.dev or www.atomic.dev |
| Docs to main site | atomic.dev or www.atomic.dev | docs.atomic.dev |

For a combined report, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`
in the reporting shell. Use a [read-only Account Analytics token](https://developers.cloudflare.com/analytics/graphql-api/getting-started/authentication/api-token-auth/).
Keep it out of the docs build, browser, and repository.

```bash
node scripts/cloudflare-navigation.mjs
```

The default covers the last seven complete UTC days. To select an inclusive
range, append two dates in YYYY-MM-DD format. The report queries the account's
Web Analytics GraphQL dataset for visit totals and up to ten landing paths per
host pair. Totals include destinations outside the top ten. Missing traffic on
either site produces an error instead of a misleading zero.

These are aggregate arrivals. A person can cross several times. A visit back to
the main site can also start with a reader who arrived at the docs independently.
Do not interpret the ratio as a return rate or as unique people. Blocked beacons
and suppressed referrers can leave visits unattributed.

Links to the main site retain `noopener` and use `referrerPolicy="strict-origin"`
so only the docs origin travels with the request. Keep this behavior on new
navigation links. Do not add campaign tags or visitor identifiers to internal links.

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