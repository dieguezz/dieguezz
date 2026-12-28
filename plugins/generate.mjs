#!/usr/bin/env node
// Zero-dependency SVG generator for dieguezz's GitHub Profile README.
// Usage:
//   GH_STATS_TOKEN=... node plugins/generate.mjs
//   node plugins/generate.mjs --input /path/to/graphql-payload.json

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { QUANTUM_PALETTES } from './quantum-theme/index.mjs';
import { PROFILE_CONFIG } from './github-telemetry/config.mjs';
import { fetchGitHubGraphQL, normalizeGitHubTelemetry } from './github-telemetry/index.mjs';
import {
  renderHeroCard,
  renderImpactCard,
  renderWaveformCard,
  renderDnaVerticalsCard,
  renderChronotypeCard,
  renderLetsTalkCard,
} from './profile-cards/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, '..');
const OUT_DIR = join(ROOT_DIR, 'assets', 'generated');

const parseInputFlag = (argv) => {
  const idx = argv.indexOf('--input');
  return idx !== -1 && argv[idx + 1] ? argv[idx + 1] : null;
};

const loadRawGraphQLData = async () => {
  const inputPath = parseInputFlag(process.argv);
  if (inputPath) {
    const parsed = JSON.parse(readFileSync(inputPath, 'utf8'));
    return parsed.data ?? parsed;
  }

  const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error(
      'Missing GH_STATS_TOKEN or GITHUB_TOKEN environment variable (or pass --input <graphql.json>).'
    );
  }

  return fetchGitHubGraphQL({
    login: PROFILE_CONFIG.username,
    token,
    publicToken: process.env.GITHUB_TOKEN,
  });
};

const main = async () => {
  const rawData = await loadRawGraphQLData();
  const telemetry = normalizeGitHubTelemetry(rawData, PROFILE_CONFIG);

  mkdirSync(OUT_DIR, { recursive: true });

  const cards = [
    { name: 'hero', render: ({ p }) => renderHeroCard({ p, config: PROFILE_CONFIG }) },
    { name: 'impact', render: ({ p }) => renderImpactCard({ p, config: PROFILE_CONFIG }) },
    { name: 'waveform', render: ({ p }) => renderWaveformCard({ p, data: telemetry }) },
    {
      name: 'dna-verticals',
      render: ({ p }) => renderDnaVerticalsCard({ p, data: telemetry, config: PROFILE_CONFIG }),
    },
    { name: 'chronotype', render: ({ p }) => renderChronotypeCard({ p, data: telemetry }) },
    { name: 'lets-talk', render: ({ p }) => renderLetsTalkCard({ p }) },
  ];

  for (const mode of ['dark', 'light']) {
    const palette = QUANTUM_PALETTES[mode];
    for (const card of cards) {
      const svg = card.render({ p: palette });
      const filePath = join(OUT_DIR, `${card.name}-${mode}.svg`);
      writeFileSync(filePath, svg, 'utf8');
    }
  }

  console.log(
    `Generated 12 Quantum SVGs in assets/generated/ for @${PROFILE_CONFIG.username} ` +
      `(${telemetry.totalContributions} contributions, ${telemetry.languages.length} languages, peak ${telemetry.peakWindow}).`
  );
};

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
