import type { Lang } from './pages';
import type { history } from './release';

export type Release = (typeof history)[number];

// Editorial translations live outside the snapshot replaced by the updater.
const summaries: Record<string, string> = {
  '0.1.1':
    'Toa llega a Windows y a los Mac con chip de Apple. Las bibliotecas grandes se cargan más rápido y escuchar música ya no altera el progreso de los pódcasts.',
  '0.1.0':
    'La primera versión de Toa para Linux permite escuchar música local y pódcasts descargados sin cuenta, crear listas y seguir letras sincronizadas.',
};

export function releaseSummary(entry: Release, lang: Lang) {
  if (lang === 'es' && summaries[entry.version])
    return summaries[entry.version];
  return entry.notes.split(/\n\s*\n/)[0].replaceAll('\n', ' ');
}

export function upgradeNotice(entry: Release) {
  return (
    entry.notes
      .split(/\n\s*\n/)
      // Keep the 0.1.0 migration instructions in the full release notes only.
      .filter((block) => !block.startsWith('**Upgrading from 0.1.0:**'))
      .filter((block) =>
        /^(?:\*\*(?:Upgrading|Important|Warning|Breaking changes?)\b|>\s*\[!(?:WARNING|CAUTION|IMPORTANT)\])/i.test(
          block,
        ),
      )
      .map((block) =>
        block
          .replace(/^>\s*\[!\w+\]\s*/i, '')
          .replace(/^>\s?/gm, '')
          .replaceAll('**', '')
          .replaceAll('`', '')
          .replaceAll('\n', ' '),
      )
      .join(' ')
  );
}
