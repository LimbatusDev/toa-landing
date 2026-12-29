import { getImage } from 'astro:assets';
import nowPlaying from '../assets/screenshots/now-playing.png';
import equalizer from '../assets/screenshots/equalizer.png';
import podcasts from '../assets/screenshots/podcasts.png';
import miniPlayer from '../assets/screenshots/mini-player.png';

// Share the hero's existing files with the Library tab.
export const library = {
  src: '/player.webp',
  srcset: '/player-small.webp 1090w, /player.webp 2180w',
  width: 2180,
  height: 1658,
  alt: 'Toa’s album library on Linux, playing By the Water with the river progress bar',
};

const views = [
  {
    id: 'now-playing',
    title: 'Now Playing',
    source: nowPlaying,
    alt: 'By the Water by Elio Cruz playing beside the Malecón cover and three tracks queued up next',
  },
  {
    id: 'equalizer',
    title: 'Equalizer',
    source: equalizer,
    alt: 'Ten equalizer bands with the Electronic preset selected and distortion prevention enabled',
  },
  {
    id: 'podcasts',
    title: 'Podcasts',
    source: podcasts,
    alt: 'Podcast subscriptions and the Blue Hours episode list with a download in progress',
  },
  {
    id: 'mini-player',
    title: 'Mini Player',
    source: miniPlayer,
    alt: 'Compact player with album art, playback controls and a wave showing progress through By the Water',
  },
];

export async function getScreenshots() {
  const screenshots = await Promise.all(
    views.map(async ({ id, title, source, alt }) => {
      const { width, height } = source;
      const { src, srcSet } = await getImage({
        src: source,
        widths: [width / 2, width],
        format: 'webp',
        quality: 90,
      });
      return {
        id,
        title,
        image: { src, srcset: srcSet.attribute, width, height, alt },
      };
    }),
  );
  return [{ id: 'library', title: 'Library', image: library }, ...screenshots];
}
