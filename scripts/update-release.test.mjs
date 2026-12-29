import assert from 'node:assert/strict';
import test from 'node:test';
import { refresh } from './update-release.mjs';
import { packagesFor } from '../src/lib/release.ts';

const previous = {
  version: '1.0.0',
  files: [
    'SHA256SUMS',
    ...packagesFor('1.0.0')
      .filter(({ os }) => os === 'linux')
      .map(({ file }) => file),
  ],
  managers: { aur: '1.0.0', homebrew: null, scoop: null, winget: null },
  history: [{ version: '1.0.0', date: '2026-01-01' }],
};

const files = ['SHA256SUMS', ...packagesFor('1.1.0').map(({ file }) => file)];

function mockDistribution(t, filenames = files) {
  const { Response } = globalThis;
  const release = {
    tag_name: 'v1.1.0',
    published_at: '2026-01-02T12:00:00Z',
    body: 'New release.\r\n\r\n- **Faster** playback.\r\n',
    assets: filenames.map((name) => ({ name, state: 'uploaded', size: 100 })),
  };
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/releases/latest')) return Response.json(release);
    if (url.endsWith('/releases/tags/v1.0.0'))
      return Response.json({ body: 'First release.' });
    if (url.includes('aur.archlinux.org'))
      return new Response(null, { status: 503 });
    if (url.endsWith('.rb')) return new Response('  version "1.1.0"');
    if (url.endsWith('.json')) return new Response(null, { status: 404 });
    if (url.includes('winget-pkgs'))
      return Response.json([{ name: '1.0.9' }, { name: '1.0.11' }]);
    throw new Error(`Unexpected URL: ${url}`);
  });
  return release;
}

test('preserves the last verified channel through an outage while others publish independently', async (t) => {
  mockDistribution(t);
  const next = await refresh(previous);
  assert.deepEqual(next.managers, {
    aur: '1.0.0',
    homebrew: '1.1.0',
    scoop: null,
    winget: '1.0.11',
  });
  assert.deepEqual(next.files, files.toSorted());
});

test('saves GitHub notes, backfills older entries and updates a tag in place', async (t) => {
  const release = mockDistribution(t);
  const next = await refresh(previous);
  assert.deepEqual(next.history, [
    {
      version: '1.1.0',
      date: '2026-01-02',
      notes: 'New release.\n\n- **Faster** playback.',
    },
    { ...previous.history[0], notes: 'First release.' },
  ]);
  release.body = 'Updated notes.';
  const updated = await refresh(next);
  assert.deepEqual(updated.history, [
    { ...next.history[0], notes: 'Updated notes.' },
    next.history[1],
  ]);
  release.body = null;
  assert.equal((await refresh(updated)).history[0].notes, '');
});

test('a single valid DEB cannot replace a complete Linux release', async (t) => {
  mockDistribution(t, ['toa_1.1.0_arm64.deb']);
  await assert.rejects(refresh(previous), /Incomplete Toa release/);
  assert.equal(previous.files.length, 7);
});

test('requires every package and SHA256SUMS even when other assets are present', async (t) => {
  const release = mockDistribution(t);
  for (const asset of release.assets) {
    const name = asset.name;
    asset.name = 'unrelated.zip';
    await assert.rejects(refresh(previous), (error) =>
      error.message.includes(name),
    );
    asset.name = name;
  }
});

test('rejects empty and unfinished uploads on the current tag', async (t) => {
  const release = mockDistribution(t);
  const current = { ...previous, version: '1.1.0', files };
  release.assets[1].state = 'starter';
  await assert.rejects(refresh(current), /Incomplete Toa release/);
  release.assets[1].state = 'uploaded';
  release.assets[1].size = 0;
  await assert.rejects(refresh(current), /Incomplete Toa release/);
});

test('a release without any matching binary cannot replace the download list', async (t) => {
  mockDistribution(t, ['docs.zip', 'SHA256SUMS', 'Toa-1.0.0-arm64.dmg']);
  await assert.rejects(refresh(previous), /Incomplete Toa release/);
});

test('only published stable releases with a valid date can enter the changelog', async (t) => {
  const release = mockDistribution(t);
  release.prerelease = true;
  await assert.rejects(refresh(previous), /Invalid or unpublished/);
  release.prerelease = false;
  release.published_at = 'invalid';
  await assert.rejects(refresh(previous), /Invalid or unpublished/);
});
