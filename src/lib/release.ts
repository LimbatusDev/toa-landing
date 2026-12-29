import saved from './release.json' with { type: 'json' };

export const repo = 'https://github.com/LimbatusDev/toa-player';
export const aurUrl = 'https://aur.archlinux.org/packages/toa-player-bin';
export const systems = { linux: 'Linux', windows: 'Windows', macos: 'macOS' };
export type System = keyof typeof systems;
export const platforms = Object.keys(systems) as System[];
export const architectures = [
  { label: 'Intel / AMD 64-bit', arch: 'x86_64', deb: 'amd64', windows: 'x64' },
  { label: 'ARM64', arch: 'aarch64', deb: 'arm64', windows: 'arm64' },
] as const;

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

export const { version, history, managers } = saved;
export const releaseUrl = `${repo}/releases/download/v${version}`;
const files = new Set(saved.files);
export const downloads = packagesFor(version).filter(({ file }) =>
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
