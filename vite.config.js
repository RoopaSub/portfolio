import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { line, name, projects, quote, role, sections } from './src/content.js';

// Everything search engines and AI assistants read is built from src/content.js, so it always
// matches the page: structured data, sitemap.xml, llms.txt and index.md (the page as Markdown).
const site = 'https://roopasubramanian.com/';

function readPage() {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  return {
    name, role, line, projects, quote: quote.words, quotedFrom: quote.from,
    description: html.match(/<meta name="description" content="([^"]+)"/)[1],
    sections: sections.map(({ title, text }) => ({ title, paragraphs: [text] })),
  };
}

function structuredData(page, now) {
  const person = `${site}#roopa`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}#website`, url: site, name: page.name, description: page.description, inLanguage: 'en', publisher: { '@id': person } },
      { '@type': 'ProfilePage', '@id': `${site}#page`, url: site, name: `${page.name}, ${page.role}`, description: page.description, inLanguage: 'en', dateModified: now, isPartOf: { '@id': `${site}#website` }, mainEntity: { '@id': person } },
      {
        '@type': 'Person', '@id': person, name: page.name, url: site, jobTitle: page.role, description: page.line,
        knowsAbout: ['Teaching', 'Mentoring', 'Computer programming'],
        hasCredential: [['MCA', 'Master of Computer Applications'], ['B.Ed.', 'Bachelor of Education']]
          .map(([alternateName, name]) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name, alternateName })),
      },
      ...page.projects.map(p => ({ '@type': 'WebSite', '@id': `${p.url}#website`, url: p.url, name: p.name, description: p.about, creator: { '@id': person } })),
    ],
  };
}

function markdown(page) {
  return `# ${page.name}

> ${page.role}. ${page.line}

## Projects

${page.projects.map(p => `- [${p.name}](${p.url}): ${p.about}`).join('\n')}

${page.sections.map(s => `## ${s.title}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n')}

${page.quote} ${page.quotedFrom}
`;
}

function llms(page) {
  return `# ${page.name}

> ${page.description}

${page.sections[0].paragraphs[0]}

## Projects

${page.projects.map(p => `- [${p.name}](${p.url}): ${p.about}`).join('\n')}

## About

- [Full profile](${site}index.md): the whole home page as Markdown, with ${page.name}'s approach to teaching, beliefs and interests
- [Home page](${site}): the same content as a web page
`;
}

function discovery() {
  const page = readPage(), now = new Date().toISOString();
  return {
    name: 'discovery',
    transformIndexHtml: () => [{
      tag: 'script', attrs: { type: 'application/ld+json' }, injectTo: 'head',
      children: JSON.stringify(structuredData(page, now)).replace(/</g, '\\u003c'),
    }],
    generateBundle() {
      const add = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
      add('index.md', markdown(page));
      add('llms.txt', llms(page));
      add('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}</loc><lastmod>${now}</lastmod></url>\n</urlset>\n`);
    },
  };
}

// The second build only makes the HTML of the page, for scripts/prerender.mjs.
export default defineConfig(({ isSsrBuild }) => ({ plugins: isSsrBuild ? [] : [discovery()], publicDir: isSsrBuild ? false : 'public', ssr: { noExternal: true } }));
