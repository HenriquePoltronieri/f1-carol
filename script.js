/* =====================================================================
   PLACAR AO VIVO — GP DE SÃO PAULO (INTERLAGOS) — SIMULAÇÃO (grid 2026)
   HTML + CSS + JS puro, 100% offline.
   ===================================================================== */

// ------------------------- CONFIGURAÇÃO -------------------------------
const CONFIG = {
  TOTAL_LAPS: 40,            // voltas da corrida
  LAP_SECONDS: 36,           // segundos (reais) para uma volta no mapa
  SIM_SPEED: 1,              // multiplicador geral da simulação (2 = 2x mais rápido)
  ATTACK_INTERVAL: [4, 7],   // intervalo (s) entre "ataques" — controla frequência de ultrapassagens
  ATTACK_BOOST: 0.09,        // ganho de velocidade durante o ataque (+9%)
  ATTACK_DURATION: 3.0,      // duração do ataque (s)
  ATTACK_MAX_GAP: 0.03,      // só ataca se estiver a menos disso (fração de volta) do carro da frente
  NOISE: 0.016,              // amplitude do ruído de velocidade (±1.6%) — mais alto = mais trocas
  ELASTIC_START: 0.07,       // força do "elástico" que segura o pelotão no começo da corrida
  ELASTIC_END: 0.035,        // ...e no fim (menor = carros mais espalhados pela pista)
  PACE_SPREAD: 0.014,        // diferença máxima de ritmo entre os carros (±1.4%)
  PAIR_COOLDOWN: 12,         // s até o mesmo par poder trocar de posição de novo
  NATURAL_PASS_GAP: 8,       // s mínimos entre ultrapassagens "naturais" (sem ataque)
  FOLLOW_GAP: 0.005,         // distância mínima (fração de volta) de quem está preso atrás
  PIT_STOP_SECONDS: 2.2,     // tempo parado no box
  PIT_LANE_SPEED: 0.55,      // velocidade relativa no pit lane
  FLAG_SECONDS: 4,           // tempo da bandeira quadriculada
  PODIUM_SECONDS: 10,        // tempo da tela de pódio
  COUNTDOWN_SECONDS: 5,      // contagem regressiva (luzes) antes de cada largada
  REAL_LAP_SECONDS: 72,      // escala p/ tempos e gaps exibidos parecerem reais (~1:12)
  MAX_TICKER: 6,             // máximo de mensagens pendentes na faixa do rodapé
  TICKER_SPEED: 0.055,       // velocidade da faixa (fração da largura da tela por segundo)
  TAB_ROTATE: [25, 12],      // s mostrando CLASSIFICAÇÃO e PNEUS antes de alternar sozinho
};

const SCALE = CONFIG.REAL_LAP_SECONDS / CONFIG.LAP_SECONDS;

// --------------------------- DADOS ------------------------------------
// Grid da temporada 2026 (cores aproximadas — ajuste aqui se quiser)
// logo: arquivo em assets/logos/<logo>.png (ou .svg / .webp). Sem arquivo => selo com a sigla.
// Logos: versões brancas usadas pela F1 (formula1.com), em assets/logos/*.webp
const TEAMS = [
  { name: "McLaren",       color: "#ff8000", short: "MCL", logo: "mclaren" },
  { name: "Ferrari",       color: "#e8002d", short: "FER", logo: "ferrari" },
  { name: "Red Bull",      color: "#3671c6", short: "RBR", logo: "red-bull" },
  { name: "Mercedes",      color: "#27f4d2", short: "MER", logo: "mercedes" },
  { name: "Aston Martin",  color: "#229971", short: "AMR", logo: "aston-martin" },
  { name: "Alpine",        color: "#ff87bc", short: "ALP", logo: "alpine" },
  { name: "Williams",      color: "#64c4ff", short: "WIL", logo: "williams" },
  { name: "Racing Bulls",  color: "#6692ff", short: "RB",  logo: "racing-bulls" },
  { name: "Haas",          color: "#b6babd", short: "HAA", logo: "haas" },
  { name: "Audi",          color: "#ff2d55", short: "AUD", logo: "audi" },
  { name: "Cadillac",      color: "#d4af37", short: "CAD", logo: "cadillac" },
];

// Compostos de pneu: pace = ritmo relativo com pneu novo; life = voltas até precisar trocar
const TYRES = {
  S: { name: "MACIO", color: "#ff2b2b", pace: 0.006,  life: [11, 16] },
  M: { name: "MÉDIO", color: "#ffd400", pace: 0,      life: [17, 24] },
  H: { name: "DURO",  color: "#f2f2f2", pace: -0.005, life: [24, 32] },
};
const TYRE_WEAR = 0.012; // perda de ritmo (até -1.2%) conforme o pneu chega no fim da vida

const DRIVERS = [
  { name: "Lando Norris",          code: "NOR", num: 1,  team: 0 },
  { name: "Oscar Piastri",         code: "PIA", num: 81, team: 0 },
  { name: "Charles Leclerc",       code: "LEC", num: 16, team: 1 },
  { name: "Lewis Hamilton",        code: "HAM", num: 44, team: 1 },
  { name: "Max Verstappen",        code: "VER", num: 3,  team: 2 },
  { name: "Isack Hadjar",          code: "HAD", num: 6,  team: 2 },
  { name: "George Russell",        code: "RUS", num: 63, team: 3 },
  { name: "Kimi Antonelli",        code: "ANT", num: 12, team: 3 },
  { name: "Fernando Alonso",       code: "ALO", num: 14, team: 4 },
  { name: "Lance Stroll",          code: "STR", num: 18, team: 4 },
  { name: "Pierre Gasly",          code: "GAS", num: 10, team: 5 },
  { name: "Franco Colapinto",      code: "COL", num: 43, team: 5 },
  { name: "Alexander Albon",       code: "ALB", num: 23, team: 6 },
  { name: "Carlos Sainz",          code: "SAI", num: 55, team: 6 },
  { name: "Liam Lawson",           code: "LAW", num: 30, team: 7 },
  { name: "Arvid Lindblad",        code: "LIN", num: 41, team: 7 },
  { name: "Esteban Ocon",          code: "OCO", num: 31, team: 8 },
  { name: "Oliver Bearman",        code: "BEA", num: 87, team: 8 },
  { name: "Nico Hülkenberg",       code: "HUL", num: 27, team: 9 },
  { name: "Gabriel Bortoleto",     code: "BOR", num: 5,  team: 9 },
  { name: "Sergio Pérez",          code: "PER", num: 11, team: 10 },
  { name: "Valtteri Bottas",       code: "BOT", num: 77, team: 10 },
];

