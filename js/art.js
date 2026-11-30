// 小清新插画：柔和渐变背景 + 远山 + 一个简单的主体图形，全部是内联 SVG，离线可用
let artSeq = 0;

function art(kind, c) {
  const id = "a" + ++artSeq;
  const M = MOTIF[kind] || MOTIF.hills;
  return `<svg class="art" viewBox="0 0 320 200" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".26"/><stop offset="1" stop-color="${c}" stop-opacity=".07"/></linearGradient>
      <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="320" height="200" fill="url(#${id}b)"/>
    <circle cx="262" cy="38" r="54" fill="url(#${id}g)"/>
    <circle cx="40" cy="150" r="70" fill="url(#${id}g)"/>
    <circle cx="54" cy="40" r="3" class="w" opacity=".7"/><circle cx="286" cy="128" r="2.5" class="w" opacity=".6"/><circle cx="96" cy="26" r="2" class="w" opacity=".5"/>
    <path d="M0 168 C60 140 110 150 160 162 S260 150 320 158 V200 H0Z" fill="${c}" opacity=".16"/>
    <path d="M0 182 C70 166 140 176 200 182 S290 172 320 178 V200 H0Z" fill="${c}" opacity=".22"/>
    <g transform="translate(160 96)">${M(c)}</g>
  </svg>`;
}

