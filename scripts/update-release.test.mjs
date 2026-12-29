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

function filesFor(version) {
  return ['SHA256SUMS', ...packagesFor(version).map(({ file }) => file)];
}

const files = filesFor('1.1.0');

function makeRelease({
  version = '1.1.0',
  date = '2026-01-02T12:00:00Z',
  filenames = filesFor(version),
} = {}) {
  return {
    tag_name: `v${version}`,
    published_at: date,
    body: 'New release.\r\n\r\n- **Faster** playback.\r\n',
    assets: filenames.map((name) => ({ name, state: 'uploaded', size: 100 })),
  };
}

function mockDistribution(
  t,
  release = makeRelease(),
  older = [],
  tagStatus = 200,
) {
  const { Response } = globalThis;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/releases?per_page=100&page=1'))
      return Response.json([release], {
        headers: { Link: `<${url.slice(0, -1)}2>; rel="next"` },
      });
    if (url.endsWith('/releases?per_page=100&page=2'))
      return Response.json(older);
    if (url.includes('/releases/tags/')) {
      const tag_name = url.split('/').at(-1);
      return Response.json(
        { tag_name, draft: false, prerelease: false },
        { status: tagStatus },
      );
    }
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
  const first = {
    tag_name: 'v1.0.0',
    published_at: '2026-01-01T10:00:00Z',
    body: 'First release.',
  };
  const release = mockDistribution(t, makeRelease(), [first]);
  const next = await refresh(previous);
  assert.deepEqual(next.history, [
    {
      version: '1.1.0',
      date: '2026-01-02T12:00:00Z',
      notes: 'New release.\n\n- **Faster** playback.',
    },
    { version: '1.0.0', date: first.published_at, notes: 'First release.' },
  ]);
  release.body = 'Updated notes.';
  first.body = 'Edited history.';
  const updated = await refresh(next);
  assert.deepEqual(updated.history, [
    { ...next.history[0], notes: 'Updated notes.' },
    { ...next.history[1], notes: 'Edited history.' },
  ]);
  release.body = null;
  assert.equal((await refresh(updated)).history[0].notes, '');
});

test('includes skipped stable releases once in publication order across pages', async (t) => {
  const intermediate = {
    tag_name: 'v1.0.1',
    published_at: '2026-01-02T08:00:00Z',
    body: 'Intermediate release.',
  };
  mockDistribution(t, makeRelease(), [
    { ...intermediate, tag_name: 'v2.0.0', draft: true },
    { ...intermediate, tag_name: 'v1.2.0', prerelease: true },
    { ...intermediate, tag_name: 'nightly' },
    intermediate,
    {
      ...intermediate,
      tag_name: 'v1.0.2',
      published_at: '2026-01-02T09:00:00Z',
    },
    intermediate,
  ]);
  const next = await refresh(previous);
  assert.equal(next.version, '1.1.0');
  assert.deepEqual(
    next.history.map(({ version }) => version),
    ['1.1.0', '1.0.2', '1.0.1'],
  );
  assert.equal(next.history[2].notes, intermediate.body);
});

test('drops deleted releases, drafts and prereleases from previously published history', async (t) => {
  const older = ['1.0.0', '1.0.1', '1.0.2'].map((version) =>
    makeRelease({ version, date: '2026-01-01T12:00:00Z' }),
  );
  mockDistribution(t, makeRelease(), older);
  const current = await refresh(previous);
  assert.equal(current.history.length, 4);
  older.pop();
  older[0].draft = true;
  older[1].prerelease = true;
  const next = await refresh(current);
  assert.deepEqual(next.history, [current.history[0]]);
  assert.deepEqual(next.files, current.files);
});

test('removing the most recent maintenance release can move the changelog date back', async (t) => {
  const backport = makeRelease({
    version: '1.0.1',
    date: '2026-01-03T12:00:00Z',
  });
  mockDistribution(t, backport, [makeRelease()]);
  const current = await refresh(previous);
  assert.equal(current.history[0].version, '1.0.1');
  backport.draft = true;
  const next = await refresh(current);
  assert.deepEqual(next.history, [current.history[1]]);
  assert.equal(next.version, '1.1.0');
});

test('a confirmed withdrawal removes the recommendation without promoting an older build', async (t) => {
  const older = [
    makeRelease({ version: '1.0.0', date: '2026-01-01T12:00:00Z' }),
  ];
  const release = mockDistribution(t, makeRelease(), older, 404);
  const current = await refresh(previous);
  release.draft = true;
  const withdrawn = await refresh(current);
  assert.equal(withdrawn.version, current.version);
  assert.deepEqual(withdrawn.files, []);
  assert.deepEqual(withdrawn.history, [current.history[1]]);
  older.pop();
  const empty = await refresh(withdrawn);
  assert.deepEqual(empty.history, []);
  release.draft = false;
  assert.deepEqual((await refresh(empty)).files, current.files);
});

test('a failed tag lookup cannot confirm a withdrawal', async (t) => {
  const release = mockDistribution(t, makeRelease(), [], 503);
  const current = await refresh(previous);
  release.draft = true;
  await assert.rejects(refresh(current), /releases\/tags\/v1\.1\.0: HTTP 503/);
});

test('a later maintenance release leads the changelog without replacing the recommended packages', async (t) => {
  const recommended = makeRelease({ version: '0.2.0' });
  const backport = makeRelease({
    version: '0.1.2',
    date: '2026-01-03T12:00:00Z',
  });
  mockDistribution(t, backport, [recommended]);
  const current = {
    ...previous,
    version: '0.2.0',
    files: filesFor('0.2.0').sort(),
    history: [{ version: '0.2.0', date: recommended.published_at }],
  };
  const next = await refresh(current);
  assert.equal(next.version, current.version);
  assert.deepEqual(next.files, current.files);
  assert.deepEqual(
    next.history.map(({ version }) => version),
    ['0.1.2', '0.2.0'],
  );
  assert.deepEqual(await refresh(next), next);
});

test('validates only the numerically highest stable version, even on a later page', async (t) => {
  const recommended = makeRelease({ version: '1.10.0' });
  const backport = makeRelease({
    version: '1.9.1',
    date: '2026-01-03T12:00:00Z',
    filenames: [],
  });
  mockDistribution(t, backport, [recommended]);
  assert.equal((await refresh(previous)).version, '1.10.0');
  recommended.assets.shift();
  await assert.rejects(
    refresh(previous),
    /Incomplete Toa release v1\.10\.0.*SHA256SUMS/,
  );
});

test('rejects downgrades when a fresh listing omits the recommended version', async (t) => {
  const release = mockDistribution(t);
  const current = await refresh(previous);
  Object.assign(
    release,
    makeRelease({ version: '1.0.1', date: '2026-01-03T12:00:00Z' }),
  );
  await assert.rejects(refresh(current), /Refusing to downgrade/);
});

test('a single valid DEB cannot replace a complete Linux release', async (t) => {
  mockDistribution(t, makeRelease({ filenames: ['toa_1.1.0_arm64.deb'] }));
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
  mockDistribution(
    t,
    makeRelease({
      filenames: ['docs.zip', 'SHA256SUMS', 'Toa-1.0.0-arm64.dmg'],
    }),
  );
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

test('a stale listing cannot roll back a release from the same day', async (t) => {
  mockDistribution(t);
  await assert.rejects(
    refresh({
      ...previous,
      version: '1.1.1',
      history: [{ version: '1.1.1', date: '2026-01-02T16:00:00Z' }],
    }),
    /keeping previous snapshot/,
  );
});
