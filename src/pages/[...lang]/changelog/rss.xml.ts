import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { languages, pathFor } from '../../../lib/pages';
import { history } from '../../../lib/release';
import { releaseSummary, upgradeNotice } from '../../../lib/release-notes';

export function getStaticPaths() {
  return languages.map((lang) => ({
    params: { lang: lang === 'en' ? undefined : lang },
  }));
}

export const GET: APIRoute = ({ params, site }) => {
  const lang = params.lang === 'es' ? 'es' : 'en';
  const changelog = new URL(pathFor(lang, 'changelog'), site);
  return rss({
    title: lang === 'es' ? 'Novedades de Toa' : 'Toa changelog',
    description:
      lang === 'es'
        ? 'Versiones y avisos de actualización de Toa.'
        : 'Toa releases and upgrade notices.',
    site: changelog,
    customData: `<language>${lang}</language>`,
    items: history.map((entry) => ({
      title: `Toa v${entry.version}`,
      link: new URL(`#v${entry.version}`, changelog).href,
      pubDate: new Date(entry.date),
      description: [releaseSummary(entry, lang), upgradeNotice(entry, lang)]
        .filter(Boolean)
        .join('\n\n'),
    })),
  });
};