// 每个图形以 (0,0) 为中心，大约占 ±60 的范围
const W = 'class="w"';
const MOTIF = {
  bell: (c) => `<path d="M-30 -8a30 32 0 0 1 60 0v22l10 12h-80l10-12z" fill="${c}"/><circle cy="34" r="8" fill="${c}" opacity=".7"/><circle cy="-44" r="5" fill="${c}"/>
    <path d="M-50 -30a40 40 0 0 0 -6 30M50 -30a40 40 0 0 1 6 30" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><path d="M-14 -14a14 14 0 0 1 10 -12" ${W} stroke-width="5" fill="none" stroke-linecap="round" style="stroke:var(--art-w)"/>`,
  cycle: (c) => `<circle r="42" fill="none" stroke="${c}" stroke-width="4" stroke-dasharray="40 26" opacity=".55"/>
    ${[0, 90, 180, 270].map((a, i) => `<circle cx="${(42 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" cy="${(-42 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" r="${13 - i}" fill="${c}" opacity="${1 - i * 0.18}"/>`).join("")}<circle r="9" ${W}/>`,
  snow: (c) => `<path d="M-80 40 L70 -10" stroke="${c}" stroke-width="3" opacity=".35" stroke-linecap="round"/><circle cx="-56" cy="22" r="8" ${W}/><circle cx="-20" cy="10" r="14" ${W}/><circle cx="32" cy="-10" r="24" ${W}/><circle cx="32" cy="-10" r="24" fill="${c}" opacity=".18"/>`,
  wave: (c) => `<circle cx="30" cy="-26" r="20" fill="${c}" opacity=".55"/><path d="M-90 10 q22 -18 45 0 t45 0 t45 0 t45 0" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-90 32 q22 -14 45 0 t45 0 t45 0 t45 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`,
  scale: (c) => `<path d="M0 -40v76M-26 36h52" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M-56 -26 L56 -34" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-56 -26l-16 30h32z" fill="${c}" opacity=".35"/><path d="M-74 4a18 8 0 0 0 36 0z" fill="${c}"/><path d="M56 -34l-16 30h32z" fill="${c}" opacity=".35"/><path d="M38 -4a18 8 0 0 0 36 0z" fill="${c}"/><circle cy="-40" r="6" ${W}/>`,
  cloud: (c) => `<path d="M-52 20a22 22 0 0 1 6 -43a30 30 0 0 1 56 -6a24 24 0 0 1 40 27a18 18 0 0 1 -4 22z" ${W}/><path d="M-52 20a22 22 0 0 1 6 -43a30 30 0 0 1 56 -6a24 24 0 0 1 40 27a18 18 0 0 1 -4 22z" fill="${c}" opacity=".15"/>
    <circle cx="-62" cy="36" r="7" ${W}/><circle cx="-74" cy="48" r="4" ${W}/>`,
  storm: (c) => `<path d="M-50 4a20 20 0 0 1 6 -38a28 28 0 0 1 52 -6a22 22 0 0 1 36 25a16 16 0 0 1 -4 19z" fill="${c}" opacity=".6"/><path d="M4 8l-14 22h12l-8 22 22 -30h-12l8 -14z" fill="#f6c453"/>
    <path d="M-30 20v10M-16 28v10M24 22v10" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  bubble: (c) => `<rect x="-60" y="-44" width="96" height="62" rx="20" ${W}/><path d="M-36 18l-6 18 22 -18z" ${W}/><circle cx="-34" cy="-13" r="6" fill="${c}"/><circle cx="-12" cy="-13" r="6" fill="${c}" opacity=".7"/><circle cx="10" cy="-13" r="6" fill="${c}" opacity=".45"/>
    <rect x="20" y="0" width="52" height="36" rx="14" fill="${c}" opacity=".5"/><text x="46" y="26" text-anchor="middle" font-size="22" font-weight="700" ${W}>?</text>`,
  crystal: (c) => `<circle cy="-8" r="38" fill="${c}" opacity=".35"/><circle cy="-8" r="38" fill="none" stroke="${c}" stroke-width="3"/><path d="M-16 -26a22 22 0 0 1 16 -10" stroke-width="6" fill="none" stroke-linecap="round" style="stroke:var(--art-w)"/>
    <path d="M-30 30h60l-8 14h-44z" fill="${c}"/><path d="M40 -46l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#f6c453"/>`,
  split: (c) => `<circle r="42" ${W}/><path d="M0 -42a42 42 0 0 1 0 84z" fill="${c}"/><circle r="42" fill="none" stroke="${c}" stroke-width="3"/><circle cx="-62" cy="30" r="8" fill="${c}" opacity=".3"/><circle cx="64" cy="-28" r="6" fill="${c}" opacity=".4"/>`,
  leaf: (c) => `<path d="M-46 40C-50 -10 -10 -48 50 -46C52 8 14 46 -46 40z" fill="${c}"/><path d="M-46 40C-10 6 14 -14 40 -36" stroke-width="4" fill="none" stroke-linecap="round" style="stroke:var(--art-w)" opacity=".85"/>`,
  heartbeat: (c) => `<path d="M0 40C-60 2 -46 -48 0 -20C46 -48 60 2 0 40z" fill="${c}" opacity=".5"/><path d="M-80 -2h40l10 -22 16 44 12 -32 8 10h74" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
  note: (c) => `<rect x="-44" y="-50" width="80" height="100" rx="10" ${W}/><rect x="-44" y="-50" width="80" height="100" rx="10" fill="${c}" opacity=".1"/>${[-28, -12, 4, 20].map((y, i) => `<path d="M-30 ${y}h${i === 3 ? 30 : 52}" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`).join("")}
    <path d="M30 34l30 -50 10 6 -30 50 -12 6z" fill="${c}"/>`,
  hands: (c) => `<circle cx="-24" cy="-22" r="16" fill="${c}"/><path d="M-50 40a26 30 0 0 1 52 0z" fill="${c}"/><circle cx="26" cy="-18" r="14" fill="${c}" opacity=".55"/><path d="M2 40a24 26 0 0 1 48 0z" fill="${c}" opacity=".55"/>
    <path d="M0 -52c-6 -8 -18 -2 -10 8l10 8 10 -8c8 -10 -4 -16 -10 -8z" fill="#f08a8a"/>`,
  breath: (c) => `<circle r="56" fill="${c}" opacity=".12"/><circle r="40" fill="${c}" opacity=".22"/><circle r="24" fill="${c}" opacity=".5"/><circle r="10" ${W}/>`,
  belly: (c) => `<circle r="46" fill="${c}" opacity=".2"/><path d="M-60 0 q15 -16 30 0 t30 0 t30 0 t30 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -40v-14M-8 -46l8 -8 8 8" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  stretch: (c) => `<circle cy="-40" r="12" fill="${c}"/><path d="M-36 -46C-26 -20 -12 -18 0 -18S26 -20 36 -46" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M0 -20v34M0 14l-16 30M0 14l16 30" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  flower: (c) => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-24" rx="14" ry="22" fill="${c}" opacity=".75" transform="rotate(${a})"/>`).join("")}<circle r="13" fill="#f6c453"/><path d="M0 40v34" stroke="${c}" stroke-width="5" opacity=".5"/>`,
  anchor: (c) => `<circle cy="-40" r="10" fill="none" stroke="${c}" stroke-width="6"/><path d="M0 -30v74M-20 -14h40M-40 14c0 22 18 30 40 30s40 -8 40 -30" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-48 8l8 8 8 -8M32 8l8 8 8 -8" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  hills: (c) => `<circle cx="34" cy="-30" r="20" fill="#f6c453" opacity=".8"/><path d="M-90 40L-34 -16 0 18 30 -6 90 40z" fill="${c}" opacity=".55"/><path d="M-34 -16l-12 12 12 -4 10 6z" ${W}/>`,
  stairs: (c) => `<path d="M-70 44h28v-22h28v-22h28v-22h28v-22h28v88z" fill="${c}" opacity=".6"/><path d="M42 -44v-26" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M42 -70l22 8 -22 8z" fill="#f08a8a"/><circle cx="-56" cy="30" r="7" ${W}/>`,
  umbrella: (c) => `<path d="M-56 0a56 50 0 0 1 112 0q-14 -10 -28 0q-14 -10 -28 0q-14 -10 -28 0q-14 -10 -28 0z" fill="${c}"/><path d="M0 0v38a10 10 0 0 1 -20 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-20 -30a30 30 0 0 1 16 -14" stroke-width="5" fill="none" stroke-linecap="round" style="stroke:var(--art-w)" opacity=".8"/>`,
  flask: (c) => `<path d="M-14 -50h28M-10 -50v30l-30 56a10 10 0 0 0 9 14h62a10 10 0 0 0 9 -14l-30 -56v-30" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M-30 16h60l12 22a6 6 0 0 1 -5 9h-74a6 6 0 0 1 -5 -9z" fill="${c}" opacity=".55"/>
    <circle cx="-6" cy="4" r="5" fill="${c}" opacity=".5"/><circle cx="8" cy="-10" r="4" fill="${c}" opacity=".4"/><circle cx="2" cy="-26" r="3" fill="${c}" opacity=".3"/>`,
  sprout: (c) => `<path d="M0 46V0" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M0 6C-4 -24 -30 -34 -50 -30C-48 -6 -26 8 0 6z" fill="${c}"/><path d="M0 -6C4 -36 28 -48 50 -44C50 -16 28 -4 0 -6z" fill="${c}" opacity=".65"/><ellipse cy="48" rx="34" ry="6" fill="${c}" opacity=".3"/>`,
  path: (c) => `<path d="M-30 -40l30 -26 30 26z" fill="${c}" opacity=".5"/><path d="M-10 60C-70 40 50 20 -6 4S20 -20 0 -34" stroke-width="12" fill="none" stroke-linecap="round" style="stroke:var(--art-w)"/><path d="M-10 60C-70 40 50 20 -6 4S20 -20 0 -34" stroke="${c}" stroke-width="3" stroke-dasharray="2 10" fill="none" stroke-linecap="round"/>`,
  clock: (c) => `<circle r="46" ${W}/><circle r="46" fill="none" stroke="${c}" stroke-width="5"/><path d="M0 -28V0l20 12" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>${[0, 90, 180, 270].map((a) => `<circle cy="-36" r="3" fill="${c}" transform="rotate(${a})"/>`).join("")}`,
  compass: (c) => `<circle r="46" ${W}/><circle r="46" fill="none" stroke="${c}" stroke-width="5"/><path d="M0 -34l10 34h-20z" fill="#f08a8a"/><path d="M0 34l10 -34h-20z" fill="${c}"/><circle r="5" ${W}/>`,
  fog: (c) => `<circle cx="20" cy="-14" r="28" fill="#f6c453" opacity=".45"/>${[-24, -6, 12, 30].map((y, i) => `<path d="M${-80 + i * 12} ${y}h${150 - i * 20}" stroke-width="9" stroke-linecap="round" style="stroke:var(--art-w)" opacity="${0.85 - i * 0.12}"/>`).join("")}`,
  phone: (c) => `<rect x="-28" y="-54" width="56" height="104" rx="12" fill="${c}"/><rect x="-22" y="-44" width="44" height="80" rx="6" ${W}/><rect x="-16" y="-34" width="26" height="10" rx="5" fill="${c}" opacity=".5"/><rect x="-6" y="-18" width="22" height="10" rx="5" fill="${c}" opacity=".35"/><rect x="-16" y="-2" width="26" height="10" rx="5" fill="${c}" opacity=".5"/>
    <text x="46" y="-22" font-size="22" font-weight="700" fill="${c}">?</text><text x="56" y="2" font-size="16" font-weight="700" fill="${c}" opacity=".6">?</text>`,
  moon: (c) => `<path d="M14 -46a46 46 0 1 0 30 76a38 38 0 1 1 -30 -76z" fill="#f6c453"/>${[[-60, -30, 4], [56, -40, 3], [70, 10, 2.5], [-40, 36, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6c453"/>`).join("")}`,
  sun: (c) => `<circle r="26" fill="#f6c453"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 -36v-14" stroke="#f6c453" stroke-width="6" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join("")}`,
  cup: (c) => `<path d="M-36 -10h60v26a30 30 0 0 1 -60 0z" fill="${c}"/><path d="M24 -2h8a12 12 0 0 1 0 24h-10" stroke="${c}" stroke-width="6" fill="none"/><ellipse cy="48" rx="46" ry="6" fill="${c}" opacity=".3"/>
    <path d="M-20 -22c-6 -10 6 -14 0 -26M-4 -22c-6 -10 6 -14 0 -26M12 -22c-6 -10 6 -14 0 -26" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>`,
  heart: (c) => `<path d="M0 44C-70 0 -50 -56 0 -22C50 -56 70 0 0 44z" fill="${c}"/><path d="M-30 -20a14 14 0 0 1 16 -6" stroke-width="6" fill="none" stroke-linecap="round" style="stroke:var(--art-w)" opacity=".8"/>`,
  lantern: (c) => `<circle r="56" fill="#f6c453" opacity=".22"/><path d="M-10 -52h20M0 -60v8" stroke="${c}" stroke-width="5" stroke-linecap="round"/><rect x="-30" y="-46" width="60" height="80" rx="24" fill="${c}"/><rect x="-18" y="-34" width="36" height="56" rx="16" fill="#f6c453" opacity=".85"/><path d="M-12 34h24v8h-24z" fill="${c}"/>`,
};
