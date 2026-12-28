// Engineering DNA & Architecture Verticals Card (Vertical Quantum Spectrum Columns + 10m Sparklines + 4 Verticals)

import {
  SANS_STACK,
  MONO_STACK,
  escapeXml,
  renderQuantumFrame,
  renderQuantumPanel,
} from '../quantum-theme/index.mjs';
import { PROFILE_CONFIG } from '../github-telemetry/config.mjs';

const VERTICAL_ICONS = {
  mobile: `<rect x="1" y="0" width="12" height="17" rx="2.5" stroke="CURRENT" stroke-width="1.5"/><line x1="5" y1="13.8" x2="9" y2="13.8" stroke="CURRENT" stroke-width="1.5" stroke-linecap="round"/>`,
  database: `<ellipse cx="8" cy="3.5" rx="6.5" ry="2.8" stroke="CURRENT" stroke-width="1.5"/><path d="M 1.5,3.5 V 13.5 C 1.5,15 4.4,16.3 8,16.3 C 11.6,16.3 14.5,15 14.5,13.5 V 3.5" stroke="CURRENT" stroke-width="1.5"/><path d="M 1.5,8.5 C 1.5,10 4.4,11.3 8,11.3 C 11.6,11.3 14.5,10 14.5,8.5" stroke="CURRENT" stroke-width="1.5"/>`,
  cluster: `<polygon points="8,1 14.5,4.8 14.5,12.2 8,16 1.5,12.2 1.5,4.8" stroke="CURRENT" stroke-width="1.5" fill="none"/><circle cx="8" cy="8.5" r="2" fill="CURRENT"/>`,
  shield: `<path d="M 8,1 L 14.5,3.8 V 9 C 14.5,12.8 11.8,15.5 8,16.6 C 4.2,15.5 1.5,12.8 1.5,9 V 3.8 Z" stroke="CURRENT" stroke-width="1.5" fill="none"/>`,
};

