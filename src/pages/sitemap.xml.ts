import type { APIRoute } from 'astro';
import posts from '../content/blogs.json';
import { treatments } from '../content/treatments.js';
// Update when the clinic, doctor, Hindi or treatment pages change.
const pagesUpdated = '2026-12-27';
export const GET: APIRoute = ({ site }) => {
  const published = posts.filter(p => p.published);
  const entries = [
    ...['/', '/hi/', '/dr-rohan-bharti/', '/treatments/', ...treatments.map(t => `/treatments/${t.slug}/`), ...(published.length ? ['/blog/'] : [])].map(path => [path, pagesUpdated]),
    ...published.map(p => [`/blog/${p.slug}/`, p.dateModified])
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map(([path, date]) => `<url><loc>${new URL(path, site)}</loc><lastmod>${date}</lastmod></url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
