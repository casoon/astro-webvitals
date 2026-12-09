# Contributing to @casoon/astro-webvitals

Usage, options and guides are in the [documentation](https://casoon.github.io/astro-webvitals/docs/). This file covers working on the repository.

## Setup

Node 22 (see `.nvmrc`) and pnpm 9.

```bash
git clone https://github.com/casoon/astro-webvitals.git
cd astro-webvitals
pnpm install
```

## Checks

Run these before opening a pull request; CI runs the same on every pull request.

```bash
pnpm check        # Biome lint and format
pnpm type-check   # TypeScript
pnpm test         # Vitest
```

## Project site

The site in `site/` builds the documentation from `docs/` and runs the live demo with the package from this repository.

```bash
cd site
pnpm install --ignore-workspace
pnpm build
```

## Pull requests

- One change per pull request, on a branch off `main`.
- User-facing changes get an entry under `## [Unreleased]` in `CHANGELOG.md` ([Keep a Changelog](https://keepachangelog.com/)).
- Update the matching page in `docs/` when behaviour or options change.

## Release

1. A release pull request sets the version in `package.json` and turns `[Unreleased]` into the new version section.
2. After it is merged, tag the merge commit `vX.Y.Z` and push the tag.
3. `.github/workflows/release.yml` checks the package. After a maintainer approves the `npm` environment it publishes with Trusted Publishing (provenance, no token) and creates the GitHub release from the changelog.

Questions and bugs: [issues](https://github.com/casoon/astro-webvitals/issues).
