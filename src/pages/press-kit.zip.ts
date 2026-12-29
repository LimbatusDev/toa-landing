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
  async function addFiles(source: string, folder: string, names: string[]) {
    const contents = await Promise.all(
      names.map((name) => readFile(`${source}/${name}`)),
    );
    // Insert in input order regardless of which read finished first.
    names.forEach((name, index) => {
      files[`${folder}/${name}`] = contents[index];
    });
  }

  await addFiles(
    'public/brand',
    'logos',
    logos.map(({ file }) => file),
  );
  const directory = 'src/assets/screenshots';
  const screenshots = (await readdir(directory))
    .filter((file) => file.endsWith('.png'))
    .sort();
  await addFiles(directory, 'screenshots', screenshots);
  // The source images are already compressed. Keep the archive reproducible.
  const archive = zipSync(files, { level: 0, mtime: new Date(2026, 0, 1) });
  return new Response(archive, {
    headers: { 'Content-Type': 'application/zip' },
  });
};
