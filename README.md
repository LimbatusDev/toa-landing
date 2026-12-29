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

- **Routes and languages:** [pages.ts](src/lib/pages.ts) defines the English and Spanish pages, metadata and guide content. [The route template](src/pages/%5B...path%5D.astro) renders both sets of URLs, with `/es/` for Spanish. [The shared layout](src/layouts/site.astro) handles canonical URLs, language alternatives, social metadata and JSON-LD.
- **Social cards:** run `pnpm social` with Google Chrome installed after changing titles, screenshots or routes. Review and commit the generated 1200 × 630 JPEGs under `public/social/`.
- **Player demo:** [demo-player.tsx](src/components/demo-player.tsx) contains the React player, track list, and lyrics. Each track’s zero-based index determines its audio and cover filenames. For example, the first track uses `public/audio/0.mp3`, `public/covers/0.webp` and `public/covers/0-thumb.webp` (144 × 144).
- **Explore Toa:** [screenshots.ts](src/lib/screenshots.ts) supplies the tabs, image descriptions and structured data. Library reuses the hero’s `public/player*.webp` files. Astro generates responsive WebP images for the other four views from `src/assets/screenshots/`.
- **Styles:** [global.css](src/styles/global.css) loads Tailwind CSS and defines shared styles. [player.css](src/styles/player.css) styles the demo. Individual Astro components also contain scoped styles.

### Refreshing the gallery

With [uv](https://docs.astral.sh/uv/) and the [player’s build dependencies](https://github.com/LimbatusDev/toa-player/blob/main/docs/development.md) installed, run:

```sh
pnpm screenshots /path/to/toa-player
```

This builds [screenshots.rs](scripts/screenshots.rs) in a temporary copy of the player’s local `HEAD`. Slint renders Now Playing, Equalizer, Podcasts and Mini Player with sample data and the demo artwork. Review the four PNGs before committing. Normal site builds use the checked-in images and need no Rust tooling.

## Updating downloads

The site builds from [release.json](src/lib/release.json) without making network requests to package registries. [release.ts](src/lib/release.ts) matches release files to systems and processors. The same data drives downloads, JSON-LD and the changelog. Download choices are shareable, for example `/?os=linux&arch=aarch64#downloads`. On a platform page, the path determines the system.

[Update Toa downloads](.github/workflows/update-downloads.yml) checks hourly and can also run manually from GitHub Actions. When the GitHub release, assets or a package version changes, it commits the updated snapshot for Vercel’s Git integration to rebuild. It needs permission to push to that branch. Run `pnpm update-downloads` to refresh locally.

Before replacing the snapshot, the updater requires every file listed by `packagesFor(version)` and `SHA256SUMS` to be uploaded and nonempty. If the player changes its package lineup, update `packagesFor` to match. Registry outages keep the last confirmed version; a missing registry package is marked pending.

The updater syncs the latest release’s Markdown notes and fetches missing notes for older entries by tag. The changelog renders them at build time in their original English, with a link to GitHub even when the release has no notes. Run `node --test scripts/update-release.test.mjs` to check the updater.

## Checks and production build

| Command          | Purpose                                      |
| ---------------- | -------------------------------------------- |
| `pnpm lint`      | Check the code with ESLint.                  |
| `pnpm typecheck` | Check Astro and TypeScript types.            |
| `pnpm format`    | Format project files in place with Prettier. |
| `pnpm build`     | Generate the static site in `dist/`.         |
| `pnpm preview`   | Serve the latest build locally for review.   |
