export const systems = { linux: 'Linux', windows: 'Windows', macos: 'macOS' };
export type System = keyof typeof systems;
export const platforms = Object.keys(systems) as System[];
export const architectures = [
  { label: 'Intel / AMD 64-bit', arch: 'x86_64', deb: 'amd64', windows: 'x64' },
  { label: 'ARM64', arch: 'aarch64', deb: 'arm64', windows: 'arm64' },
] as const;
