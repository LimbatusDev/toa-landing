# Toa website

This repository contains [toa.limbatus.com](https://toa.limbatus.com), the website for [Toa](https://github.com/LimbatusDev/toa-player), an open-source desktop music and podcast player. Visitors can try the interactive player and find downloads for Linux, macOS, and Windows.

## Local development

Use Node.js 22.23.4 or later and pnpm 12.31.0, as specified in [package.json](package.json). From the repository root, run:

```sh
pnpm install
pnpm dev --background
```

Open [localhost:4321](http://localhost:4321). Use `pnpm dev status` to check the server, `pnpm dev logs` to view its output, and `pnpm dev stop` to shut it down.

## Editing the site

- **Page and metadata:** [src/pages/index.astro](src/pages/index.astro) sets the page title, social previews, and order of the sections in [src/components/](src/components/).
- **Player demo:** [demo-player.tsx](src/components/demo-player.tsx) contains the React player, track list, and lyrics. Each track’s zero-based index determines its audio and cover filenames. For example, the first track uses `public/audio/0.mp3` and `public/covers/0.webp`.
- **Explore Toa:** [screenshots.ts](src/lib/screenshots.ts) supplies the tabs, image descriptions and structured data. Library reuses the hero’s `public/player*.webp` files. Astro generates responsive WebP images for the other four views from `src/assets/screenshots/`.
- **Styles:** [global.css](src/styles/global.css) loads Tailwind CSS and defines shared styles. [player.css](src/styles/player.css) styles the demo. Individual Astro components also contain scoped styles.

### Refreshing the gallery

With [uv](https://docs.astral.sh/uv/) and the [player’s build dependencies](https://github.com/LimbatusDev/toa-player/blob/main/docs/development.md) installed, run:

```sh
pnpm screenshots /path/to/toa-player
```

This builds [screenshots.rs](scripts/screenshots.rs) in a temporary copy of the player’s local `HEAD`. Slint renders Now Playing, Equalizer, Podcasts and Mini Player with sample data and the demo artwork. Review the four PNGs before committing. Normal site builds use the checked-in images and need no Rust tooling.

## Updating downloads

At build time, [release.ts](src/lib/release.ts) fetches the latest [Toa release](https://github.com/LimbatusDev/toa-player/releases/latest) from GitHub and checks AUR, Homebrew, WinGet, and Scoop independently. [downloads.astro](src/components/downloads.astro) matches release filenames to each platform and shows installation commands only for confirmed packages.

[Update Toa downloads](.github/workflows/update-downloads.yml) checks every six hours and can also run manually from GitHub Actions. When a release, asset list or package availability changes, the workflow commits only [release.json](src/lib/release.json) to the branch so Vercel’s Git integration can rebuild the site. It needs permission to push to that branch. To refresh the snapshot locally, run `node scripts/update-release.mjs`.

If GitHub is unavailable, builds use the last saved version and filenames. A failed package check leaves its saved status unchanged and hides the unverified command in that build.

## Checks and production build

| Command          | Purpose                                      |
| ---------------- | -------------------------------------------- |
| `pnpm lint`      | Check the code with ESLint.                  |
| `pnpm typecheck` | Check Astro and TypeScript types.            |
| `pnpm format`    | Format project files in place with Prettier. |
| `pnpm build`     | Generate the static site in `dist/`.         |
| `pnpm preview`   | Serve the latest build locally for review.   |
