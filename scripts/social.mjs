import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { siApple, siLinux } from 'simple-icons';
import { languages, pages, socialPath } from '../src/lib/pages.ts';

// Generate on demand, like the screenshot gallery. Live builds don't need Chrome.
async function data(path, type) {
  return `data:${type};base64,${await readFile(path, 'base64')}`;
}
const logo = (await readFile('src/components/logo.astro', 'utf8')).split(
  '<style>',
)[0];
const valley = await data('public/brand/valley.webp', 'image/webp');
const font = await data(
  'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
  'font/woff2',
);
const library = await data('public/player-small.webp', 'image/webp');
const shots = {
  'guides/offline-podcast-player': await data(
    'src/assets/screenshots/podcasts.png',
    'image/png',
  ),
  'guides/play-flac-files': await data(
    'src/assets/screenshots/now-playing.png',
    'image/png',
  ),
  guides: await data('src/assets/screenshots/equalizer.png', 'image/png'),
};
const icons = {
  linux: siLinux.path,
  macos: siApple.path,
  windows: 'M1 1h10v10H1zm12 0h10v10H13zM1 13h10v10H1zm12 0h10v10H13z',
};
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await mkdir('public/social', { recursive: true });
  for (const lang of languages) {
    const es = lang === 'es';
    for (const { slug, title } of pages(lang)) {
      const heading = slug
        ? title
        : es
          ? 'Tu música y tus pódcasts sin conexión.'
          : 'Your music and podcasts, offline.';
      const label = icons[slug]
        ? es
          ? 'Descargas'
          : 'Downloads'
        : slug.startsWith('guides')
          ? es
            ? 'Guías'
            : 'Guides'
          : es
            ? 'Gratis y de código abierto'
            : 'Free and open source';
      await tab.setContent(`<style>
        @font-face {font-family:Figtree;src:url(${font});font-weight:100 900}
        body{margin:0;background:linear-gradient(100deg,#070b40f5 5%,#070b40bc 38%,#070b4020 70%),url(${valley}) center 54%/cover;color:#fff9ec;font-family:Figtree}
        main{position:absolute;left:66px;top:70px;width:440px}
        .logo{width:190px;height:auto}.current{display:none}
        h1{font-size:65px;font-weight:800;line-height:1.04;letter-spacing:-.045em;text-wrap:balance;margin:52px 0 28px}
        p{display:flex;align-items:center;gap:14px;color:#8ce1ff;font-size:29px;font-weight:650;margin:0}
        img{position:absolute;width:618px;top:80px;left:540px;border-radius:17px;box-shadow:0 0 0 5px #c7dcff33,0 24px 55px #020536bb}
      </style><main>${logo}<h1>${heading}</h1><p>${icons[slug] ? `<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="${icons[slug]}"/></svg>` : ''}${label}</p></main><img src="${shots[slug] ?? library}">`);
      await tab.evaluate('document.fonts.ready');
      await tab.screenshot({
        path: `public${socialPath(lang, slug)}`,
        quality: 91,
      });
    }
  }
} finally {
  await browser.close();
}
