import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Everything search engines and AI assistants read is built from index.html, so it always
// matches the page: structured data, sitemap.xml, llms.txt and index.md (the page as Markdown).
const site = 'https://roopasubramanian.com/';

function readPage() {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8').replace(/<!--.*?-->/gs, '');
  const text = part => part.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const one = pattern => {
    const found = html.match(pattern);
    if (!found) throw new Error(`index.html no longer matches ${pattern}. Update vite.config.js to suit.`);
    return text(found[1]);
  };
  const projects = [...html.matchAll(/<a class="[^"]+" href="([^"]+)">.*?<h3>(.*?)<\/h3>\s*<p>(.*?)<\/p>/gs)]
    .map(([, url, name, about]) => ({ url: new URL(url).href, name: text(name), about: text(about) }));
  const sections = [...html.matchAll(/<div role="tabpanel"[^>]*>(.*?)<\/div>/gs)].map(([, part]) => ({
    title: text(part.match(/<h2>(.*?)<\/h2>/s)[1]),
    paragraphs: [...part.matchAll(/<p(?: class="([^"]+)")?>(.*?)<\/p>/gs)].filter(([, name]) => name !== 'line-small').map(([, , p]) => text(p)),
  }));
  if (!projects.length || !sections.length) throw new Error('No projects or sections found in index.html. Update vite.config.js to suit.');
  return {
    name: one(/<h1>(.*?)<\/h1>/s), role: one(/<p class="role">(.*?)<\/p>/s), line: one(/<p class="line">(.*?)<\/p>/s),
    description: one(/<meta name="description" content="([^"]+)"/), quote: one(/<blockquote>(.*?)<\/blockquote>/s), quotedFrom: one(/<figcaption>(.*?)<\/figcaption>/s),
    projects, sections,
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

export default defineConfig({ plugins: [discovery()] });
