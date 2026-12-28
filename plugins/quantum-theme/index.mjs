// Quantum Telemetry Design Tokens & Card Frame Primitives (Dark & Light)

export const SANS_STACK =
  "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const MONO_STACK =
  "ui-monospace, 'SFMono-Regular', 'SF Mono', Menlo, Consolas, monospace";

export const QUANTUM_PALETTES = {
  dark: {
    mode: 'dark',
    bg: '#090B13',
    bgAlt: '#101423',
    bgSubtle: '#151A2E',
    border: '#232A45',
    borderStrong: '#353F66',
    grid: '#7C89B8',
    gridOpacity: 0.08,
    ink: '#F3F5FC',
    inkSecondary: '#9AA5CE',
    inkMuted: '#636E99',
    accent: '#B57BFF',
    accent2: '#38BDF8',
    accent3: '#F472B6',
    accent4: '#34D399',
    glowOpacity: 0.18,
    emptyCell: '#14192B',
  },
  light: {
    mode: 'light',
    bg: '#FAFBFD',
    bgAlt: '#FFFFFF',
    bgSubtle: '#F0F3FA',
    border: '#D8DFEE',
    borderStrong: '#B7C3DF',
    grid: '#3B4A75',
    gridOpacity: 0.07,
    ink: '#0E1528',
    inkSecondary: '#48557A',
    inkMuted: '#7885AA',
    accent: '#7C3AED',
    accent2: '#0284C7',
    accent3: '#DB2777',
    accent4: '#059669',
    glowOpacity: 0.09,
    emptyCell: '#EAEEF8',
  },
};

export const LANGUAGE_COLORS = {
  TypeScript: { dark: '#38BDF8', light: '#0284C7' },
  JavaScript: { dark: '#C084FC', light: '#7C3AED' },
  Go: { dark: '#34D399', light: '#059669' },
  Python: { dark: '#FBBF24', light: '#D97706' },
  Rust: { dark: '#F472B6', light: '#DB2777' },
  Kotlin: { dark: '#A78BFA', light: '#6D28D9' },
  Swift: { dark: '#FB923C', light: '#EA580C' },
  PHP: { dark: '#818CF8', light: '#4F46E5' },
  Java: { dark: '#F87171', light: '#DC2626' },
  Shell: { dark: '#2DD4BF', light: '#0D9488' },
  Ruby: { dark: '#FB7185', light: '#E11D48' },
  C: { dark: '#94A3B8', light: '#475569' },
  'C++': { dark: '#60A5FA', light: '#2563EB' },
};

const FALLBACK_LANG_COLORS = [
  { dark: '#38BDF8', light: '#0284C7' },
  { dark: '#C084FC', light: '#7C3AED' },
  { dark: '#34D399', light: '#059669' },
  { dark: '#FBBF24', light: '#D97706' },
  { dark: '#F472B6', light: '#DB2777' },
  { dark: '#818CF8', light: '#4F46E5' },
];

export const resolveLanguageColor = (name, idx = 0) =>
  LANGUAGE_COLORS[name] ?? FALLBACK_LANG_COLORS[idx % FALLBACK_LANG_COLORS.length];

export const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const renderQuantumFrame = ({ p, width, height, uid, title, subtitle, badgeText }) => {
  const crosshairs = [];
  for (let gx = 60; gx < width - 30; gx += 80) {
    for (let gy = 56; gy < height - 24; gy += 64) {
      crosshairs.push(
        `<path d="M ${gx - 3},${gy} H ${gx + 3} M ${gx},${gy - 3} V ${gy + 3}" stroke="${p.grid}" stroke-opacity="${(p.gridOpacity * 2.2).toFixed(2)}" stroke-width="1"/>`
      );
    }
  }

  const ticks = Array.from({ length: 18 }, (_, i) => {
    const tx = width - 170 + i * 8;
    const th = i % 4 === 0 ? 7 : 4;
    return `<line x1="${tx}" y1="1" x2="${tx}" y2="${1 + th}" stroke="${p.borderStrong}" stroke-width="1" stroke-opacity="0.65"/>`;
  }).join('');

  const defs = `
    <clipPath id="${uid}-clip"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="12"/></clipPath>
    <pattern id="${uid}-grid" width="40" height="32" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 32" fill="none" stroke="${p.grid}" stroke-opacity="${p.gridOpacity}" stroke-width="0.75"/>
    </pattern>
    <radialGradient id="${uid}-glow" cx="85%" cy="12%" r="55%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.glowOpacity}"/>
      <stop offset="55%" stop-color="${p.accent2}" stop-opacity="${(p.glowOpacity * 0.35).toFixed(3)}"/>
      <stop offset="100%" stop-color="${p.bg}" stop-opacity="0"/>
    </radialGradient>
  `;

  const surface = `
    <g clip-path="url(#${uid}-clip)">
      <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="${p.bg}"/>
      <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="url(#${uid}-grid)"/>
      <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="url(#${uid}-glow)"/>
      ${crosshairs.join('')}
      ${ticks}
    </g>
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="12" fill="none" stroke="${p.border}" stroke-width="1.2"/>
  `;

  const badgeWidth = badgeText ? badgeText.length * 7.1 + 28 : 0;
  const badgeX = width - 28 - badgeWidth;

  const chrome = title
    ? `
      <g transform="translate(28, 34)">
        <text x="0" y="0" font-family="${SANS_STACK}" font-size="17" font-weight="650" letter-spacing="-0.02em" fill="${p.ink}">${escapeXml(title)}</text>
        ${
          subtitle
            ? `<text x="0" y="19" font-family="${SANS_STACK}" font-size="12" fill="${p.inkSecondary}">${escapeXml(subtitle)}</text>`
            : ''
        }
      </g>
      ${
        badgeText
          ? `<g transform="translate(${badgeX.toFixed(1)}, 20)">
              <rect x="0" y="0" width="${badgeWidth.toFixed(1)}" height="24" rx="12" fill="${p.bgSubtle}" stroke="${p.border}" stroke-width="1"/>
              <circle cx="13" cy="12" r="3.2" fill="${p.accent4}">
                <animate attributeName="opacity" values="1;0.35;1" dur="2.6s" repeatCount="indefinite"/>
              </circle>
              <text x="22" y="15.5" font-family="${MONO_STACK}" font-size="11" font-weight="500" fill="${p.inkSecondary}">${escapeXml(badgeText)}</text>
            </g>`
          : ''
      }
    `
    : '';

  return { defs, surface, chrome };
};

export const renderQuantumPanel = ({ p, x, y, w, h, rx = 9 }) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${p.bgAlt}" stroke="${p.border}" stroke-width="1"/>`;
