import { writeFile } from 'node:fs/promises';
import { warn } from 'node:console';
import { URL } from 'node:url';
import { packagesFor } from '../src/lib/release.ts';
import saved from '../src/lib/release.json' with { type: 'json' };

const semver = /^\d+\.\d+\.\d+$/;
const api = 'https://api.github.com/repos';
const raw = 'https://raw.githubusercontent.com';

async function request(url, optional = false) {
  const response = await globalThis.fetch(url, {
    signal: globalThis.AbortSignal.timeout(10000),
  });
  if (optional && response.status === 404) return null;
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

const registries = {
  async aur() {
    const response = await request(
      'https://aur.archlinux.org/rpc/v5/info/toa-player-bin',
    );
    const { results } = await response.json();
    return results.length ? results[0].Version.split('-')[0] : null;
  },
  async homebrew() {
    const response = await request(
      `${raw}/ragnarok22/homebrew-tap/main/Casks/toa.rb`,
      true,
    );
    return (
      response && (await response.text()).match(/^\s*version "([\d.]+)"/m)?.[1]
    );
  },
  async scoop() {
    const response = await request(
      `${raw}/LimbatusDev/scoop-bucket/main/bucket/toa.json`,
      true,
    );
    return response && (await response.json()).version;
  },
  async winget() {
    const response = await request(
      `${api}/microsoft/winget-pkgs/contents/manifests/l/Limbatus/Toa`,
      true,
    );
    if (!response) return null;
    return (await response.json())
      .map(({ name }) => name)
      .filter((name) => semver.test(name))
      .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))[0];
  },
};

export async function refresh(previous) {
  // Keep the last confirmed value for each registry independently on outages.
  const managers = { ...previous.managers };
  await Promise.all(
    Object.entries(registries).map(async ([key, lookup]) => {
      try {
        const value = await lookup();
        if (value !== null && !semver.test(value))
          throw new Error('Unexpected package version');
        managers[key] = value;
      } catch (error) {
        warn(`Keeping last known ${key} version:`, error);
      }
    }),
  );
  const response = await request(
    `${api}/LimbatusDev/toa-player/releases/latest`,
  );
  const release = await response.json();
  const version = release.tag_name.slice(1);
  const assets = new Set(release.assets.map(({ name }) => name));
  if (
    release.tag_name !== `v${version}` ||
    !semver.test(version) ||
    !packagesFor(version).some(({ file }) => assets.has(file))
  ) {
    throw new Error(
      'No recognizable Toa release packages; keeping previous snapshot',
    );
  }
  const history = [
    { version, date: release.published_at.slice(0, 10) },
    ...previous.history.filter((entry) => entry.version !== version),
  ];
  return { version, files: [...assets].sort(), managers, history };
}

if (import.meta.main) {
  const snapshot = await refresh(saved);
  await writeFile(
    new URL('../src/lib/release.json', import.meta.url),
    JSON.stringify(snapshot, null, 2) + '\n',
  );
}
