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
- **Styles:** [global.css](src/styles/global.css) loads Tailwind CSS and defines shared styles. [player.css](src/styles/player.css) styles the demo. Individual Astro components also contain scoped styles.

## Updating downloads

At build time, [release.ts](src/lib/release.ts) fetches the latest [Toa release](https://github.com/LimbatusDev/toa-player/releases/latest) from GitHub and checks AUR, Homebrew, WinGet, and Scoop independently. [downloads.astro](src/components/downloads.astro) matches release filenames to each platform and shows installation commands only for confirmed packages.

If the GitHub release lookup fails, the build logs a warning and uses the fallback version and files in `release.ts`. **Rebuild and redeploy the site** to pick up a new release or a package published later.

## Checks and production build

| Command          | Purpose                                      |
| ---------------- | -------------------------------------------- |
| `pnpm lint`      | Check the code with ESLint.                  |
| `pnpm typecheck` | Check Astro and TypeScript types.            |
| `pnpm format`    | Format project files in place with Prettier. |
| `pnpm build`     | Generate the static site in `dist/`.         |
| `pnpm preview`   | Serve the latest build locally for review.   |
