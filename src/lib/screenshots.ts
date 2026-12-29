import { getImage } from 'astro:assets';
import nowPlaying from '../assets/screenshots/now-playing.png';
import equalizer from '../assets/screenshots/equalizer.png';
import podcasts from '../assets/screenshots/podcasts.png';
import miniPlayer from '../assets/screenshots/mini-player.png';
import type { Lang } from './pages';

// Share the hero's existing files with the Library tab.
export const library = (lang: Lang) => ({
  src: '/player.webp',
  srcset: '/player-small.webp 1090w, /player.webp 2180w',
  width: 2180,
  height: 1658,
  alt:
    lang === 'es'
      ? 'Biblioteca de álbumes de Toa en Linux con By the Water y la barra de progreso en forma de río'
      : 'Toa’s album library on Linux, playing By the Water with the river progress bar',
});

const views = [
  {
    id: 'now-playing',
    title: 'Now Playing',
    titleEs: 'En reproducción',
    altEs:
      'By the Water de Elio Cruz junto a la portada de Malecón y tres canciones en la cola',
    source: nowPlaying,
    alt: 'By the Water by Elio Cruz playing beside the Malecón cover and three tracks queued up next',
  },
  {
    id: 'equalizer',
    title: 'Equalizer',
    titleEs: 'Ecualizador',
    altEs:
      'Ecualizador de diez bandas con el ajuste Electronic y la prevención de distorsión activada',
    source: equalizer,
    alt: 'Ten equalizer bands with the Electronic preset selected and distortion prevention enabled',
  },
  {
    id: 'podcasts',
    title: 'Podcasts',
    titleEs: 'Pódcasts',
    altEs:
      'Suscripciones a pódcasts y episodios de Blue Hours con una descarga en curso',
    source: podcasts,
    alt: 'Podcast subscriptions and the Blue Hours episode list with a download in progress',
  },
  {
    id: 'mini-player',
    title: 'Mini Player',
    titleEs: 'Modo mini',
    altEs:
      'Reproductor compacto con la portada, los controles y el progreso de By the Water',
    source: miniPlayer,
    alt: 'Compact player with album art, playback controls and a wave showing progress through By the Water',
  },
];

export async function getScreenshots(lang: Lang) {
  const es = lang === 'es';
  const screenshots = await Promise.all(
    views.map(async ({ id, title, source, alt, titleEs, altEs }) => {
      const { width, height } = source;
      const { src, srcSet } = await getImage({
        src: source,
        widths: [width / 2, width],
        format: 'webp',
        quality: 90,
      });
      return {
        id,
        title: es ? titleEs : title,
        image: {
          src,
          srcset: srcSet.attribute,
          width,
          height,
          alt: es ? altEs : alt,
        },
      };
    }),
  );
  return [
    {
      id: 'library',
      title: es ? 'Biblioteca' : 'Library',
      image: library(lang),
    },
    ...screenshots,
  ];
}
