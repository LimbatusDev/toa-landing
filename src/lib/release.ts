import saved from './release.json' with { type: 'json' };

export const repo = 'https://github.com/LimbatusDev/toa-player';
export const aurUrl = 'https://aur.archlinux.org/packages/toa-player-bin';

async function latestRelease() {
  try {
    const response = await fetch(
      'https://api.github.com/repos/LimbatusDev/toa-player/releases/latest',
      { signal: AbortSignal.timeout(4000) },
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const release: { tag_name: string; assets: { name: string }[] } =
      await response.json();
    if (
      !/^v\d+\.\d+\.\d+$/.test(release.tag_name) ||
      !release.assets.some(({ name }) =>
        /\.(deb|rpm|AppImage|dmg|exe|zip)$/.test(name),
      )
    ) {
      throw new Error('Unexpected release metadata');
    }
    return {
      version: release.tag_name.slice(1),
      files: new Set(release.assets.map((asset) => asset.name)),
    };
  } catch (error) {
    console.warn(`Using Toa v${saved.version} downloads:`, error);
    return { version: saved.version, files: new Set(saved.files) };
  }
}

// Package managers publish independently, sometimes after the GitHub release.
async function publication(url: string) {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) return 'available';
    if (response.status === 404) return 'pending';
    throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    console.warn(`Could not verify ${url}:`, error);
    return 'unknown';
  }
}

// Resolve once in Astro, without contacting package registries from the browser.
export const installation = Promise.all([
  latestRelease(),
  publication(aurUrl),
  publication(
    'https://raw.githubusercontent.com/ragnarok22/homebrew-tap/main/Casks/toa.rb',
  ),
  publication(
    'https://raw.githubusercontent.com/LimbatusDev/scoop-bucket/main/bucket/toa.json',
  ),
  publication(
    'https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/l/Limbatus/Toa',
  ),
]).then(([release, aur, homebrew, scoop, winget]) => ({
  ...release,
  aur,
  homebrew,
  scoop,
  winget,
}));
