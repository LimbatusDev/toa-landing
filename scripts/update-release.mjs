import { writeFile } from 'node:fs/promises';
import { URL } from 'node:url';
import { installation } from '../src/lib/release.ts';
import saved from '../src/lib/release.json' with { type: 'json' };

const { version, files, ...packages } = await installation;
// A registry timeout should never trigger a deployment.
for (const name of Object.keys(packages)) {
  if (packages[name] === 'unknown') packages[name] = saved[name];
}

const snapshot = { version, files: [...files].sort(), ...packages };
await writeFile(
  new URL('../src/lib/release.json', import.meta.url),
  JSON.stringify(snapshot, null, 2) + '\n',
);
