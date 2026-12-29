import { writeFile } from 'node:fs/promises';
import { warn } from 'node:console';
import { URL } from 'node:url';
import { packagesFor } from '../src/lib/release.ts';
import saved from '../src/lib/release.json' with { type: 'json' };

const semver = /^\d+\.\d+\.\d+$/;
const compareVersions = new Intl.Collator('en', { numeric: true }).compare;
const api = 'https://api.github.com/repos';
const releases = `${api}/LimbatusDev/toa-player/releases`;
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
      .sort((a, b) => compareVersions(b, a))[0];
  },
};

async function publishedReleases() {
  const published = [];
  for (let page = 1; ; page++) {
    const response = await request(`${releases}?per_page=100&page=${page}`);
    for (const release of await response.json()) {
      if (
        !release.draft &&
        !release.prerelease &&
        /^v\d+\.\d+\.\d+$/.test(release.tag_name) &&
        Number.isFinite(Date.parse(release.published_at))
      ) {
        published.push(release);
      }
    }
    if (!response.headers.get('link')?.includes('rel="next"')) break;
  }
  return published.sort(
    (a, b) =>
      Date.parse(b.published_at) - Date.parse(a.published_at) ||
      compareVersions(b.tag_name, a.tag_name),
  );
}

function validateDownloads(release) {
  const version = release.tag_name.slice(1);
  const files = new Set(
    release.assets
      .filter(({ state, size }) => state === 'uploaded' && size > 0)
      .map(({ name }) => name),
  );
  const packages = packagesFor(version).map(({ file }) => file);
  // The player publishes all desktop packages and the checksum file together.
  const missing = [...packages, 'SHA256SUMS'].filter(
    (file) => !files.has(file),
  );
  if (missing.length) {
    throw new Error(
      `Incomplete Toa release v${version}; missing or empty: ${missing.join(', ')}. Keeping previous snapshot`,
    );
  }
  return { version, files: [...files].sort() };
}

async function recommendedDownloads(published, previousVersion) {
  // A maintenance release can be published after a higher stable version.
  const recommended = published.reduce(
    (best, release) =>
      !best || compareVersions(release.tag_name, best.tag_name) > 0
        ? release
        : best,
    null,
  );
  const previousTag = `v${previousVersion}`;
  if (recommended && compareVersions(recommended.tag_name, previousTag) >= 0) {
    return validateDownloads(recommended);
  }

  // A stale listing can omit the recommended tag. Verify it independently
  // before removing its links, and retain the version as a floor on recovery.
  const response = await request(`${releases}/tags/${previousTag}`, true);
  if (response) {
    const release = await response.json();
    if (!release.draft && !release.prerelease) {
      const reason = recommended
        ? `Refusing to downgrade Toa from ${previousTag} to ${recommended.tag_name}`
        : 'Invalid or unpublished Toa release';
      throw new Error(`${reason}; keeping previous snapshot`);
    }
  }
  return { version: previousVersion, files: [] };
}

export async function refresh(previous) {
  const published = await publishedReleases();
  const { version, files } = await recommendedDownloads(
    published,
    previous.version,
  );

  // The complete, date-sorted listing is authoritative, including removals.
  const entries = new Map();
  for (const release of published) {
    const tag = release.tag_name.slice(1);
    if (!entries.has(tag)) {
      entries.set(tag, {
        version: tag,
        date: release.published_at,
        notes: (release.body ?? '').replaceAll('\r\n', '\n').trim(),
      });
    }
  }
  const history = [...entries.values()];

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
  return { version, files, managers, history };
}

if (import.meta.main) {
  const snapshot = await refresh(saved);
  await writeFile(
    new URL('../src/lib/release.json', import.meta.url),
    JSON.stringify(snapshot, null, 2) + '\n',
  );
}
