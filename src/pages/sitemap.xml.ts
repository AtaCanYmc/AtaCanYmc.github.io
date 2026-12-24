import type { APIRoute } from 'astro';
import portfolio from '../data/portfolio.json';
import resume from '../data/resume.json';

export const GET: APIRoute = ({ site }) => {
  // ISO timestamps sort chronologically, so the last one is the newest snapshot.
  const lastModified = [portfolio.generatedAt, resume.generatedAt].filter(Boolean).sort().at(-1);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site!.href}</loc>${lastModified ? `\n    <lastmod>${lastModified}</lastmod>` : ''}
  </url>
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