const buildSparkPath = (trend, x0, width, yBottom, height) => {
  const minT = Math.min(...trend);
  const maxT = Math.max(...trend);
  const range = Math.max(0.01, maxT - minT);
  const d = trend
    .map((val, i) => {
      const sx = x0 + (i / Math.max(1, trend.length - 1)) * width;
      const sy = yBottom - ((val - minT) / range) * height;
      return `${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(' ');
  const lastVal = trend[trend.length - 1];
  const lastY = +(yBottom - ((lastVal - minT) / range) * height).toFixed(1);
  return { d, lastX: x0 + width, lastY };
};

const renderSegmentedBar = ({ langs, p, uid, height = 6.5 }) => {
  const barW = 292;
  let cursor = 0;
  const segs = langs.map((lang) => {
    const segW = Math.max(6, (lang.pct / 100) * barW - 2.2);
    const color = p.mode === 'dark' ? lang.colorDark : lang.colorLight;
    const el = `<rect x="${cursor.toFixed(1)}" y="0" width="${segW.toFixed(1)}" height="${height}" rx="3" fill="${color}"/>`;
    cursor += segW + 2.5;
    return el;
  });

  return `
    <g clip-path="url(#${uid}-ribbon-clip)">
      ${segs.join('')}
      <rect x="-90" y="-2" width="80" height="${height + 4}" fill="url(#${uid}-sheen)">
        <animate attributeName="x" from="-90" to="315" dur="3.6s" repeatCount="indefinite"/>
      </rect>
    </g>
  `;
};

const renderVerticalsColumn = ({ p, config }) =>
  config.verticals
    .map((v, idx) => {
      const y = 78 + idx * 104;
      const accent = p[v.accentKey] ?? p.accent;
      const iconSvg = (VERTICAL_ICONS[v.iconType] ?? VERTICAL_ICONS.mobile).replaceAll('CURRENT', accent);

      let cx = 0;
      let row = 0;
      const maxRowW = 438;

      const pills = v.items
        .map((item) => {
          const extra = item.exploring ? 11 : 0;
          const w = +(item.name.length * 6.15 + 13.5 + extra).toFixed(1);
          if (cx + w > maxRowW) {
            row += 1;
            cx = 0;
          }
          if (row > 1) return '';
          const py = row * 25;
          const borderCol = item.exploring ? p.accent4 : p.border;
          const pill = `
            <g transform="translate(${cx.toFixed(1)}, ${py})">
              <rect x="0" y="0" width="${w}" height="20.5" rx="5" fill="${p.bgSubtle}" stroke="${borderCol}" stroke-opacity="${item.exploring ? '0.72' : '1'}" stroke-width="0.95"/>
              ${
                item.exploring
                  ? `<circle cx="9" cy="10.2" r="2.5" fill="${p.accent4}">
                       <animate attributeName="opacity" values="1;0.28;1" dur="2.4s" repeatCount="indefinite"/>
                     </circle>`
                  : ''
              }
              <text x="${((w + (item.exploring ? 6.5 : 0)) / 2).toFixed(1)}" y="13.8" text-anchor="middle" font-family="${MONO_STACK}" font-size="10" font-weight="550" fill="${p.ink}">${escapeXml(item.name)}</text>
            </g>
          `;
          cx += w + 5;
          return pill;
        })
        .join('');

      return `
        <g transform="translate(364, ${y})">
          ${renderQuantumPanel({ p, x: 0, y: 0, w: 468, h: 94 })}
          <g transform="translate(15, 11)">
            ${iconSvg}
            <text x="23" y="13" font-family="${SANS_STACK}" font-size="13" font-weight="650" fill="${p.ink}">${escapeXml(v.title)}</text>
            <text x="438" y="12.5" text-anchor="end" font-family="${MONO_STACK}" font-size="10" fill="${p.inkMuted}">${escapeXml(v.meta)}</text>
          </g>
          <g transform="translate(15, 36)">
            ${pills}
          </g>
        </g>
      `;
    })
    .join('');

export const renderDnaVerticalsCard = ({ p, data, config = PROFILE_CONFIG }) => {
  const width = 860;
  const height = 508;
  const uid = `qdna-${p.mode}`;
  const frame = renderQuantumFrame({
    p,
    width,
    height,
    uid,
    title: 'Engineering DNA & Architecture Verticals',
    subtitle: 'Real GitHub language distribution, 10-month momentum & full-stack domain verticals',
    badgeText: 'Core + Exploring ●',
  });

  const langs = data.languages.slice(0, 6);
  const maxLangPct = Math.max(...langs.map((l) => l.pct), 1);
  const totalLevels = 12;

  const columns = langs.map((lang, idx) => {
    const color = p.mode === 'dark' ? lang.colorDark : lang.colorLight;
    const colX = 46 + idx * 49;
    const ratio = Math.pow(lang.pct / maxLangPct, 0.44);
    const litCount = Math.max(3, Math.round(ratio * totalLevels));
    const shortName =
      lang.name === 'TypeScript'
        ? 'TS'
        : lang.name === 'JavaScript'
          ? 'JS'
          : lang.name === 'Python'
            ? 'Py'
            : lang.name.slice(0, 5);

    const cells = Array.from({ length: totalLevels }, (_, level) => {
      const cy = 244 - level * 10.5;
      const isLit = level < litCount;
      const isTopPeak = level === litCount - 1 || level === litCount;
      if (!isLit && !isTopPeak) {
        return `<rect x="${colX}" y="${cy.toFixed(1)}" width="36" height="7" rx="2.2" fill="${p.emptyCell}" fill-opacity="0.7"/>`;
      }
      if (level === litCount) {
        return `
          <rect x="${colX}" y="${cy.toFixed(1)}" width="36" height="7" rx="2.2" fill="${color}" fill-opacity="0.15">
            <animate attributeName="fill-opacity" values="0.1;0.82;0.1" dur="${(1.8 + idx * 0.31).toFixed(2)}s" repeatCount="indefinite"/>
          </rect>
        `;
      }
      return `
        <rect x="${colX}" y="${cy.toFixed(1)}" width="36" height="7" rx="2.2" fill="${color}" fill-opacity="${(0.55 + (level / totalLevels) * 0.45).toFixed(2)}">
          ${
            level === litCount - 1
              ? `<animate attributeName="fill-opacity" values="0.95;0.45;0.95" dur="${(1.8 + idx * 0.31).toFixed(2)}s" repeatCount="indefinite"/>`
              : ''
          }
        </rect>
      `;
    }).join('');

    return `
      <g>
        <text x="${colX + 18}" y="114" text-anchor="middle" font-family="${MONO_STACK}" font-size="9.5" font-weight="700" fill="${color}">${Math.round(lang.pct)}%</text>
        ${cells}
        <text x="${colX + 18}" y="268" text-anchor="middle" font-family="${MONO_STACK}" font-size="10" font-weight="600" fill="${p.inkSecondary}">${escapeXml(shortName)}</text>
      </g>
    `;
  });

  const rows = langs
    .map((lang, idx) => {
      const color = p.mode === 'dark' ? lang.colorDark : lang.colorLight;
      const spark = buildSparkPath(lang.trend, 166, 66, 13, 10);
      return `
        <g transform="translate(44, ${312 + idx * 27})">
          <circle cx="4.5" cy="8" r="3.8" fill="${color}"/>
          <text x="14" y="11.8" font-family="${SANS_STACK}" font-size="11.8" font-weight="600" fill="${p.ink}">${escapeXml(lang.name)}</text>
          <path d="${spark.d}" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="${spark.lastX}" cy="${spark.lastY}" r="2.1" fill="${color}"/>
          <text x="292" y="11.8" text-anchor="end" font-family="${MONO_STACK}" font-size="11.5" font-weight="700" fill="${p.ink}">${lang.pct.toFixed(1)}%</text>
        </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>
    ${frame.defs}
    <clipPath id="${uid}-ribbon-clip">
      <rect x="0" y="0" width="292" height="6.5" rx="3"/>
    </clipPath>
    <linearGradient id="${uid}-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="${p.mode === 'dark' ? '0.45' : '0.65'}"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>

  ${frame.surface}
  ${frame.chrome}

  <!-- Left Language Spectrum Columns & 10m Sparklines -->
  ${renderQuantumPanel({ p, x: 28, y: 78, w: 324, h: 406 })}
  ${columns.join('')}
  <g transform="translate(44, 290)">
    ${renderSegmentedBar({ langs, p, uid, height: 6.5 })}
  </g>
  ${rows}

  <!-- Right 4 Architecture Verticals -->
  ${renderVerticalsColumn({ p, config })}
</svg>`;
};
