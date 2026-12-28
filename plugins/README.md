# Quantum Telemetry Profile Plugins

Self-contained, zero-dependency SVG generator for `@dieguezz`'s GitHub profile (`Light` + `Dark` modes), eliminating third-party Vercel services and runtime GitHub API rate limits.

## Architecture (Domain-First)

- `quantum-theme/`: Dark and Light design tokens, coordinate grid frames, and tonal elevation helpers.
- `github-telemetry/`: Single-request GitHub GraphQL fetcher, profile copy configuration (`config.mjs`), and data normalizer (90-day velocity curve, language byte shares, 10-month sparklines, `Europe/Madrid` circadian distribution).
- `profile-cards/`: Modular SVG card renderers (`hero`, `impact`, `waveform`, `dna-verticals`, `chronotype`, `lets-talk`).
- `generate.mjs`: CLI entry point writing 12 SVGs (`6 cards × {dark, light}`) to `assets/generated/`.

## Local Usage

```bash
GH_STATS_TOKEN="$(gh auth token)" node plugins/generate.mjs
```

## Enabling Private Repository Telemetry in GitHub Actions

The workflow `.github/workflows/update-readme-plugins.yml` works out of the box using `GITHUB_TOKEN` (public stats). To include **private commits and private repository language percentages** (without exposing repo names or code):

1. Create a GitHub Personal Access Token (Classic with `read:user` and `repo` scopes, or Fine-grained with metadata/contents read access).
2. Add it in this repository under **Settings → Secrets and variables → Actions** as **`GH_STATS_TOKEN`**.
