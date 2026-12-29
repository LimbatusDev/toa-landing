import assert from 'node:assert/strict';
import test from 'node:test';
import { refresh } from './update-release.mjs';
import { packagesFor } from '../src/lib/release.ts';

const previous = {
  managers: { aur: '1.0.0', homebrew: null, scoop: null, winget: null },
  history: [{ version: '1.0.0', date: '2026-01-01' }],
};

function mockDistribution(t, filenames) {
  const { Response } = globalThis;
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/releases/latest')) {
      return Response.json({
        tag_name: 'v1.1.0',
        published_at: '2026-01-02T12:00:00Z',
        assets: filenames.map((name) => ({ name })),
      });
    }
    if (url.includes('aur.archlinux.org'))
      return new Response(null, { status: 503 });
    if (url.endsWith('.rb')) return new Response('  version "1.1.0"');
    if (url.endsWith('.json')) return new Response(null, { status: 404 });
    if (url.includes('winget-pkgs'))
      return Response.json([{ name: '1.0.9' }, { name: '1.0.11' }]);
    throw new Error(`Unexpected URL: ${url}`);
  });
}

test('preserves the last verified channel through an outage while others publish independently', async (t) => {
  const files = [
    'Toa-1.1.0-windows-x64-setup.exe',
    'Toa-1.1.0-arm64.dmg',
    'toa_1.1.0_arm64.deb',
  ];
  mockDistribution(t, files);
  const next = await refresh(previous);
  assert.deepEqual(next.managers, {
    aur: '1.0.0',
    homebrew: '1.1.0',
    scoop: null,
    winget: '1.0.11',
  });
  assert.deepEqual(
    packagesFor(next.version)
      .filter((pkg) => next.files.includes(pkg.file))
      .map((pkg) => pkg.os)
      .sort(),
    ['linux', 'macos', 'windows'],
  );
  assert.deepEqual((await refresh(next)).history, [
    { version: '1.1.0', date: '2026-01-02' },
    ...previous.history,
  ]);
});

test('a release without any matching binary cannot replace the download list', async (t) => {
  mockDistribution(t, ['docs.zip', 'SHA256SUMS', 'Toa-1.0.0-arm64.dmg']);
  await assert.rejects(
    refresh(previous),
    /No recognizable Toa release packages/,
  );
});
