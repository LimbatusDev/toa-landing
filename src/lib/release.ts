import saved from './release.json' with { type: 'json' };
import { architectures, platforms } from './platforms.ts';
export { architectures, platforms, systems, type System } from './platforms.ts';

export const repo = 'https://github.com/LimbatusDev/toa-player';
export const aurUrl = 'https://aur.archlinux.org/packages/toa-player-bin';

// Both the updater and the UI must recognize exactly the same filenames.
export function packagesFor(version: string) {
  return architectures.flatMap(({ arch, deb, windows }) => [
    {
      os: 'linux',
      arch,
      name: 'Ubuntu',
      format: '.deb',
      file: `toa_${version}_${deb}.deb`,
    },
    {
      os: 'linux',
      arch,
      name: 'Fedora',
      format: '.rpm',
      file: `toa-${version}-1.${arch}.rpm`,
    },
    {
      os: 'linux',
      arch,
      name: 'AppImage',
      format: '.AppImage',
      file: `Toa-${version}-${arch}.AppImage`,
    },
    {
      os: 'windows',
      arch,
      name: 'Installer',
      format: '.exe',
      file: `Toa-${version}-windows-${windows}-setup.exe`,
    },
    {
      os: 'windows',
      arch,
      name: 'ZIP',
      format: '.zip',
      file: `Toa-${version}-windows-${windows}.zip`,
    },
    ...(arch === 'aarch64'
      ? [
          {
            os: 'macos',
            arch,
            name: 'Apple silicon',
            format: '.dmg',
            file: `Toa-${version}-arm64.dmg`,
          },
        ]
      : []),
  ]);
}

export const { managers } = saved;
export const history: { version: string; date: string; notes: string }[] =
  saved.history;
export const recommended = history.find(
  (entry) => entry.version === saved.version,
);
export const version = recommended?.version;
export const releaseUrl = `${repo}/releases/download/v${saved.version}`;
const files = new Set<string>(saved.files);
export const downloads = packagesFor(saved.version).filter(({ file }) =>
  files.has(file),
);
export const checksums = files.has('SHA256SUMS') && `${releaseUrl}/SHA256SUMS`;
export const managerSystems = {
  aur: 'linux',
  homebrew: 'macos',
  scoop: 'windows',
  winget: 'windows',
} as const;
export const availableSystems = new Set(
  platforms.filter(
    (os) =>
      downloads.some((pkg) => pkg.os === os) ||
      Object.entries(managers).some(
        ([key, value]) =>
          managerSystems[key as keyof typeof managers] === os &&
          value === version,
      ),
  ),
);
