// Production Quantum Telemetry SVG Card Plugins (Dark & Light)

import {
  SANS_STACK,
  MONO_STACK,
  escapeXml,
  renderQuantumFrame,
  renderQuantumPanel,
} from '../quantum-theme/index.mjs';
import { PROFILE_CONFIG } from '../github-telemetry/config.mjs';
import { renderDnaVerticalsCard } from './dna-verticals.mjs';

export { renderDnaVerticalsCard };

// 1. HERO + HARMONIC WAVES & KEPLER ORBITS + CSS ROLE CAROUSEL
export const renderHeroCard = ({ p, config = PROFILE_CONFIG }) => {
  const width = 860;
  const height = 224;
  const uid = `qhero-${p.mode}`;
  const frame = renderQuantumFrame({ p, width, height, uid });
  const { displayName, statusLabel, roles } = config.hero;

  const buildWave = (amp, freq, phase, yCenter) => {
    const pts = [];
    for (let x = 510; x <= 832; x += 6) {
      const t = (x - 510) / 322;
      const envelope = Math.sin(t * Math.PI);
      const y = yCenter + Math.sin(t * Math.PI * freq + phase) * amp * envelope;
      pts.push(`${x === 510 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const wave1 = buildWave(42, 3.0, 0.2, 112);
  const wave2 = buildWave(31, 4.0, 1.3, 112);
  const wave3 = buildWave(22, 5.0, 2.5, 112);

  const orbitA = 'M 556,112 A 120,44 0 1,1 796,112 A 120,44 0 1,1 556,112';
  const orbitB = 'M 588,112 A 88,32 0 1,0 764,112 A 88,32 0 1,0 588,112';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>
    ${frame.defs}
    <clipPath id="${uid}-roles-clip">
      <rect x="0" y="-18" width="475" height="28"/>
    </clipPath>
    <radialGradient id="${uid}-core" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="${p.accent2}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p.bg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.accent2}" stop-opacity="0.1"/>
      <stop offset="50%" stop-color="${p.accent}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${p.accent3}" stop-opacity="0.1"/>
    </linearGradient>
    <style>
      .${uid}-slot { opacity: 0; font-family: ${SANS_STACK}; font-size: 14.5px; font-weight: 550; fill: ${p.accent}; }
      .${uid}-s1 { animation: ${uid}-k1 12s cubic-bezier(0.16, 1, 0.3, 1) infinite; opacity: 1; }
      .${uid}-s2 { animation: ${uid}-k2 12s cubic-bezier(0.16, 1, 0.3, 1) infinite; }
      .${uid}-s3 { animation: ${uid}-k3 12s cubic-bezier(0.16, 1, 0.3, 1) infinite; }
      .${uid}-s4 { animation: ${uid}-k4 12s cubic-bezier(0.16, 1, 0.3, 1) infinite; }
      @keyframes ${uid}-k1 {
        0%, 21% { opacity: 1; transform: translateY(0); }
        25%, 95% { opacity: 0; transform: translateY(-14px); }
        95.1% { opacity: 0; transform: translateY(14px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes ${uid}-k2 {
        0%, 21% { opacity: 0; transform: translateY(14px); }
        25%, 46% { opacity: 1; transform: translateY(0); }
        50%, 100% { opacity: 0; transform: translateY(-14px); }
      }
      @keyframes ${uid}-k3 {
        0%, 46% { opacity: 0; transform: translateY(14px); }
        50%, 71% { opacity: 1; transform: translateY(0); }
        75%, 100% { opacity: 0; transform: translateY(-14px); }
      }
      @keyframes ${uid}-k4 {
        0%, 71% { opacity: 0; transform: translateY(14px); }
        75%, 96% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-14px); }
      }
      .${uid}-wave {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ${uid}-draw 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes ${uid}-draw { to { stroke-dashoffset: 0; } }
      @media (prefers-reduced-motion: reduce) {
        .${uid}-s1 { animation: none; opacity: 1; }
        .${uid}-s2, .${uid}-s3, .${uid}-s4 { animation: none; opacity: 0; }
        .${uid}-wave { animation: none; stroke-dashoffset: 0; }
      }
    </style>
  </defs>

  ${frame.surface}

  <!-- Harmonic & Orbital Physics Instrument -->
  <g clip-path="url(#${uid}-clip)">
    <circle cx="676" cy="112" r="96" fill="url(#${uid}-core)"/>
    <line x1="510" y1="112" x2="834" y2="112" stroke="${p.borderStrong}" stroke-width="0.8" stroke-dasharray="3 4" stroke-opacity="0.6"/>

    <path d="${wave3}" stroke="${p.accent2}" stroke-opacity="0.32" stroke-width="1.2" fill="none"/>
    <path d="${wave2}" stroke="${p.accent3}" stroke-opacity="0.42" stroke-width="1.35" fill="none"/>
    <path class="${uid}-wave" pathLength="1" d="${wave1}" stroke="url(#${uid}-wave-grad)" stroke-width="2" fill="none"/>

    <g transform="rotate(-18 676 112)">
      <path d="${orbitA}" stroke="${p.borderStrong}" stroke-opacity="0.65" stroke-width="1" stroke-dasharray="4 4" fill="none"/>
      <circle r="4.2" fill="${p.accent}">
        <animateMotion dur="9s" repeatCount="indefinite" path="${orbitA}"/>
      </circle>
      <circle r="9" fill="${p.accent}" fill-opacity="0.24">
        <animateMotion dur="9s" repeatCount="indefinite" path="${orbitA}"/>
      </circle>
    </g>

    <g transform="rotate(22 676 112)">
      <path d="${orbitB}" stroke="${p.accent2}" stroke-opacity="0.45" stroke-width="1" fill="none"/>
      <circle r="3.2" fill="${p.accent2}">
        <animateMotion dur="6.5s" repeatCount="indefinite" path="${orbitB}"/>
      </circle>
    </g>

    <circle cx="676" cy="112" r="14" fill="${p.bgAlt}" stroke="${p.accent}" stroke-width="1.5"/>
    <circle cx="676" cy="112" r="4.5" fill="${p.accent}">
      <animate attributeName="r" values="4;5.5;4" dur="3.2s" repeatCount="indefinite"/>
    </circle>
  </g>

  <!-- Editorial Identity -->
  <g transform="translate(34, 40)">
    <rect x="0" y="0" width="194" height="24" rx="12" fill="${p.bgSubtle}" stroke="${p.border}" stroke-width="1"/>
    <circle cx="13" cy="12" r="3.5" fill="${p.accent4}">
      <animate attributeName="opacity" values="1;0.3;1" dur="2.2s" repeatCount="indefinite"/>
    </circle>
    <text x="24" y="15.5" font-family="${MONO_STACK}" font-size="11" font-weight="500" fill="${p.inkSecondary}">${escapeXml(statusLabel)}</text>

    <text x="0" y="64" font-family="${SANS_STACK}" font-size="31" font-weight="750" letter-spacing="-0.03em" fill="${p.ink}">${escapeXml(displayName)}</text>

    <g transform="translate(0, 94)" clip-path="url(#${uid}-roles-clip)">
      <text class="${uid}-slot ${uid}-s1" x="0" y="0">${escapeXml(roles[0])}</text>
      <text class="${uid}-slot ${uid}-s2" x="0" y="0">${escapeXml(roles[1])}</text>
      <text class="${uid}-slot ${uid}-s3" x="0" y="0">${escapeXml(roles[2])}</text>
      <text class="${uid}-slot ${uid}-s4" x="0" y="0">${escapeXml(roles[3])}</text>
    </g>

    <line x1="0" y1="118" x2="436" y2="118" stroke="${p.border}" stroke-width="1"/>

    <g transform="translate(0, 134)">
      <rect x="0" y="0" width="118" height="26" rx="6" fill="${p.bgAlt}" stroke="${p.border}" stroke-width="1"/>
      <text x="12" y="16.5" font-family="${SANS_STACK}" font-size="11.5" font-weight="550" fill="${p.ink}">+15 yrs in Tech</text>

      <rect x="126" y="0" width="132" height="26" rx="6" fill="${p.bgAlt}" stroke="${p.border}" stroke-width="1"/>
      <text x="138" y="16.5" font-family="${SANS_STACK}" font-size="11.5" font-weight="550" fill="${p.inkSecondary}">PhD in Philosophy</text>

      <rect x="266" y="0" width="124" height="26" rx="6" fill="${p.bgAlt}" stroke="${p.border}" stroke-width="1"/>
      <text x="278" y="16.5" font-family="${SANS_STACK}" font-size="11.5" font-weight="550" fill="${p.inkSecondary}">Studying Physics</text>

      <rect x="398" y="0" width="76" height="26" rx="6" fill="${p.bgAlt}" stroke="${p.border}" stroke-width="1"/>
      <path d="M 412,18 H 420 M 414,18 L 415,12 L 413,10 L 416,7 L 419,9 L 418,13 L 419,18" stroke="${p.accent}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <text x="426" y="16.5" font-family="${SANS_STACK}" font-size="11.5" font-weight="550" fill="${p.inkSecondary}">Chess</text>
    </g>
  </g>
</svg>`;
};

const ETEREO_VECTOR_PATH =
  'M19.646 7.11c.813-.188 1.5-.5 2.188-.938.812-.562 2.312-1.625 4.562-3.624.688-.563 1.688-1.063 3.125-.438.063.063.188.125.313.188.03 0 .046.015.062.03.016.016.031.032.063.032 6.437 3.312 10.875 10.06 10.875 17.81 0 11.06-8.938 19.996-20 19.996-11 0-20-8.936-20-19.996C.833 9.609 9.02.923 19.458.173 22.52.048 21.52 1.798 21.334 2.11c-.188.25-.375.5-.563.812-.468.681-1.226 1.39-1.74 1.873-.242.226-.43.402-.51.502 0 0-1.313 1.25-.625 1.75.375.25 1.063.25 1.75.062Zm2.5 24.183c4.313 0 6.938-2 8.5-4.937.125-.25.25-.562.188-.75a.34.34 0 0 0-.188-.312l-.595-.326c-.807-.443-.885-.486-1.092-.486-.125 0-.313.062-.375.187-1.5 2.125-3.563 3.125-5.375 3.125-3.313 0-5.438-2.188-6.375-4.562l12.312-5.374c.313-.125.375-.313.375-.563 0-3.187-3.063-8.186-8.688-8.186-5 0-10.062 3-10.062 10.873 0 6.124 4.375 11.31 11.375 11.31Zm-5.812-13.748c0-2.874 1.438-5.062 3.75-5.062 1.875 0 3.313 2 3.313 4.875l-6.688 3.562c-.313-1.063-.375-2.5-.375-3.375';

// 2. IMPACT & PRODUCT SCALE (2-line wrapped copy + official etereo mark + per-card clipPath)
export const renderImpactCard = ({ p, config = PROFILE_CONFIG }) => {
  const width = 860;
  const height = 222;
  const uid = `qimpact-${p.mode}`;
  const frame = renderQuantumFrame({
    p,
    width,
    height,
    uid,
    title: 'Impact & Product Scale',
    subtitle: 'Alcance real en producción a través de productos propios, liderazgo técnico y equipos',
    badgeText: 'Production track record',
  });

  const cardWidth = 191;
  const cardHeight = 116;
  const gap = 13;

  const clipDefs = config.impact
    .map(
      (_, idx) =>
        `<clipPath id="${uid}-cclip-${idx}"><rect x="2" y="2" width="${cardWidth - 4}" height="${cardHeight - 4}" rx="8"/></clipPath>`
    )
    .join('');

  const rendered = config.impact
    .map((c, idx) => {
      const x = 28 + idx * (cardWidth + gap);
      const color = p[c.accentKey] ?? p.accent;
      const lines = c.lines ?? [c.detail ?? ''];
      const isEtereo = c.role.toLowerCase().includes('etereo');
      const indicator = isEtereo
        ? `<g transform="translate(14, 14) scale(0.41)">
             <path fill="${p.ink}" fill-rule="evenodd" d="${ETEREO_VECTOR_PATH}"/>
           </g>`
        : `<circle cx="17" cy="23" r="3.8" fill="${color}">
             <animate attributeName="opacity" values="1;0.4;1" dur="${2.6 + idx * 0.45}s" repeatCount="indefinite"/>
           </circle>`;
      const metricX = isEtereo ? 36 : 28;
      return `
        <g transform="translate(${x}, 80)">
          ${renderQuantumPanel({ p, x: 0, y: 0, w: cardWidth, h: cardHeight })}
          <g clip-path="url(#${uid}-cclip-${idx})">
            ${indicator}
            <text x="${metricX}" y="28" font-family="${MONO_STACK}" font-size="16" font-weight="750" letter-spacing="-0.02em" fill="${p.ink}">${escapeXml(c.metric)}</text>
            <text x="15" y="54" font-family="${SANS_STACK}" font-size="12" font-weight="650" fill="${color}">${escapeXml(c.role)}</text>
            <text x="15" y="75" font-family="${SANS_STACK}" font-size="10.8" fill="${p.inkSecondary}">${escapeXml(lines[0] ?? '')}</text>
            ${
              lines[1]
                ? `<text x="15" y="91" font-family="${SANS_STACK}" font-size="10.8" fill="${p.inkSecondary}">${escapeXml(lines[1])}</text>`
                : ''
            }
          </g>
        </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>
    ${frame.defs}
    ${clipDefs}
  </defs>
  ${frame.surface}
  ${frame.chrome}
  ${rendered}
</svg>`;
};

// 3. 90-DAY ACTIVITY WAVEFORM + TRAVELING PHOTON + KPI MODULES
export const renderWaveformCard = ({ p, data }) => {
  const width = 860;
  const height = 278;
  const uid = `qwave-${p.mode}`;
  const frame = renderQuantumFrame({
    p,
    width,
    height,
    uid,
    title: 'Commit Velocity & Engineering Pulse',
    subtitle: 'Últimos 90 días · curva de actividad con pulso luminoso e indicadores anuales',
    badgeText: '90d GitHub GraphQL',
  });

  const pts = data.waveformPoints;
  const chartX = 36;
  const chartY = 82;
  const chartW = 548;
  const chartH = 152;
  const maxVal = Math.max(...pts, 6);

  const coords = pts.map((v, idx) => ({
    x: chartX + (idx / Math.max(1, pts.length - 1)) * chartW,
    y: chartY + chartH - (v / maxVal) * (chartH - 28) - 10,
  }));

  const buildSmoothPath = (points) => {
    if (points.length < 2) return '';
    let d = `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }
    return d;
  };

  const curvePath = buildSmoothPath(coords);
  const areaPath = `${curvePath} L ${(chartX + chartW).toFixed(1)},${(chartY + chartH).toFixed(1)} L ${chartX.toFixed(1)},${(chartY + chartH).toFixed(1)} Z`;

  const horizontalGuides = [0.25, 0.5, 0.75].map((ratio) => {
    const gy = (chartY + chartH - ratio * (chartH - 20)).toFixed(1);
    return `<line x1="${chartX}" y1="${gy}" x2="${chartX + chartW}" y2="${gy}" stroke="${p.border}" stroke-width="1" stroke-dasharray="3 4"/>`;
  });

  const consistencyPct = Math.max(data.activeWeeksPct, data.activeDaysPct);
  const consistencyLabel =
    data.activeWeeksPct >= data.activeDaysPct ? 'Semanas activas' : 'Consistencia anual';
  const streakLine =
    data.currentStreak >= 2
      ? `${data.currentStreak}d racha (máx ${data.longestStreak}d)`
      : `Mejor racha: ${data.longestStreak}d`;

  const ringCirc = 138.2;
  const ringOffset = (ringCirc * (1 - consistencyPct / 100)).toFixed(1);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>
    ${frame.defs}
    <linearGradient id="${uid}-area" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.mode === 'dark' ? '0.36' : '0.24'}"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0.0"/>
    </linearGradient>
    <linearGradient id="${uid}-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${p.accent2}"/>
      <stop offset="55%" stop-color="${p.accent}"/>
      <stop offset="100%" stop-color="${p.accent3}"/>
    </linearGradient>
    <style>
      .${uid}-line {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        animation: ${uid}-reveal 1.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .${uid}-fill {
        opacity: 0;
        animation: ${uid}-fade 0.9s ease-out 0.25s forwards;
      }
      @keyframes ${uid}-reveal { to { stroke-dashoffset: 0; } }
      @keyframes ${uid}-fade { to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) {
        .${uid}-line { animation: none; stroke-dashoffset: 0; }
        .${uid}-fill { animation: none; opacity: 1; }
      }
    </style>
  </defs>

  ${frame.surface}
  ${frame.chrome}

  ${renderQuantumPanel({ p, x: 26, y: 74, w: 570, h: 176 })}
  ${horizontalGuides.join('')}

  <path class="${uid}-fill" d="${areaPath}" fill="url(#${uid}-area)"/>
  <path class="${uid}-line" pathLength="1" d="${curvePath}" stroke="url(#${uid}-stroke)" stroke-width="2.4" stroke-linecap="round" fill="none"/>

  <!-- Traveling Light Photon -->
  <g>
    <circle r="9" fill="${p.accent}" fill-opacity="0.25">
      <animateMotion dur="5.5s" repeatCount="indefinite" path="${curvePath}"/>
    </circle>
    <circle r="3.8" fill="${p.ink}" stroke="${p.accent}" stroke-width="2">
      <animateMotion dur="5.5s" repeatCount="indefinite" path="${curvePath}"/>
    </circle>
  </g>

  <text x="${chartX}" y="242" font-family="${MONO_STACK}" font-size="10.5" fill="${p.inkMuted}">Hace 90d</text>
  <text x="${chartX + chartW / 2}" y="242" text-anchor="middle" font-family="${MONO_STACK}" font-size="10.5" fill="${p.inkMuted}">Hace 45d</text>
  <text x="${chartX + chartW}" y="242" text-anchor="end" font-family="${MONO_STACK}" font-size="10.5" fill="${p.accent}">Hoy</text>

  <!-- KPI Modules -->
  <g transform="translate(610, 74)">
    ${renderQuantumPanel({ p, x: 0, y: 0, w: 222, h: 82 })}
    <circle cx="38" cy="41" r="22" stroke="${p.emptyCell}" stroke-width="5" fill="none"/>
    <circle cx="38" cy="41" r="22" stroke="${p.accent}" stroke-width="5" stroke-linecap="round"
            stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOffset}" transform="rotate(-90 38 41)" fill="none"/>
    <text x="38" y="45" text-anchor="middle" font-family="${MONO_STACK}" font-size="11.5" font-weight="700" fill="${p.ink}">${consistencyPct}%</text>
    <text x="74" y="34" font-family="${SANS_STACK}" font-size="12" font-weight="600" fill="${p.ink}">${escapeXml(consistencyLabel)}</text>
    <text x="74" y="53" font-family="${MONO_STACK}" font-size="11.2" fill="${p.inkSecondary}">${escapeXml(streakLine)}</text>

    ${renderQuantumPanel({ p, x: 0, y: 94, w: 106, h: 82 })}
    <text x="14" y="118" font-family="${SANS_STACK}" font-size="11.5" fill="${p.inkSecondary}">Commits (1y)</text>
    <text x="14" y="148" font-family="${MONO_STACK}" font-size="20" font-weight="700" fill="${p.ink}">${data.totalContributions.toLocaleString('en-US')}</text>
    <text x="14" y="165" font-family="${MONO_STACK}" font-size="10" fill="${p.accent4}">actividad total</text>

    ${renderQuantumPanel({ p, x: 116, y: 94, w: 106, h: 82 })}
    <text x="130" y="118" font-family="${SANS_STACK}" font-size="11.5" fill="${p.inkSecondary}">PRs Merged</text>
    <text x="130" y="148" font-family="${MONO_STACK}" font-size="20" font-weight="700" fill="${p.accent2}">${data.mergedPRs.toLocaleString('en-US')}</text>
    <text x="130" y="165" font-family="${MONO_STACK}" font-size="10" fill="${p.inkMuted}">pull requests</text>
  </g>
</svg>`;
};

// (renderDnaVerticalsCard is re-exported from ./dna-verticals.mjs)

// 5. COMPACT LOW-PROMINENCE CIRCADIAN PULSE STRIP (#4 subdued, non-redundant metrics)
export const renderChronotypeCard = ({ p, data }) => {
  const width = 860;
  const height = 112;
  const uid = `qchrono-${p.mode}`;
  const frame = renderQuantumFrame({ p, width, height, uid });

  const cx = 64;
  const cy = 56;
  const innerR = 11;
  const maxOuterR = 36;
  const maxHour = Math.max(...data.hourly, 1);

  const miniWedges = data.hourly.map((count, hour) => {
    const startDeg = hour * 15 - 90 + 1.8;
    const endDeg = (hour + 1) * 15 - 90 - 1.8;
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;
    const ratio = count / maxHour;
    const r = innerR + 3 + ratio * (maxOuterR - innerR - 3);

    const x1 = cx + innerR * Math.cos(startRad);
    const y1 = cy + innerR * Math.sin(startRad);
    const x2 = cx + r * Math.cos(startRad);
    const y2 = cy + r * Math.sin(startRad);
    const x3 = cx + r * Math.cos(endRad);
    const y3 = cy + r * Math.sin(endRad);
    const x4 = cx + innerR * Math.cos(endRad);
    const y4 = cy + innerR * Math.sin(endRad);

    const color =
      hour >= 6 && hour <= 13
        ? p.accent2
        : hour >= 22 || hour <= 5
          ? p.accent
          : p.accent3;
    const opacity = (0.3 + ratio * 0.65).toFixed(2);

    return `<path d="M ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${x3.toFixed(1)},${y3.toFixed(1)} L ${x4.toFixed(1)},${y4.toFixed(1)} A ${innerR},${innerR} 0 0,0 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${color}" fill-opacity="${opacity}"/>`;
  });

  const microBars = data.hourly.map((count, hour) => {
    const ratio = count / maxHour;
    const bh = Math.max(3, Math.round(ratio * 24));
    const bx = hour * 14;
    const by = 26 - bh;
    const isNightBand = hour >= 22 || hour <= 5;
    const isMorningBand = hour >= 6 && hour <= 13;
    const color = isMorningBand ? p.accent2 : isNightBand ? p.accent : p.accent3;
    const op = (0.38 + ratio * 0.58).toFixed(2);
    return `<rect x="${bx}" y="${by}" width="9.5" height="${bh}" rx="2" fill="${color}" fill-opacity="${op}"/>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>${frame.defs}</defs>
  ${frame.surface}

  <!-- Miniature 24h Polar Dial -->
  <g>
    <circle cx="${cx}" cy="${cy}" r="38" stroke="${p.border}" stroke-width="0.9" stroke-dasharray="2 2"/>
    <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="${p.bgAlt}" stroke="${p.borderStrong}" stroke-width="0.9"/>
    ${miniWedges.join('')}
    <g>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 36}" stroke="${p.accent}" stroke-opacity="0.55" stroke-width="1.1"/>
      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="22s" repeatCount="indefinite"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="2.2" fill="${p.accent}"/>
  </g>

  <!-- Subdued 24h Micro-Bar Equalizer -->
  <g transform="translate(128, 24)">
    <text x="0" y="10" font-family="${SANS_STACK}" font-size="12" font-weight="600" fill="${p.inkSecondary}">Circadian Pulse · 24h</text>
    <text x="331.5" y="10" text-anchor="end" font-family="${MONO_STACK}" font-size="10.2" fill="${p.inkMuted}">${data.morningPct}% mañana · ${data.afternoonPct}% tarde · ${data.nightPct}% noche</text>
    <g transform="translate(0, 22)">
      ${microBars.join('')}
    </g>
    <text x="0" y="62" font-family="${MONO_STACK}" font-size="9.5" fill="${p.inkMuted}">00h</text>
    <text x="84" y="62" font-family="${MONO_STACK}" font-size="9.5" fill="${p.inkMuted}">06h</text>
    <text x="168" y="62" font-family="${MONO_STACK}" font-size="9.5" fill="${p.accent2}">12h</text>
    <text x="252" y="62" font-family="${MONO_STACK}" font-size="9.5" fill="${p.inkMuted}">18h</text>
    <text x="331.5" y="62" text-anchor="end" font-family="${MONO_STACK}" font-size="9.5" fill="${p.accent}">23h</text>
  </g>

  <!-- Quiet Rhythm Insights (zero overlap with Waveform KPIs) -->
  ${renderQuantumPanel({ p, x: 506, y: 18, w: 326, h: 76, rx: 8 })}
  <g transform="translate(522, 42)">
    <text x="0" y="0" font-family="${MONO_STACK}" font-size="10" fill="${p.inkMuted}">Ventana pico</text>
    <text x="0" y="21" font-family="${MONO_STACK}" font-size="14" font-weight="700" fill="${p.ink}">${escapeXml(data.peakWindow)}</text>

    <line x1="122" y1="-8" x2="122" y2="26" stroke="${p.border}" stroke-width="1"/>

    <text x="138" y="0" font-family="${MONO_STACK}" font-size="10" fill="${p.inkMuted}">Día top</text>
    <text x="138" y="21" font-family="${MONO_STACK}" font-size="14" font-weight="700" fill="${p.accent2}">${escapeXml(data.topWeekday)}</text>

    <line x1="210" y1="-8" x2="210" y2="26" stroke="${p.border}" stroke-width="1"/>

    <text x="226" y="0" font-family="${MONO_STACK}" font-size="10" fill="${p.inkMuted}">Zona</text>
    <text x="226" y="21" font-family="${MONO_STACK}" font-size="14" font-weight="700" fill="${p.accent}">Madrid</text>
  </g>
</svg>`;
};

// 6. LET'S TALK & CALENDAR CTA CARD (Replaces old lets-talk.svg + external shields.io badge)
export const renderLetsTalkCard = ({ p }) => {
  const width = 860;
  const height = 136;
  const uid = `qtalk-${p.mode}`;
  const frame = renderQuantumFrame({ p, width, height, uid });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
  <defs>${frame.defs}</defs>
  ${frame.surface}

  <!-- Left Chess Strategy Emblem & Copy -->
  <g transform="translate(32, 30)">
    <rect x="0" y="4" width="48" height="48" rx="10" fill="${p.bgAlt}" stroke="${p.borderStrong}" stroke-width="1"/>
    <!-- Authored Vector Chess Knight Silhouette -->
    <path d="M 16,42 H 32 M 18,42 L 20,30 L 17,26 L 23,16 L 29,19 L 27,24 L 31,26 L 28,32 L 30,42" stroke="${p.accent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

    <text x="66" y="22" font-family="${SANS_STACK}" font-size="18" font-weight="700" letter-spacing="-0.02em" fill="${p.ink}">Let's Talk · Product, Architecture or Philosophy</text>
    <text x="66" y="45" font-family="${SANS_STACK}" font-size="13" fill="${p.inkSecondary}">Passionate about technology, security, chess, philosophy &amp; physics.</text>
    <text x="66" y="66" font-family="${MONO_STACK}" font-size="11.5" fill="${p.inkMuted}">Open to advisory, technical leadership &amp; thoughtful conversations.</text>
  </g>

  <!-- Right Native Vector Calendar Button -->
  <g transform="translate(616, 42)">
    <rect x="0" y="0" width="212" height="52" rx="10" fill="${p.bgSubtle}" stroke="${p.accent}" stroke-width="1.3"/>
    <!-- Calendar Vector Icon -->
    <g transform="translate(18, 16)">
      <rect x="0" y="2" width="18" height="16" rx="3" stroke="${p.accent2}" stroke-width="1.5"/>
      <line x1="0" y1="7" x2="18" y2="7" stroke="${p.accent2}" stroke-width="1.5"/>
      <line x1="5" y1="0" x2="5" y2="4" stroke="${p.accent2}" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="13" y1="0" x2="13" y2="4" stroke="${p.accent2}" stroke-width="1.5" stroke-linecap="round"/>
    </g>
    <text x="48" y="23" font-family="${SANS_STACK}" font-size="13.5" font-weight="700" fill="${p.ink}">Book a Meeting</text>
    <text x="48" y="39" font-family="${MONO_STACK}" font-size="10.5" fill="${p.accent}">Google Calendar · 1:1</text>
    <circle cx="192" cy="26" r="3.5" fill="${p.accent4}">
      <animate attributeName="opacity" values="1;0.3;1" dur="2.2s" repeatCount="indefinite"/>
    </circle>
  </g>
</svg>`;
};
