# Roopa Subramanian

The portfolio at https://roopasubramanian.com. The whole site fits on one screen, in light and dark themes. Built with Vite and hosted on Cloudflare Pages. Every push to `main` deploys automatically.

- `index.html`: all of the text, project links and small illustrations
- `src/style.css`: colours, type and layout
- `greeting/`: the festival greeting. Swap the file in this folder to change it, or delete it to take it down
- `vite.config.js`: builds `sitemap.xml`, `llms.txt`, `index.md` and the structured data from `index.html`, so they never need editing by hand
- `functions/index.js`: gives AI assistants the Markdown version when they ask for it
- `public/robots.txt`: tells crawlers what they may do
- `scripts/draw-tree.mjs`: draws the hero tree (`npm run draw` writes `public/tree.svg` and `public/tree-dark.svg`)

## Work on it

    npm install
    npm run dev

`npm run build` writes the finished site to `dist/`.