// ---------------------- TRAÇADO DE INTERLAGOS -------------------------
// Pontos de controle na ORDEM DE CORRIDA (sentido anti-horário na tela),
// começando na linha de chegada. Uma spline Catmull-Rom fechada passa por eles.
// Coordenadas reais do traçado (GeoJSON, projetadas e rotacionadas para caber na tela)
const WAYPOINTS = [
  [276.0, 198.6], [105.8, 294.8], [87.9, 305.0], [78.2, 313.0], [64.3, 328.8], [61.2, 335.9],
  [60.0, 345.2], [62.1, 353.5], [66.4, 362.1], [70.2, 366.2], [87.8, 377.3], [107.6, 387.4],
  [113.3, 391.9], [117.9, 398.6], [120.3, 405.9], [119.7, 417.7], [111.8, 444.4], [109.2, 464.6],
  [109.3, 479.1], [111.0, 491.9], [113.4, 503.4], [119.9, 519.5], [126.0, 531.5], [135.9, 545.6],
  [148.3, 558.0], [163.6, 569.5], [179.1, 577.9], [194.7, 583.6], [208.9, 587.2], [224.4, 589.2],
  [304.6, 591.8], [344.4, 591.4], [412.0, 590.6], [498.1, 588.8], [639.8, 588.2], [690.9, 588.0],
  [726.8, 587.9], [743.5, 587.8], [753.8, 586.7], [762.7, 583.3], [768.4, 579.3], [774.5, 572.3],
  [778.3, 561.6], [779.9, 549.9], [779.0, 533.9], [775.8, 486.2], [773.0, 467.9], [769.2, 457.1],
  [763.8, 444.2], [756.6, 432.5], [746.9, 423.0], [737.8, 414.0], [726.2, 405.7], [712.1, 398.5],
  [690.5, 389.3], [615.9, 359.9], [570.3, 343.1], [531.4, 328.8], [491.5, 312.4], [469.4, 304.1],
  [452.8, 297.6], [443.0, 292.6], [436.0, 285.9], [428.9, 275.7], [423.9, 263.6], [419.4, 244.8],
  [418.1, 231.8], [418.6, 221.0], [420.2, 211.1], [424.4, 193.7], [429.1, 184.4], [434.4, 177.6],
  [442.7, 170.2], [454.7, 163.0], [472.6, 153.3], [489.2, 144.8], [520.0, 131.1], [533.1, 126.5],
  [546.7, 123.2], [557.9, 123.6], [564.4, 127.4], [567.3, 130.5], [570.0, 134.6], [572.4, 140.5],
  [572.5, 147.5], [571.6, 155.0], [562.6, 177.1], [560.2, 185.7], [559.3, 192.0], [559.7, 198.5],
  [560.8, 204.3], [563.2, 210.3], [568.7, 218.0], [579.7, 225.9], [589.6, 229.3], [599.7, 229.8],
  [607.7, 228.2], [616.5, 224.5], [622.7, 219.2], [632.2, 208.2], [637.4, 199.1], [655.3, 167.4],
  [666.7, 150.4], [677.6, 137.9], [693.6, 126.7], [714.3, 115.8], [727.0, 109.9], [738.7, 105.5],
  [748.7, 103.7], [756.5, 105.7], [761.4, 107.8], [764.5, 112.6], [766.7, 116.5], [767.2, 122.3],
  [766.4, 129.4], [739.6, 169.5], [717.3, 203.9], [714.8, 209.5], [710.6, 221.3], [709.0, 231.5],
  [708.8, 239.6], [709.7, 249.3], [711.0, 258.2], [713.6, 268.1], [720.0, 283.1], [727.1, 294.0],
  [737.7, 304.7], [751.5, 314.7], [762.8, 319.3], [775.4, 324.1], [813.1, 335.9], [856.9, 348.3],
  [905.0, 362.7], [910.3, 363.1], [916.1, 362.0], [921.4, 358.9], [926.7, 354.3], [930.4, 347.2],
  [933.8, 332.0], [935.7, 310.7], [940.0, 267.2], [940.0, 259.0], [938.9, 248.7], [931.4, 229.5],
  [923.8, 212.9], [905.5, 177.0], [897.8, 165.5], [880.6, 143.2], [871.8, 132.3], [847.9, 107.1],
  [836.8, 97.5], [825.2, 89.9], [813.1, 82.2], [801.1, 76.5], [787.6, 72.2], [771.2, 69.4],
  [754.2, 68.2], [720.1, 68.2], [677.6, 69.6], [638.2, 73.6], [595.2, 73.8], [563.1, 75.1],
  [540.6, 74.8], [524.8, 76.9], [504.0, 82.0], [479.8, 89.8], [462.1, 97.4], [442.0, 107.7],
  [413.3, 123.9], [321.9, 173.3],
];

// Curvas / trechos: wp = índice do waypoint; lx/ly = deslocamento do rótulo
const CORNERS = [
  { t: "",       name: "Reta dos Boxes",   prep: "na", wp: 164, lx: 0,   ly: -24, anchor: "middle", label: false },
  { t: "T1-2",   name: "S do Senna",       prep: "no", wp: 12,  lx: 18,  ly: 0,   anchor: "start" },
  { t: "T3",     name: "Curva do Sol",     prep: "na", wp: 21,  lx: 18,  ly: -4,  anchor: "start" },
  { t: "",       name: "Reta Oposta",      prep: "na", wp: 31,  lx: 0,   ly: 24,  anchor: "middle" },
  { t: "T4-5",   name: "Descida do Lago",  prep: "na", wp: 41,  lx: 18,  ly: 0,   anchor: "start" },
  { t: "T6-7",   name: "Ferradura",        prep: "na", wp: 65,  lx: -16, ly: 0,   anchor: "end" },
  { t: "T8",     name: "Laranjinha",       prep: "na", wp: 81,  lx: 0,   ly: -17, anchor: "middle" },
  { t: "T10",    name: "Pinheirinho",      prep: "no", wp: 92,  lx: -14, ly: 12,  anchor: "end" },
  { t: "T11",    name: "Bico de Pato",     prep: "no", wp: 111, lx: 18,  ly: 34,  anchor: "start" },
  { t: "T12",    name: "Mergulho",         prep: "no", wp: 121, lx: -12, ly: 16,  anchor: "end" },
  { t: "T13",    name: "Junção",           prep: "na", wp: 132, lx: 0,   ly: 24,  anchor: "middle" },
  { t: "T14-15", name: "Subida dos Boxes", prep: "na", wp: 143, lx: -18, ly: 0,   anchor: "end" },
];

const PIT_IN_WP = 153;   // entrada dos boxes (fim da Subida dos Boxes)
const PIT_OUT_WP = 20;   // saída dos boxes (após o S do Senna)
const PIT_OFFSET = 20;  // distância do pit lane até a pista (px)
const SECTOR_WPS = [42, 124]; // fronteiras S1|S2 e S2|S3
const SECTOR_COLORS = ["#ff4d5e", "#3fa9ff", "#ffd400"];

