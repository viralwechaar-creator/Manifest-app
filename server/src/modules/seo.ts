import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { Router } from 'express';
import { config } from '../config';
import { query } from '../db';
import { asyncH } from '../middleware/errors';
import { PUBLIC_DIR } from './uploads';

/** robots.txt and sitemap.xml: public pages only. Private areas, the API and personal data are never listed. */
export const seoRouter = Router();
const base = () => new URL(config.PUBLIC_ORIGIN).origin;
const PAGES = ['', 'about', 'principal', 'vision-mission', 'academics', 'curriculum', 'departments', 'faculty', 'infrastructure', 'admissions', 'admissions/enquiry', 'admissions/apply', 'gallery', 'events', 'achievements', 'news', 'calendar', 'transport', 'alumni', 'careers', 'contact', 'policies', 'documents'];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

seoRouter.get('/robots.txt', (_req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(`User-agent: *\nAllow: /\nDisallow: /portal\nDisallow: /family\nDisallow: /login\nDisallow: /api/\nDisallow: /uploads/private\n\nSitemap: ${base()}/sitemap.xml\n`);
});
seoRouter.get('/sitemap.xml', asyncH(async (_req, res) => {
  const urls = PAGES.map((p) => ({ loc: `${base()}/${p}`.replace(/\/$/, p ? '' : '/'), freq: p === '' ? 'weekly' : 'monthly' }));
  const news = (await query("select id from news where published order by id desc limit 200").catch(() => ({ rows: [] as { id: number }[] }))).rows;
  const albums = (await query('select id from gallery_albums where published order by id desc limit 100').catch(() => ({ rows: [] as { id: number }[] }))).rows;
  for (const n of news) urls.push({ loc: `${base()}/news/${n.id}`, freq: 'yearly' });
  for (const a of albums) urls.push({ loc: `${base()}/gallery/${a.id}`, freq: 'yearly' });
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><changefreq>${u.freq}</changefreq></url>`).join('\n')}\n</urlset>\n`);
}));

/**
 * Home-screen icon and install manifest, built from the school's own logo (Site settings -> Logo), so
 * "Add to Home Screen" shows the school's mark. iPhone shows a transparent icon on black and ignores a
 * redirected icon, so the logo is centred on a white tile and sent as real image bytes.
 */
const setting = async (key: string) => (await query('select value from site_settings where key=$1', [key]).catch(() => ({ rows: [] as { value: string }[] }))).rows[0]?.value as string | undefined;
async function logoBytes(): Promise<Buffer | null> {
  const url = (await setting('logo_url')) || '';
  if (url.startsWith('/uploads/')) {
    const name = path.basename(url.split('?')[0]);
    const file = path.join(PUBLIC_DIR, name);
    if (file.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(file)) return fs.promises.readFile(file);
  }
  const dist = path.resolve(__dirname, '../../../web/dist/logo.png');
  return fs.existsSync(dist) ? fs.promises.readFile(dist) : null;
}
async function tile(size: number): Promise<Buffer | null> {
  const src = await logoBytes();
  if (!src) return null;
  const inner = Math.round(size * 0.72);
  const logo = await sharp(src).resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 3, background: '#ffffff' } }).composite([{ input: logo, gravity: 'center' }]).png().toBuffer();
}
for (const [route, size] of [['/apple-touch-icon.png', 180], ['/apple-touch-icon-precomposed.png', 180], ['/icon-192.png', 192], ['/icon-512.png', 512]] as const) {
  seoRouter.get(route, asyncH(async (_req, res) => {
    const png = await tile(size);
    if (!png) { res.status(404).end(); return; }
    res.type('image/png').set('Cache-Control', 'public, max-age=300').send(png);
  }));
}
seoRouter.get('/manifest.webmanifest', asyncH(async (_req, res) => {
  const name = (await setting('school_name')) || 'School';
  res.type('application/manifest+json').set('Cache-Control', 'public, max-age=300').send(JSON.stringify({
    name, short_name: name.length > 12 ? name.slice(0, 12) : name, start_url: '/', scope: '/', display: 'standalone',
    background_color: '#ffffff', theme_color: '#4e5b70',
    icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }]
  }));
}));
