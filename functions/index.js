// The home page. AI assistants that ask for Markdown get index.md; everyone else gets the web page.
function wantsMarkdown(accept) {
  const weight = type => {
    const part = accept.split(',').map(p => p.trim().toLowerCase()).find(p => p.split(';')[0].trim() === type);
    return part ? Number(part.match(/;\s*q=([\d.]+)/)?.[1] ?? 1) : 0;
  };
  const markdown = weight('text/markdown');
  return markdown > 0 && markdown >= weight('text/html');
}

export async function onRequest({ request, env, next }) {
  const read = request.method === 'GET' || request.method === 'HEAD';
  const markdown = read && wantsMarkdown(request.headers.get('Accept') ?? '');
  const found = markdown ? await env.ASSETS.fetch(new Request(new URL('/index.md', request.url), { method: request.method })) : await next();
  const response = new Response(found.body, found);
  if (markdown) response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
  response.headers.append('Vary', 'Accept');
  return response;
}