// ------------------------- UTILITÁRIOS --------------------------------
const $ = (id) => document.getElementById(id);
const SVGNS = "http://www.w3.org/2000/svg";
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const frac = (d) => ((d % 1) + 1) % 1;
const crossed = (prev, now, f) => Math.floor(prev - f) < Math.floor(now - f);

function svgEl(tag, attrs, parent) {
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function textColorFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#0b0d10" : "#ffffff";
}

function fmtLap(sec) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function fmtClock(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

// ------------------------- CONSTRUÇÃO DO MAPA -------------------------
function catmullRomPath(pts) {
  const n = pts.length;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d + " Z";
}

const TRACK = {
  N: 2400,
  xs: null, ys: null, nx: null, ny: null,
  length: 0,
  pitIn: 0, pitOut: 0, pitLen: 0, pitStop: 0,
};

function buildTrack() {
  const layer = $("trackLayer");
  const d = catmullRomPath(WAYPOINTS);

  // camadas visuais
  svgEl("path", { d, fill: "none", stroke: "#22222a", "stroke-width": 22, "stroke-linejoin": "round" }, layer);
  const asphalt = svgEl("path", { d, fill: "none", stroke: "#dcdce4", "stroke-width": 8, "stroke-linejoin": "round", id: "track" }, layer);

  const L = asphalt.getTotalLength();
  TRACK.length = L;
  const N = TRACK.N;
  TRACK.xs = new Float32Array(N + 1);
  TRACK.ys = new Float32Array(N + 1);
  TRACK.nx = new Float32Array(N + 1);
  TRACK.ny = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const p = asphalt.getPointAtLength((i / N) * L);
    TRACK.xs[i] = p.x; TRACK.ys[i] = p.y;
  }
  // normais apontando para DENTRO do circuito (anti-horário na tela => n = (dy, -dx))
  for (let i = 0; i <= N; i++) {
    const a = (i - 2 + N) % N, b = (i + 2) % N;
    let dx = TRACK.xs[b] - TRACK.xs[a], dy = TRACK.ys[b] - TRACK.ys[a];
    const m = Math.hypot(dx, dy) || 1;
    TRACK.nx[i] = dy / m; TRACK.ny[i] = -dx / m;
  }

  // frações dos waypoints (amostra mais próxima)
  const wpFrac = WAYPOINTS.map(([x, y]) => {
    let best = 0, bd = Infinity;
    for (let i = 0; i < N; i++) {
      const dd = (TRACK.xs[i] - x) ** 2 + (TRACK.ys[i] - y) ** 2;
      if (dd < bd) { bd = dd; best = i; }
    }
    return best / N;
  });
  CORNERS.forEach((c) => (c.frac = wpFrac[c.wp]));

  // setores (sobreposições com dasharray sobre o mesmo path)
  const bounds = [0, wpFrac[SECTOR_WPS[0]], wpFrac[SECTOR_WPS[1]], 1];
  for (let s = 0; s < 3; s++) {
    const a = bounds[s], b = bounds[s + 1];
    svgEl("path", {
      d, fill: "none", stroke: SECTOR_COLORS[s], "stroke-width": 3.5, "stroke-opacity": 0.95,
      "stroke-dasharray": `${((b - a) * L).toFixed(1)} ${(L * 2).toFixed(1)}`,
      "stroke-dashoffset": (-a * L).toFixed(1),
    }, layer);
  }
  // marcadores de setor
  [bounds[1], bounds[2]].forEach((f, i) => {
    const p = pointAt(f, 0);
    const nx = p.nx * 18, ny = p.ny * 18;
    svgEl("line", { x1: p.x - nx, y1: p.y - ny, x2: p.x + nx, y2: p.y + ny, stroke: SECTOR_COLORS[i + 1], "stroke-width": 3 }, layer);
  });

  // pit lane
  TRACK.pitIn = wpFrac[PIT_IN_WP];
  TRACK.pitOut = wpFrac[PIT_OUT_WP];
  TRACK.pitLen = frac(TRACK.pitOut - TRACK.pitIn);
  TRACK.pitStop = frac(TRACK.pitIn + TRACK.pitLen * 0.4);
  const pitPts = [];
  for (let k = 0; k <= 120; k++) {
    const f = frac(TRACK.pitIn + (k / 120) * TRACK.pitLen);
    const p = pointAt(f, pitOffsetAt(f));
    pitPts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  svgEl("polyline", { points: pitPts.join(" "), fill: "none", stroke: "#22222a", "stroke-width": 9, "stroke-linejoin": "round", "stroke-linecap": "round" }, layer);
  svgEl("polyline", { points: pitPts.join(" "), fill: "none", stroke: "#8a8a96", "stroke-width": 3, "stroke-dasharray": "5 4" }, layer);

  // linha de chegada (quadriculada, perpendicular à pista)
  const f0 = pointAt(0, 0);
  const ang = Math.atan2(f0.ny, f0.nx) * 180 / Math.PI;
  svgEl("rect", {
    x: -15, y: -4, width: 30, height: 8, fill: "url(#checker)",
    transform: `translate(${f0.x} ${f0.y}) rotate(${ang})`,
  }, layer);

  // rótulos
  const labels = $("labelLayer");
  CORNERS.forEach((c) => {
    if (c.label === false) return;
    const [x, y] = WAYPOINTS[c.wp];
    const t = svgEl("text", { x: x + c.lx, y: y + c.ly, "text-anchor": c.anchor, "dominant-baseline": "middle", class: "corner-label" }, labels);
    const tn = svgEl("tspan", { class: "tn" }, t);
    tn.textContent = c.t + "  ";
    t.appendChild(document.createTextNode(c.name));
  });
  const smallLabel = (f, off, txt, dx = 0, dy = 0, anchor = "middle") => {
    const p = pointAt(f, off);
    const t = svgEl("text", { x: p.x + dx, y: p.y + dy, "text-anchor": anchor, "dominant-baseline": "middle", class: "corner-label small" }, labels);
    t.textContent = txt;
  };
  smallLabel(0, 0, "CHEGADA", 0, -26);
  smallLabel(TRACK.pitStop, PIT_OFFSET + 16, "BOXES", 0, 4);
  smallLabel(frac(TRACK.pitIn - 0.004), -22, "ENTRADA BOX", 0, 0, "start");
  smallLabel(frac(TRACK.pitOut - 0.006), PIT_OFFSET + 14, "SAÍDA BOX", 0, 0, "start");

}

function pointAt(f, offset) {
  const N = TRACK.N;
  const t = frac(f) * N;
  const i = Math.floor(t), u = t - i;
  const j = i + 1;
  const x = TRACK.xs[i] + (TRACK.xs[j] - TRACK.xs[i]) * u;
  const y = TRACK.ys[i] + (TRACK.ys[j] - TRACK.ys[i]) * u;
  const nx = TRACK.nx[i], ny = TRACK.ny[i];
  return { x: x + nx * offset, y: y + ny * offset, nx, ny };
}

function pitOffsetAt(f) {
  const t = frac(f - TRACK.pitIn) / TRACK.pitLen;
  if (t < 0 || t > 1) return 0;
  const ramp = 0.12;
  const k = Math.min(1, t / ramp, (1 - t) / ramp);
  return PIT_OFFSET * (k * k * (3 - 2 * k));
}

function regionAt(f) {
  let best = CORNERS[0], bd = Infinity;
  for (const c of CORNERS) {
    const d = Math.min(frac(f - c.frac), frac(c.frac - f));
    if (d < bd) { bd = d; best = c; }
  }
  return `${best.prep} ${best.name}`;
}

// ------------------------- ESTADO DA CORRIDA --------------------------
const state = {
  phase: "race",          // race | flag | podium
  simTime: 0,
  cars: [],
  order: [],
  nextAttack: 2,
  lastNaturalPass: 0,
  pairs: new Map(),
  fastest: { time: Infinity, car: null },
  podium: [],
  phaseUntil: 0,
  realTime: 0,
  lastLapAnnounced: 0,
  pitsActive: 0,
};

const carById = new Map();

function createCars() {
  const rowsEl = $("rows");
  const carLayer = $("carLayer");
  DRIVERS.forEach((d, idx) => {
    const team = TEAMS[d.team];
    const car = {
      id: idx, ...d, teamName: team.name, color: team.color,
      dist: 0, prevDist: 0, speedFactor: 1,
      nA: 0, nB: 0, fA: 0, fB: 0, pA: 0, pB: 0,
      boostUntil: 0, pit: null, pitPlanned: false, pitCount: 0, pitThisLap: false,
      lapStart: null, best: Infinity, chgDir: 0, chgUntil: 0, pos: idx,
    };

    // linha da tabela
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `
      <span class="pos">${idx + 1}</span>
      <span class="bar" style="background:${team.color}"></span>
      <span class="code">${d.code}</span>
      <span class="num">${d.num}</span>
      <span class="team">${logoHTML(d.team)}<span class="tname">${team.name}</span></span>
      <span class="gap">—</span>
      <span class="tags">
        <span class="tag fl" title="Volta mais rápida"><svg viewBox="0 0 16 16"><circle cx="8" cy="9" r="5.5" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M8 9V6M6.5 1.8h3" stroke="#fff" stroke-width="1.8" stroke-linecap="square"/></svg></span>
        <span class="tag drs">DRS</span>
        <span class="tag pit">PIT</span>
        <span class="chg">▲</span>
      </span>`;
    row.addEventListener("animationend", () => row.classList.remove("gain"));
    rowsEl.appendChild(row);
    car.row = row;
    car.el = {
      pos: row.querySelector(".pos"), gap: row.querySelector(".gap"),
      fl: row.querySelector(".tag.fl"), drs: row.querySelector(".tag.drs"),
      pit: row.querySelector(".tag.pit"), chg: row.querySelector(".chg"),
    };
    car.cache = { gap: "", fl: false, drs: false, pit: false, chg: 0, leader: false };

    // linha da aba de pneus
    const trow = document.createElement("div");
    trow.className = "trow";
    trow.innerHTML = `
      <span class="pos">${idx + 1}</span>
      <span class="bar" style="background:${team.color}"></span>
      <span class="code">${d.code}</span>
      <span class="tyre-cell"></span>
      <span class="tyre-name"></span>
      <span class="tyre-age"></span>`;
    $("tyreRows").appendChild(trow);
    car.trow = trow;
    car.tel = {
      pos: trow.querySelector(".pos"), cell: trow.querySelector(".tyre-cell"),
      name: trow.querySelector(".tyre-name"), age: trow.querySelector(".tyre-age"),
    };
    car.tcache = { tyre: "", age: -1, pos: -1 };

    // carro no mapa
    const g = svgEl("g", { class: "car" }, carLayer);
    svgEl("circle", { r: 15.5, class: "ring" }, g);
    svgEl("circle", { r: 13, fill: team.color, class: "body" }, g);
    const t = svgEl("text", { fill: textColorFor(team.color) }, g);
    t.textContent = d.num;
    car.g = g;

    state.cars.push(car);
    carById.set(car.id, car);
  });
}

function resetRace() {
  const grid = shuffle(state.cars.slice());
  grid.forEach((car, i) => {
    car.dist = -0.004 - i * 0.0065;   // grid escalonado atrás da linha
    car.prevDist = car.dist;
    car.speedFactor = 1 + rand(-CONFIG.PACE_SPREAD, CONFIG.PACE_SPREAD);
    car.nA = rand(0.6, 1); car.nB = rand(0.3, 0.7);
    car.fA = rand(0.05, 0.11); car.fB = rand(0.16, 0.3);
    car.pA = rand(0, Math.PI * 2); car.pB = rand(0, Math.PI * 2);
    car.boostUntil = 0; car.pit = null; car.pitPlanned = false; car.pitCount = 0; car.pitThisLap = false;
    const r = Math.random();
    car.usedTyres = new Set();
    setTyre(car, r < 0.35 ? "S" : r < 0.85 ? "M" : "H", car.dist);
    car.lapStart = null; car.best = Infinity; car.chgDir = 0; car.chgUntil = 0;
    car.row.classList.remove("gain", "pitting");
    car.g.classList.remove("inpit");
  });
  state.order = grid.slice();
  state.order.forEach((c, i) => (c.pos = i));
  state.simTime = 0;
  state.nextAttack = 3;
  state.lastNaturalPass = 0;
  state.pairs.clear();
  state.fastest = { time: Infinity, car: null };
  state.lastLapAnnounced = 0;
  state.pitsActive = 0;
  tickerReset();
  applyOrder(state.order, true);
  pushTicker("info", "POLE POSITION:", `#${grid[0].num} ${grid[0].name} (${grid[0].teamName})`);
}

// ------------------------- SIMULAÇÃO ----------------------------------
function step(dt) {
  state.simTime += dt;
  const T = state.simTime;
  const base = 1 / CONFIG.LAP_SECONDS;
  const cars = state.cars;
  const order = state.order;

  // --- ataques periódicos: um carro ganha boost e vai pra cima do da frente
  if (T >= state.nextAttack) {
    state.nextAttack = T + rand(CONFIG.ATTACK_INTERVAL[0], CONFIG.ATTACK_INTERVAL[1]);
    const candidates = [];
    for (let i = 1; i < order.length; i++) {
      const c = order[i], ahead = order[i - 1];
      if (c.pit || ahead.pit || c.boostUntil > T) continue;
      if (ahead.dist - c.dist < CONFIG.ATTACK_MAX_GAP && !onCooldown(ahead, c)) candidates.push(c);
    }
    if (candidates.length) candidates[Math.floor(Math.random() * candidates.length)].boostUntil = T + CONFIG.ATTACK_DURATION;
  }

  // --- centro do pelotão (elástico)
  let sum = 0, cnt = 0;
  for (const c of cars) if (!c.pit) { sum += c.dist; cnt++; }
  const mean = cnt ? sum / cnt : 0;
  // o elástico afrouxa ao longo da corrida => o grid vai se espalhando
  const progress = clamp((order.length ? order[0].dist : 0) / CONFIG.TOTAL_LAPS, 0, 1);
  const elasticK = CONFIG.ELASTIC_START + (CONFIG.ELASTIC_END - CONFIG.ELASTIC_START) * progress;

  // --- integra posições
  for (const c of cars) {
    c.prevDist = c.dist;
    let v;
    if (c.pit) {
      if (c.pit.stopped && T < c.pit.stopUntil) v = 0;
      else v = base * CONFIG.PIT_LANE_SPEED;
    } else {
      const noise = CONFIG.NOISE * (c.nA * Math.sin(T * c.fA + c.pA) * 0.6 + c.nB * Math.sin(T * c.fB + c.pB) * 0.4);
      const boost = c.boostUntil > T ? CONFIG.ATTACK_BOOST : 0;
      const elastic = clamp(elasticK * (mean - c.dist), -0.08, 0.08);
      v = base * c.speedFactor * (1 + noise + boost + elastic + tyrePace(c));
    }
    c.dist += v * dt;
    handleTrackEvents(c);
  }

  // --- expira cooldowns por par
  for (const [key, entry] of state.pairs) {
    if (T - entry.t > CONFIG.PAIR_COOLDOWN) state.pairs.delete(key);
  }

  // --- controle de ultrapassagens: só passa quem está atacando (boost) ou,
  //     de vez em quando, uma ultrapassagem "natural". Os demais ficam colados atrás.
  const EPS = CONFIG.FOLLOW_GAP;
  for (let i = 1; i < order.length; i++) {
    const A = order[i - 1], B = order[i];
    if (A.pit || B.pit) continue;
    if (B.dist <= A.dist - EPS) continue;
    const cooldown = onCooldown(A, B);
    const attacking = B.boostUntil > T;
    const natural = T - state.lastNaturalPass >= CONFIG.NATURAL_PASS_GAP;
    if (!cooldown && (attacking || natural)) {
      if (B.dist > A.dist && !attacking) state.lastNaturalPass = T;
      continue;
    }
    B.dist = A.dist - EPS;
  }

  // --- nova ordem (sempre pela distância real percorrida)
  const newOrder = cars.slice().sort((a, b) => b.dist - a.dist);
  detectOvertakes(order, newOrder);
  state.order = newOrder;
  newOrder.forEach((c, i) => (c.pos = i));

  // saídas de box (precisa da nova ordem para dizer a posição)
  for (const c of cars) {
    if (c.pitJustExited) {
      c.pitJustExited = false;
      pushTicker("pit", "BOXES:", `#${c.num} ${c.code} volta à pista em P${c.pos + 1} com pneus ${TYRES[c.tyre].name}S`);
    }
  }

  // --- anúncios de volta
  const leader = newOrder[0];
  const lap = currentLap();
  if (lap === CONFIG.TOTAL_LAPS && state.lastLapAnnounced < lap && state.phase === "race") {
    state.lastLapAnnounced = lap;
    pushTicker("info", "ÚLTIMA VOLTA!", `#${leader.num} ${leader.name} lidera em Interlagos`);
  }

  if (state.phase === "race" && leader.dist >= CONFIG.TOTAL_LAPS) finishRace();
}

function handleTrackEvents(c) {
  const p = c.prevDist, d = c.dist, T = state.simTime;

  // linha de chegada => volta completa
  if (crossed(p, d, 0)) {
    const lapsDone = Math.floor(d);
    if (c.lapStart !== null && lapsDone >= 1) {
      const lapTime = (T - c.lapStart) * SCALE;
      // ignora voltas inválidas (ex.: passagem dupla pela linha durante o pit stop)
      if (!c.pitThisLap && lapTime > CONFIG.REAL_LAP_SECONDS * 0.85) {
        if (lapTime < c.best) c.best = lapTime;
        if (lapTime < state.fastest.time) {
          state.fastest = { time: lapTime, car: c };
          pushTicker("fastest", "VOLTA MAIS RÁPIDA:", `#${c.num} ${c.code} — ${fmtLap(lapTime)}`);
        }
      }
    }
    c.lapStart = T;
    c.pitThisLap = !!c.pit;
    // decide se vai parar nesta volta: pneu gasto, ou ainda não usou 2 compostos perto do fim
    const age = tyreAge(c);
    const mustStop = c.usedTyres.size < 2 && lapsDone >= CONFIG.TOTAL_LAPS - 6;
    if (state.phase === "race" && !c.pit && !c.pitPlanned &&
        lapsDone >= 3 && lapsDone <= CONFIG.TOTAL_LAPS - 3 &&
        (age >= c.tyreLife || mustStop) && state.pitsActive < (mustStop ? 3 : 2)) {
      c.pitPlanned = true;
      state.pitsActive++;
    }
  }

  // entrada dos boxes
  if (c.pitPlanned && !c.pit && crossed(p, d, TRACK.pitIn)) {
    c.pitPlanned = false;
    c.pitCount++;
    c.pit = { stopped: false, stopUntil: 0 };
    c.pitThisLap = true;
    c.boostUntil = 0;
    c.row.classList.add("pitting");
    c.g.classList.add("inpit");
    pushTicker("pit", "BOXES:", `#${c.num} ${c.code} vai para os boxes`);
  }

  if (c.pit) {
    // parada no box
    if (!c.pit.stopped && crossed(p, d, TRACK.pitStop)) {
      c.pit.stopped = true;
      c.pit.stopUntil = T + CONFIG.PIT_STOP_SECONDS;
      c.dist = Math.floor(d - TRACK.pitStop) + TRACK.pitStop + 1e-6;
      setTyre(c, chooseNextTyre(c), c.dist);
    }
    // saída
    if (c.pit.stopped && crossed(p, c.dist, TRACK.pitOut)) {
      c.pit = null;
      state.pitsActive = Math.max(0, state.pitsActive - 1);
      c.row.classList.remove("pitting");
      c.g.classList.remove("inpit");
      c.pitJustExited = true;
    }
  }
}

function onCooldown(ahead, behind) {
  return state.pairs.has(`${ahead.id}-${behind.id}`);
}

function detectOvertakes(oldOrder, newOrder) {
  const T = state.simTime;
  let changed = false;
  for (let i = 0; i < newOrder.length; i++) {
    if (newOrder[i] !== oldOrder[i]) { changed = true; break; }
  }
  if (!changed) return;

  const oldPos = new Map();
  oldOrder.forEach((c, i) => oldPos.set(c, i));
  newOrder.forEach((c, newP) => {
    const oldP = oldPos.get(c);
    if (newP === oldP) return;
    c.chgDir = newP < oldP ? 1 : -1;
    c.chgUntil = T + 3;
    if (newP < oldP) {
      // quem ele passou: estava à frente antes e agora está atrás
      for (let k = newP + 1; k < newOrder.length; k++) {
        const d = newOrder[k];
        if (oldPos.get(d) < oldP) {
          // registra o par (quem passou fica à frente durante o cooldown)
          state.pairs.delete(`${d.id}-${c.id}`);
          state.pairs.set(`${c.id}-${d.id}`, { ahead: c, behind: d, t: T });
          if (!c.pit && !d.pit && c.dist > 0) {
            const where = regionAt(frac(c.dist));
            const lead = newP === 0 ? " e assume a liderança!" : "";
            pushTicker("overtake", "ULTRAPASSAGEM!", `#${c.num} ${c.code} passa #${d.num} ${d.code} ${where}${lead}`);
            c.gainFlash = true;
            c.boostUntil = 0; // cada ataque vale uma ultrapassagem
          }
        }
      }
    }
  });
}

function currentLap() {
  const l = state.order.length ? Math.floor(state.order[0].dist) + 1 : 1;
  return clamp(l, 1, CONFIG.TOTAL_LAPS);
}

// ------------------------- FIM DE CORRIDA -----------------------------
function finishRace() {
  state.phase = "flag";
  state.phaseUntil = state.realTime + CONFIG.FLAG_SECONDS;
  state.podium = state.order.slice(0, 3);
  const w = state.podium[0];
  pushTicker("info", "BANDEIRA QUADRICULADA!", `#${w.num} ${w.name} vence o GP de São Paulo!`);
  $("flagOverlay").classList.remove("hidden");
}

function showPodium() {
  state.phase = "podium";
  state.phaseUntil = state.realTime + CONFIG.PODIUM_SECONDS;
  $("flagOverlay").classList.add("hidden");
  const slots = { p1: state.podium[0], p2: state.podium[1], p3: state.podium[2] };
  for (const cls in slots) {
    const c = slots[cls];
    const el = document.querySelector(`#podiumOverlay .${cls} .driver`);
    el.style.setProperty("--tc", c.color);
    el.innerHTML = `
      <div class="pnum">#${c.num} · ${c.code}</div>
      <div class="pname">${c.name}</div>
      <div class="pteam">${logoHTML(c.team)}<span>${c.teamName}</span></div>`;
  }
  $("podiumOverlay").classList.remove("hidden");
}

// ------------------------- PNEUS --------------------------------------
function setTyre(c, compound, startDist) {
  const t = TYRES[compound];
  c.tyre = compound;
  c.tyreStartDist = startDist;
  c.tyreLife = Math.round(rand(t.life[0], t.life[1]));
  c.usedTyres.add(compound);
}

function tyrePace(c) {
  const t = TYRES[c.tyre];
  const age = tyreAge(c);
  return t.pace - TYRE_WEAR * Math.min(1, age / c.tyreLife);
}

function tyreAge(c) {
  return Math.max(0, Math.floor(c.dist - c.tyreStartDist));
}

function chooseNextTyre(c) {
  const remaining = CONFIG.TOTAL_LAPS - Math.floor(c.dist);
  const all = Object.keys(TYRES);
  // compostos que aguentam até o fim; entre eles, prefere um ainda não usado
  let opts = all.filter((k) => TYRES[k].life[0] >= remaining);
  if (!opts.length) opts = ["H", "M"];
  let pool = opts.filter((k) => !c.usedTyres.has(k));
  if (!pool.length) pool = all.filter((k) => !c.usedTyres.has(k));
  if (!pool.length) pool = opts;
  return pool[Math.floor(Math.random() * pool.length)];
}

function tyreSVG(compound) {
  const t = TYRES[compound];
  return `<svg class="tyre-ico" viewBox="0 0 40 40" style="color:${t.color}" aria-label="Pneu ${t.name}"><use href="#tyreSym"/><text x="20" y="21">${compound}</text></svg>`;
}

// ------------------------- LOGOS DAS EQUIPES ---------------------------
function logoHTML(teamIdx) {
  const t = TEAMS[teamIdx];
  if (t.logoSrc) return `<span class="tlogo img${t.emblem ? " mono" : ""}" data-team="${teamIdx}"><img src="${t.logoSrc}" alt="${t.name}"></span>`;
  return `<span class="tlogo" data-team="${teamIdx}" style="background:${t.color};color:${textColorFor(t.color)}">${t.short}</span>`;
}

// Se existir assets/logos/<logo>.(png|svg|webp), troca o selo pela imagem
function loadTeamLogos() {
  TEAMS.forEach((t, i) => {
    const exts = ["webp", "png", "svg"];
    const tryNext = (k) => {
      if (k >= exts.length) return;
      const img = new Image();
      img.onload = () => {
        t.logoSrc = img.src;
        document.querySelectorAll(`.tlogo[data-team="${i}"]`).forEach((el) => {
          el.classList.add("img");
          if (t.emblem) el.classList.add("mono");
          el.removeAttribute("style");
          el.innerHTML = `<img src="${img.src}" alt="${t.name}">`;
        });
      };
      img.onerror = () => tryNext(k + 1);
      img.src = `assets/logos/${t.logo}.${exts[k]}`;
    };
    tryNext(0);
  });
}

// ------------------------- ABAS (CLASSIFICAÇÃO / PNEUS) ----------------
const tabs = { current: "class", until: 0 };
function setTab(name) {
  tabs.current = name;
  tabs.until = state.realTime + (name === "class" ? CONFIG.TAB_ROTATE[0] : CONFIG.TAB_ROTATE[1]);
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  $("viewClass").classList.toggle("hidden", name !== "class");
  $("viewTyres").classList.toggle("hidden", name !== "tyres");
  if (name === "class") applyOrder(state.order, true);
  else renderTyres(true);
}
function updateTabs() {
  if (state.realTime >= tabs.until) setTab(tabs.current === "class" ? "tyres" : "class");
}

let lastTyreRender = 0;
let tyreOrder = [];
function renderTyres(force) {
  const now = state.realTime;
  if (!force && now - lastTyreRender < 0.5) return;
  lastTyreRender = now;
  const o = state.order;
  let changed = tyreOrder.length !== o.length;
  if (!changed) for (let i = 0; i < o.length; i++) if (o[i] !== tyreOrder[i]) { changed = true; break; }
  if (changed) {
    const box = $("tyreRows");
    o.forEach((c) => box.appendChild(c.trow));
    tyreOrder = o.slice();
  }
  o.forEach((c, i) => {
    const tc = c.tcache;
    if (tc.pos !== i) { c.tel.pos.textContent = i + 1; tc.pos = i; c.trow.classList.toggle("leader", i === 0); }
    if (tc.tyre !== c.tyre) {
      c.tel.cell.innerHTML = tyreSVG(c.tyre);
      c.tel.name.textContent = TYRES[c.tyre].name;
      c.tel.name.style.color = TYRES[c.tyre].color;
      tc.tyre = c.tyre;
    }
    const age = tyreAge(c);
    if (age !== tc.age) { c.tel.age.textContent = age; tc.age = age; }
    c.trow.classList.toggle("pitting", !!c.pit);
  });
}

// ------------------------- CONTAGEM REGRESSIVA / LARGADA --------------
const countdownCache = { lights: -1, text: "" };

function startCountdown() {
  resetRace();
  state.phase = "countdown";
  state.phaseStart = state.realTime;
  state.startHideAt = 0;
  countdownCache.lights = -1; countdownCache.text = "";
  $("startOverlay").classList.remove("hidden", "go");
  updateCountdown();
}

function updateCountdown() {
  const N = CONFIG.COUNTDOWN_SECONDS;
  const e = state.realTime - state.phaseStart;
  if (e < N) {
    // acende uma luz por segundo (proporcional se a contagem não for de 5 s)
    const lightsOn = Math.min(5, Math.floor((e / N) * 5) + 1);
    setCountdown(lightsOn, String(N - Math.floor(e)));
    return;
  }
  // luzes apagam => largada!
  setCountdown(0, "LARGADA!");
  $("startOverlay").classList.add("go");
  state.phase = "race";
  state.startHideAt = state.realTime + 1.3;
  pushTicker("info", "LARGADA!", "Luzes apagadas em Interlagos — começa o Grande Prêmio de São Paulo!");
}

function setCountdown(lightsOn, text) {
  if (lightsOn !== countdownCache.lights) {
    document.querySelectorAll("#startOverlay .light").forEach((l, i) => l.classList.toggle("on", i < lightsOn));
    countdownCache.lights = lightsOn;
  }
  if (text !== countdownCache.text) {
    $("startCount").textContent = text;
    countdownCache.text = text;
  }
}

// ------------------------- RENDERIZAÇÃO -------------------------------
let lastOrderApply = 0;
let displayedOrder = [];

function applyOrder(order, instant) {
  const rowsEl = $("rows");
  const rows = order.map((c) => c.row);
  if (instant) {
    rows.forEach((r) => { r.style.transition = "none"; r.style.transform = ""; rowsEl.appendChild(r); });
    displayedOrder = order.slice();
    order.forEach((c, i) => (c.el.pos.textContent = i + 1));
    return;
  }
  // FLIP — First
  const first = rows.map((r) => r.getBoundingClientRect().top);
  // limpa transforms em andamento e reordena
  rows.forEach((r) => { r.style.transition = "none"; r.style.transform = ""; });
  rows.forEach((r) => rowsEl.appendChild(r));
  // Last + Invert
  rows.forEach((r, i) => {
    const delta = first[i] - r.getBoundingClientRect().top;
    if (Math.abs(delta) > 0.5) r.style.transform = `translateY(${delta}px)`;
  });
  void rowsEl.offsetHeight; // força reflow
  // Play
  rows.forEach((r) => {
    if (r.style.transform) {
      r.style.transition = "transform 480ms cubic-bezier(.2,.8,.2,1)";
      r.style.transform = "";
    }
  });
  order.forEach((c, i) => {
    c.el.pos.textContent = i + 1;
    if (c.gainFlash) {
      c.gainFlash = false;
      c.row.classList.remove("gain");
      void c.row.offsetWidth;
      c.row.classList.add("gain");
    }
  });
  displayedOrder = order.slice();
}

function orderChanged() {
  const o = state.order;
  if (displayedOrder.length !== o.length) return true;
  for (let i = 0; i < o.length; i++) if (o[i] !== displayedOrder[i]) return true;
  return false;
}

let lastTableText = 0;
function renderTable(now) {
  if (orderChanged() && now - lastOrderApply > 120) {
    lastOrderApply = now;
    applyOrder(state.order, false);
  }
  if (now - lastTableText < 200) return;
  lastTableText = now;

  const o = state.order;
  const leader = o[0];
  const T = state.simTime;
  const drsEnabled = currentLap() >= 3;
  o.forEach((c, i) => {
    const cache = c.cache;
    const gapSec = (leader.dist - c.dist) * CONFIG.REAL_LAP_SECONDS;
    const lapsBehind = Math.floor(leader.dist - c.dist);
    const gapTxt = i === 0 ? "LÍDER"
      : lapsBehind >= 1 ? `+${lapsBehind} VOLTA${lapsBehind > 1 ? "S" : ""}`
      : (gapSec >= 60 ? `+${fmtLap(gapSec)}` : `+${gapSec.toFixed(3)}`);
    if (gapTxt !== cache.gap) { c.el.gap.textContent = gapTxt; cache.gap = gapTxt; }

    const isLeader = i === 0;
    if (isLeader !== cache.leader) { c.row.classList.toggle("leader", isLeader); cache.leader = isLeader; }

    const fl = state.fastest.car === c;
    if (fl !== cache.fl) { c.el.fl.classList.toggle("on", fl); cache.fl = fl; }

    const ahead = o[i - 1];
    const drs = drsEnabled && i > 0 && !c.pit && !ahead.pit && (ahead.dist - c.dist) * CONFIG.REAL_LAP_SECONDS < 1.0;
    if (drs !== cache.drs) { c.el.drs.classList.toggle("on", drs); cache.drs = drs; }

    const pit = !!c.pit;
    if (pit !== cache.pit) { c.el.pit.classList.toggle("on", pit); cache.pit = pit; }

    const chg = c.chgUntil > T ? c.chgDir : 0;
    if (chg !== cache.chg) {
      c.el.chg.className = "chg" + (chg > 0 ? " up" : chg < 0 ? " down" : "");
      if (chg) c.el.chg.textContent = chg > 0 ? "▲" : "▼";
      cache.chg = chg;
    }
  });
}

let mapLeader = null;
function renderMap() {
  for (const c of state.cars) {
    const f = frac(c.dist);
    const off = c.pit ? pitOffsetAt(f) : 0;
    const p = pointAt(f, off);
    c.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  }
  const leader = state.order[0];
  if (leader !== mapLeader) {
    if (mapLeader) mapLeader.g.classList.remove("leader");
    leader.g.classList.add("leader");
    $("carLayer").appendChild(leader.g); // líder desenhado por cima
    mapLeader = leader;
  }
}

let lastHud = 0;
const hudCache = { lap: -1, clock: "" };
function renderHud(now) {
  if (now - lastHud < 250) return;
  lastHud = now;
  const lap = currentLap();
  if (lap !== hudCache.lap) { $("lapNow").textContent = lap; hudCache.lap = lap; }
  const clock = fmtClock(state.simTime); // relógio em segundos reais
  if (clock !== hudCache.clock) { $("raceClock").textContent = clock; hudCache.clock = clock; }
}

// temperaturas fictícias variando levemente
const temps = { track: rand(42, 47), air: rand(24, 27), next: 0 };
function updateTemps(now) {
  if (now < temps.next) return;
  temps.next = now + 2500;
  temps.track = clamp(temps.track + rand(-0.15, 0.15), 40, 50);
  temps.air = clamp(temps.air + rand(-0.08, 0.08), 22, 30);
  $("trackTemp").textContent = `${temps.track.toFixed(1)}°C`;
  $("airTemp").textContent = `${temps.air.toFixed(1)}°C`;
}

// ------------------------- FAIXA DE EVENTOS (RODAPÉ) ------------------
const ticker = { x: 0, items: [], viewW: 0, el: null, vp: null };

function tickerInit() {
  ticker.el = $("tickerTrack");
  ticker.vp = document.querySelector(".ticker-viewport");
  ticker.viewW = ticker.vp.clientWidth;
  ticker.x = ticker.viewW;
}

function tickerReset() {
  ticker.el.textContent = "";
  ticker.items.length = 0;
  ticker.x = ticker.viewW;
}

function tickerContentWidth() {
  let w = 0;
  for (const it of ticker.items) w += it.w;
  return w;
}

function pushTicker(type, title, text) {
  const total = tickerContentWidth();
  const backlog = ticker.x + total - ticker.viewW;
  const pending = ticker.items.filter((it) => !it.spacer && it.start > ticker.viewW).length;
  // evita acumular: mensagens de ultrapassagem são descartadas se a fila estiver cheia
  if (type === "overtake" && pending >= CONFIG.MAX_TICKER) return;
  if (pending >= CONFIG.MAX_TICKER * 2) return;

  if (backlog < 0) {
    const sp = document.createElement("span");
    sp.className = "tick spacer";
    sp.style.width = `${-backlog}px`;
    sp.style.padding = "0";
    ticker.el.appendChild(sp);
    ticker.items.push({ el: sp, w: -backlog, spacer: true, start: 0 });
  }
  const el = document.createElement("span");
  el.className = `tick ${type}`;
  const b = document.createElement("b");
  b.textContent = title;
  el.appendChild(b);
  el.appendChild(document.createTextNode(text));
  ticker.el.appendChild(el);
  ticker.items.push({ el, w: el.offsetWidth, spacer: false, start: 0 });
}

function updateTicker(dt) {
  const total = tickerContentWidth();
  const backlog = Math.max(0, ticker.x + total - ticker.viewW);
  const speed = ticker.viewW * CONFIG.TICKER_SPEED * (1 + Math.min(3, backlog / ticker.viewW));
  ticker.x -= speed * dt;
  // remove itens que já saíram pela esquerda
  while (ticker.items.length && ticker.x + ticker.items[0].w < 0) {
    const it = ticker.items.shift();
    ticker.x += it.w;
    it.el.remove();
  }
  if (!ticker.items.length) ticker.x = Math.min(ticker.x, ticker.viewW);
  let acc = ticker.x;
  for (const it of ticker.items) { it.start = acc; acc += it.w; }
  ticker.el.style.transform = `translate3d(${ticker.x.toFixed(1)}px,0,0)`;
}

// ------------------------- TELA CHEIA ---------------------------------
function toggleFullscreen() {
  const el = document.documentElement;
  const isFs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!isFs) {
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(el)).catch(() => {});
  } else {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) exit.call(document);
  }
}

