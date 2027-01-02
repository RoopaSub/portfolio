# Roopa Subramanian

The portfolio at https://roopasubramanian.com. On computers everything fits on one screen with the menu at the side. On phones it is one column that scrolls, with the menu at the bottom. Light and dark themes. Built with React and Vite and hosted on Cloudflare Pages. Every push to `main` deploys automatically.

- `src/content.js`: all of the text and project links. Add a project here with one line
- `src/App.jsx`: the page, built with [@ananthvk/ui](https://design.ananthvk.com) in its Full colour look
- `scripts/theme.mjs`: the yellow, greens and lettering (`npm run theme` writes `src/theme.css`)
- `src/style.css`: the layout
- `scripts/prerender.mjs`: puts the finished page into the HTML at the end of a build
- `greeting/`: the festival greeting. Swap the file in this folder to change it, or delete it to take it down
- `vite.config.js`: builds `sitemap.xml`, `llms.txt`, `index.md` and the structured data from `src/content.js`, so they never need editing by hand
- `functions/index.js`: gives AI assistants the Markdown version when they ask for it
- `public/robots.txt`: tells crawlers what they may do
- `scripts/draw-tree.mjs`: draws the hero tree (`npm run draw` writes `public/tree.svg` and `public/tree-dark.svg`)

## Work on it

    npm install
    npm run dev

`npm run build` writes the finished site to `dist/`.
