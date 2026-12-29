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

export function upgradeNotice(entry: Release, lang: Lang) {
  if (entry.version === '0.1.1') {
    return lang === 'es'
      ? 'Si usas Toa 0.1.0, cierra la aplicación y haz una copia de la carpeta de datos (en Linux, ~/.local/share/toa). Al abrir Toa 0.1.1 se actualiza la base de datos music.sqlite3 y la versión anterior ya no puede leerla.'
      : 'If you use Toa 0.1.0, quit the app and back up its data folder (~/.local/share/toa on Linux) before updating. Opening 0.1.1 migrates music.sqlite3. Version 0.1.0 cannot read the updated database.';
  }
  // Surface upgrade paragraphs and GitHub warning alerts in new releases.
  return entry.notes
    .split(/\n\s*\n/)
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
    .join(' ');
}