// ------------------------- LOOP PRINCIPAL -----------------------------
let lastTs = null;
function frame(ts) {
  if (lastTs === null) lastTs = ts;
  const dtReal = Math.min(0.1, (ts - lastTs) / 1000);
  lastTs = ts;
  state.realTime += dtReal;

  if (state.phase === "race" || state.phase === "flag") {
    step(dtReal * CONFIG.SIM_SPEED);
    renderMap();
    if (tabs.current === "class") renderTable(ts); else renderTyres(false);
    renderHud(ts);
    if (state.phase === "flag" && state.realTime >= state.phaseUntil) showPodium();
  } else if (state.phase === "podium") {
    const left = Math.max(0, Math.ceil(state.phaseUntil - state.realTime));
    $("podiumCount").textContent = left;
    if (state.realTime >= state.phaseUntil) {
      $("podiumOverlay").classList.add("hidden");
      startCountdown();
    }
  } else if (state.phase === "countdown") {
    renderMap();
    if (tabs.current === "class") renderTable(ts); else renderTyres(false);
    renderHud(ts);
    updateCountdown();
  }
  if (state.startHideAt && state.realTime >= state.startHideAt) {
    state.startHideAt = 0;
    $("startOverlay").classList.add("hidden");
  }
  updateTabs();
  updateTicker(dtReal);
  updateTemps(ts);
  requestAnimationFrame(frame);
}

// ------------------------- INICIALIZAÇÃO ------------------------------
function init() {
  $("lapTotal").textContent = CONFIG.TOTAL_LAPS;
  $("startLaps").textContent = CONFIG.TOTAL_LAPS;
  buildTrack();
  createCars();
  tickerInit();
  loadTeamLogos();
  document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  startCountdown();
  setTab("class");
  renderMap();
  $("fsBtn").addEventListener("click", toggleFullscreen);
  // iPhone não suporta tela cheia: esconde o botão
  const de = document.documentElement;
  if (!de.requestFullscreen && !de.webkitRequestFullscreen) $("fsBtn").style.display = "none";
  document.addEventListener("keydown", (e) => {
    if (e.key === "f" || e.key === "F") toggleFullscreen();
  });
  window.addEventListener("resize", () => {
    ticker.viewW = ticker.vp.clientWidth;
    for (const it of ticker.items) if (!it.spacer) it.w = it.el.offsetWidth;
    applyOrder(state.order, true);
  });
  requestAnimationFrame(frame);
}

document.addEventListener("DOMContentLoaded", init);

// exposto para depuração/verificação
window.__sim = { state, CONFIG, TRACK };
