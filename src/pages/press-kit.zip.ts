import { readFile, readdir } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { strToU8, zipSync } from 'fflate';
import { logos, pressDescription } from '../lib/press';
import { repo } from '../lib/release';

export const GET: APIRoute = async ({ site }) => {
  const files: Record<string, Uint8Array> = {
    'Toa.txt': strToU8(
      `${pressDescription.en}\n\n${pressDescription.es}\n\n${site}\n${repo}\n`,
    ),
    'screenshots/library.webp': await readFile('public/player.webp'),
  };
  for (const { file } of logos) {
    files[`logos/${file}`] = await readFile(`public/brand/${file}`);
  }
  const directory = 'src/assets/screenshots';
  for (const file of (await readdir(directory)).sort()) {
    if (file.endsWith('.png')) {
      files[`screenshots/${file}`] = await readFile(`${directory}/${file}`);
    }
  }
  // The source images are already compressed. Keep the archive reproducible.
  const archive = zipSync(files, { level: 0, mtime: new Date(2026, 0, 1) });
  return new Response(archive, {
    headers: { 'Content-Type': 'application/zip' },
  });
};
