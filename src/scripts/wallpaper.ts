// 배경화면: 글 사이 연결 그래프가 천천히 돌고 숨 쉰다.
// 탐색기에서 파일 위에 올리면(shell:hover-node) 그 글과 이웃이 빛난다.
// 설정: 배경화면 graph | gradient | solid, 움직임 줄이기, 강조색·테마를 따라 색이 바뀐다.
import type { GraphData, GraphNode } from "../lib/graph";
import { loadWallpaperGraph } from "./wallpaper-graph";
import { BlackHole, blackHoleTime, type BlackHoleOptions } from "./black-hole";
import { getSettings, onSettings, reducedMotion, resolvedTheme, type Theme } from "./settings";

type RGB = [number, number, number];
const VIOLET: RGB = [168, 120, 255];
const WHITE: RGB = [255, 255, 255];
const STAR_TYPES: Record<GraphNode["kind"], { color: RGB; size: number; brightness: number; halo: number }> = {
  post: { color: [226, 238, 255], size: 1, brightness: 0.8, halo: 0.75 },
  project: { color: [255, 237, 190], size: 1.48, brightness: 1.35, halo: 1.55 },
  tag: { color: [166, 224, 213], size: 0.68, brightness: 0.44, halo: 0.38 },
  twinkle: { color: [225, 208, 255], size: 1.08, brightness: 0.93, halo: 1 },
};
// A simplified main sequence, from cool M stars to hot A stars.
const SPECTRAL_SIZES = [0.68, 0.84, 1, 1.23, 1.49]; // M, K, G, F, A
const THEME_STARS: Record<Exclude<Theme, "system">, RGB[]> = {
  dark: [[255, 151, 133], [255, 193, 138], [255, 230, 171], [255, 245, 224], [217, 232, 255]],
  light: [[172, 67, 53], [157, 83, 40], [145, 110, 30], [105, 93, 71], [46, 75, 146]],
  contrast: [[255, 167, 157], [255, 198, 116], [255, 231, 147], [255, 255, 255], [162, 207, 255]],
};
const LIGHT_LINE: RGB = [68, 81, 116];

const DEFAULT_STYLE = {
  radius: 0.4, dot: 2, degree: 1.3, dotAlpha: 1, pulse: 0.18,
  edgeAlpha: 1, edgeWidth: 1, minWeight: 0, tilt: 0.35, depth: 1, spin: 0.012,
  starlight: false, starGlow: 0, lineGlow: 0, tiltOffset: 0, tiltSpeed: 0.07,
  alwaysRotate: false, peripheralBlur: 0, swingSpeed: 0, yaw: 0,
  orbitSpeed: 0, binaryOrbit: false,
};

const WIRE_STYLE = {
  ...DEFAULT_STYLE, radius: 0.44, dot: 0.95, degree: 0.18, dotAlpha: 0.8,
  pulse: 0, edgeAlpha: 1.15, edgeWidth: 0.48, minWeight: 0.18,
  tilt: 0.06, depth: 0.3, spin: 0.005,
};

const STAR_WIRE_STYLE = {
  ...WIRE_STYLE, starlight: true, dotAlpha: 2.1, dot: 1.15, pulse: 0.025,
  edgeAlpha: 1.65, edgeWidth: 0.56, tilt: 0.27, depth: 0.95, spin: 0.019,
  tiltOffset: 0.25, starGlow: 6, lineGlow: 2,
};

const STAR_GLOW_STYLE = {
  ...STAR_WIRE_STYLE, dotAlpha: 2.6, starGlow: 11, edgeAlpha: 0.95, edgeWidth: 0.48,
  lineGlow: 1, minWeight: 0.26, pulse: 0.045, spin: 0.043,
  tiltOffset: 0.29, tilt: 0.42, tiltSpeed: 0.16, depth: 1.22,
  alwaysRotate: true, peripheralBlur: 1,
};

const NIGHT_SKY_STYLE = {
  ...STAR_GLOW_STYLE, spin: 0.033, swingSpeed: 0.13, yaw: 0.29, tilt: 0.32, tiltSpeed: 0.11,
};

const ORBIT_STYLE = {
  ...NIGHT_SKY_STYLE, spin: 0.014, swingSpeed: 0.085, yaw: 0.12, tilt: 0.15, tiltSpeed: 0.085,
  orbitSpeed: 0.095, starGlow: 6, peripheralBlur: 0, edgeAlpha: 0.38, minWeight: 0.35,
  alwaysRotate: false,
};

const PREVIEW_STYLES = import.meta.env.DEV ? [
  {
    ...STAR_WIRE_STYLE, id: "star-chart", label: "별자리",
  },
  {
    ...STAR_WIRE_STYLE, id: "star-depth", label: "깊은 별자리",
    tilt: 0.38, tiltOffset: 0.47, depth: 1.5, spin: 0.015,
    dotAlpha: 2.2, starGlow: 5, edgeAlpha: 1.35,
  },
  {
    ...STAR_GLOW_STYLE, id: "star-glow", label: "별빛",
  },
  {
    ...NIGHT_SKY_STYLE, id: "night-sky", label: "밤하늘",
  },
  {
    ...ORBIT_STYLE, id: "night-orbit", label: "밤하늘 · 공전", alwaysRotate: true,
  },
  {
    ...NIGHT_SKY_STYLE, id: "night-binary", label: "밤하늘 · 쌍성",
    binaryOrbit: true, starGlow: 6, peripheralBlur: 0, edgeAlpha: 0.38, minWeight: 0.35,
  },
  {
    ...STAR_WIRE_STYLE, id: "star-lines", label: "은빛 연결선",
    edgeAlpha: 2.3, edgeWidth: 0.66, lineGlow: 4, starGlow: 5,
    tiltOffset: 0.3, spin: 0.022,
  },
  { ...WIRE_STYLE, id: "wire", label: "기존 와이어프레임" },
] : [];

function cssColor(name: string): RGB {
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) ?? ["220", "0", "201"];
  probe.remove();
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

function tintStar(color: RGB, accent: RGB): RGB {
  const mix = (channel: number, index: number) => Math.round(channel * 0.76 + accent[index] * 0.24);
  return [mix(color[0], 0), mix(color[1], 1), mix(color[2], 2)];
}

interface P { x: number; y: number; z: number; deg: number; phase: number; glow: number }

function eccentricAnomaly(mean: number, eccentricity: number) {
  const angle = mean % (2 * Math.PI);
  let anomaly = angle;
  for (let i = 0; i < 4; i++) {
    anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - angle) / (1 - eccentricity * Math.cos(anomaly));
  }
  return anomaly;
}

// 그래프는 글 수만큼 커지므로 페이지에 넣지 않고 /wallpaper-graph.json 하나를 받아 캐시한다.
type StarPosition = (id: string, x: number, y: number) => void;
let wallpaperReady: ReturnType<typeof loadWallpaper> | undefined;

export function initWallpaper() {
  return wallpaperReady ??= loadWallpaper();
}

export async function triggerBlackHole(options: BlackHoleOptions | null = {}) {
  const wallpaper = await initWallpaper();
  return wallpaper?.play(options) ?? false;
}

async function loadWallpaper() {
  const canvas = document.getElementById("wallpaper") as HTMLCanvasElement | null;
  if (!canvas) return;
  let graph: GraphData;
  try {
    graph = await loadWallpaperGraph();
  } catch {
    return;
  }
  return start(canvas, graph);
}

function start(canvas: HTMLCanvasElement, graph: GraphData) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !graph.nodes?.length) return;

  const requested = import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get("wallpaper-preview")
    : null;
  const preview = requested !== null
    ? document.querySelector<HTMLSelectElement>("#wallpaper-preview select")
    : null;
  let style = ORBIT_STYLE;
  if (preview) {
    const selected = PREVIEW_STYLES.find(({ id }) => id === requested) ?? PREVIEW_STYLES[0];
    style = selected;
    for (const { id, label } of PREVIEW_STYLES) {
      preview.add(new Option(label, id, false, id === selected.id));
    }
    preview.closest("label")!.hidden = false;
    preview.addEventListener("change", () => {
      style = PREVIEW_STYLES[preview.selectedIndex];
      const url = new URL(window.location.href);
      url.searchParams.set("wallpaper-preview", preview.value);
      history.replaceState(history.state, "", url);
      run();
    });
  }

  const pts = layoutGraph(graph);
  const spectralTypes = graph.nodes.map(({ kind }, i) => {
    const degree = pts[i].deg;
    return kind === "project" ? (degree >= 7 ? 4 : 3)
      : kind === "tag" ? (degree >= 2 ? 1 : 0)
      : degree >= 4 || kind === "twinkle" ? 2 : 1;
  });
  const neighbors = graph.nodes.map(() => new Set<number>());
  for (const [a, b] of graph.edges) {
    neighbors[a].add(b);
    neighbors[b].add(a);
  }
  const anchorIndex = graph.nodes.reduce((best, node, i) =>
    node.kind === "project" && (best < 0 || neighbors[i].size > neighbors[best].size) ? i : best, -1);
  const anchor = pts[anchorIndex];
  const satellites = new Map<number, { radius: number; phase: number; eccentricity: number }>();
  let companion = -1;
  if (anchor) {
    const nearby = [...neighbors[anchorIndex]].map((i) => {
      const dx = pts[i].x - anchor.x, dy = pts[i].y - anchor.y;
      return { i, distance: Math.hypot(dx, dy), phase: Math.atan2(dy, dx) };
    });
    nearby.sort((a, b) => a.distance - b.distance);
    companion = (nearby.find(({ i }) => graph.nodes[i].kind !== "tag") ?? nearby[0])?.i ?? -1;
    nearby.slice(0, 5).forEach(({ i, distance, phase }, rank) => {
      satellites.set(i, { radius: Math.min(0.32, 0.1 + rank * 0.046 + distance * 0.08), phase, eccentricity: 0.12 + rank * 0.075 });
    });
  }
  const binaryAngle = companion < 0 ? 0 : Math.atan2(pts[companion].y - anchor.y, pts[companion].x - anchor.x);
  const indexOf = new Map(graph.nodes.map((n, i) => [n.id, i]));
  let focus = -1;
  window.addEventListener("shell:hover-node", (e) => {
    const id = (e as CustomEvent<string | null>).detail;
    focus = id ? (indexOf.get(id) ?? -1) : -1;
    if (still() && enabled) settleGlow();
  });

  let reduced = reducedMotion();
  let playback: { started: number; options: BlackHoleOptions } | undefined;
  let blackHole: BlackHole | undefined;
  let constellation: { source: number; stars: Set<number>; position: StarPosition; started: number } | undefined;
  const still = () => reduced && !style.alwaysRotate && !playback;
  let enabled = Boolean(preview) || getSettings().wallpaper === "graph";
  let ACCENT = cssColor("--accent");
  let ACCENT2 = cssColor("--accent-2");
  let theme = resolvedTheme();
  let starPalette = THEME_STARS[theme].map((color) => tintStar(color, ACCENT));
  let w = 0, h = 0, cx = 0, cy = 0, radius = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // 데스크톱 영역(독·탐색기 제외) 가운데에 놓는다
    const desk = document.getElementById("desktop")?.getBoundingClientRect();
    cx = desk ? desk.left + desk.width / 2 : w / 2;
    cy = desk ? desk.top + desk.height / 2 : h / 2;
    radius = Math.min(desk?.width ?? w, desk?.height ?? h) * style.radius;
    if (still() && (enabled || constellation)) draw(lastT);
  };
  window.addEventListener("resize", resize);

  let lastT = 0;
  const projected = pts.map(() => ({ x: 0, y: 0, s: 1, z: 0, opacity: 1 }));

  function draw(t: number, blackHoleTime?: number) {
    lastT = t;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);
    const scale = Math.max(1, radius);
    let holeCenter: { x: number; y: number } | undefined;

    const spin = style.swingSpeed
      ? Math.sin(t * style.swingSpeed) * style.spin / style.swingSpeed
      : t * style.spin;
    const tilt = style.tiltOffset + style.tilt * Math.sin(t * style.tiltSpeed);
    const yaw = style.yaw * Math.sin(t * 0.083 + 0.45);
    const breath = style.starlight ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.75);
    const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    let binaryX = 0, binaryY = 0, binaryZ = 0;
    if (style.binaryOrbit && companion >= 0) {
      // 케플러 방정식으로 타원 궤도에서 가까울 때 빨라지는 운동을 구한다.
      const eccentricity = 0.42;
      const anomaly = eccentricAnomaly(t * 2 * Math.PI / 48 + 1.2, eccentricity);
      const x = 0.3 * (Math.cos(anomaly) - eccentricity);
      const y = 0.3 * Math.sqrt(1 - eccentricity ** 2) * Math.sin(anomaly);
      binaryX = x * Math.cos(binaryAngle) - y * 0.82 * Math.sin(binaryAngle);
      binaryY = x * Math.sin(binaryAngle) + y * 0.82 * Math.cos(binaryAngle);
      binaryZ = y * Math.sqrt(1 - 0.82 ** 2);
    }

    pts.forEach((p, i) => {
      let { x: px, y: py, z: pz } = p;
      const orbit = style.orbitSpeed ? satellites.get(i) : undefined;
      if (orbit) {
        // Kepler: T ∝ a^(3/2). Focus-centered ellipses all lie in the same inclined plane.
        const mean = orbit.phase + t * style.orbitSpeed * (0.22 / orbit.radius) ** 1.5;
        const anomaly = eccentricAnomaly(mean, orbit.eccentricity);
        const lateral = orbit.radius * Math.sqrt(1 - orbit.eccentricity ** 2) * Math.sin(anomaly);
        px = anchor.x + orbit.radius * (Math.cos(anomaly) - orbit.eccentricity);
        py = anchor.y + lateral * 0.78;
        pz = anchor.z + lateral * 0.62;
      }
      if (style.binaryOrbit && companion >= 0 && (i === anchorIndex || i === companion)) {
        // 질량비 7:3. 두 별은 같은 질량중심을 끼고 반대편에 있다.
        const share = i === anchorIndex ? -0.3 : 0.7;
        px = anchor.x + share * binaryX;
        py = anchor.y + share * binaryY;
        pz = anchor.z + share * binaryZ;
      }
      const x0 = px * cs - py * sn;
      const y0 = px * sn + py * cs;
      const depth = pz * style.depth;
      const y = y0 * ct - depth * st;
      const z0 = y0 * st + depth * ct;
      const x = x0 * cyaw + z0 * syaw;
      const z = z0 * cyaw - x0 * syaw;
      const s = 2.4 / (2.4 + z);
      const point = projected[i];
      point.x = cx + x * radius * s;
      point.y = cy + y * radius * s;
      point.s = s;
      point.z = z;
      point.opacity = 1;
      const target = focus < 0 ? 0 : i === focus ? 1 : neighbors[focus].has(i) ? 0.6 : 0;
      p.glow += (target - p.glow) * 0.12;
    });
    if (constellation) {
      const { stars, position } = constellation;
      for (const i of stars) {
        const point = projected[i];
        position(graph.nodes[i].id, point.x, point.y);
      }
    }
    if (blackHoleTime !== undefined) {
      const simulation = blackHole ??= new BlackHole(projected, cx, cy, scale, playback?.options);
      simulation.advance(blackHoleTime);
      const center = simulation.center(cx, cy, scale, blackHoleTime);
      holeCenter = center;
      projected.forEach((point, i) => {
        point.opacity = simulation.project(point, cx, cy, center, scale, blackHoleTime, i);
      });
    }

    const base = 0.55 + 0.25 * breath;
    const progress = constellation ? Math.min(1, (performance.now() - constellation.started) / 700) : 0;
    const reveal = constellation && reduced ? 1 : progress * progress * (3 - 2 * progress);
    const shimmer = constellation ? 0.5 + 0.5 * Math.sin(t * 0.65) : 0;
    const exploredLabels: { text: string; x: number; y: number; radius: number }[] = [];
    for (const [a, b, wgt] of graph.edges) {
      const pa = projected[a], pb = projected[b];
      const opacity = Math.min(pa.opacity, pb.opacity);
      if (opacity <= 0) continue;
      const lit = Math.max(pts[a].glow, pts[b].glow) * (focus === a || focus === b ? 1 : 0.3);
      const connected = constellation && (
        a === constellation.source && constellation.stars.has(b) ||
        b === constellation.source && constellation.stars.has(a)
      );
      const normallyVisible = wgt >= style.minWeight || lit > 0.05;
      if (!normallyVisible && (!connected || !reveal)) continue;
      const col = style.starlight ? (theme === "light" ? LIGHT_LINE : WHITE) : lit > 0.05 ? ACCENT : ACCENT2;
      const depthAlpha = style.starlight ? (pa.s + pb.s) / 2 : 1;
      const tagAlpha = graph.nodes[b].kind === "tag" ? 0.5 : 1;
      const normalAlpha = (0.07 + 0.22 * wgt) * base * style.edgeAlpha * depthAlpha * tagAlpha + lit * 0.5;
      const brighterAlpha = Math.min(1, normalAlpha + 0.31 + 0.05 * shimmer);
      const restingAlpha = normallyVisible ? Math.min(1, normalAlpha) : 0;
      const alpha = (connected ? restingAlpha + (brighterAlpha - restingAlpha) * reveal : restingAlpha) * opacity;
      ctx!.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
      ctx!.lineWidth = (0.6 + wgt * 1.2) * style.edgeWidth + lit + (connected ? 0.45 * reveal : 0);
      if (style.lineGlow) {
        ctx!.shadowColor = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
        ctx!.shadowBlur = style.lineGlow * dpr;
      }
      ctx!.beginPath();
      ctx!.moveTo(pa.x, pa.y);
      ctx!.lineTo(pb.x, pb.y);
      ctx!.stroke();
    }
    ctx!.shadowBlur = 0;

    graph.nodes.forEach((n, i) => {
      const p = pts[i], q = projected[i];
      if (q.opacity <= 0) return;
      const star = STAR_TYPES[n.kind];
      const spectral = style.orbitSpeed ? spectralTypes[i] : undefined;
      const pulse = 1 + style.pulse * Math.sin(t * 0.9 + p.phase);
      const size = spectral === undefined ? (style.dot + Math.sqrt(p.deg) * style.degree) * star.size : style.dot * SPECTRAL_SIZES[spectral];
      const highlighted = constellation && (i === constellation.source || constellation.stars.has(i));
      const emphasis = highlighted ? reveal : 0;
      const radiusFactor = 1 + 1.6 * emphasis;
      const r = size * q.s * pulse * (1 + p.glow * 0.8) * radiusFactor;
      const col = spectral === undefined
        ? (style.starlight || n.kind === "project" || n.kind === "tag" ? tintStar(star.color, ACCENT) : n.kind === "twinkle" ? VIOLET : ACCENT)
        : starPalette[spectral];
      const light = (0.28 + 0.2 * breath) * q.s * style.dotAlpha * star.brightness + p.glow * 0.6;
      const alpha = Math.min(1, light * (1 + emphasis)) * q.opacity;
      const dotColor = `${col[0]},${col[1]},${col[2]}`;
      if (emphasis > 0) {
        const outer = r + 13 + 2 * shimmer;
        const halo = ctx!.createRadialGradient(q.x, q.y, r * 0.45, q.x, q.y, outer);
        halo.addColorStop(0, `rgba(${dotColor},${(0.23 + 0.05 * shimmer) * emphasis})`);
        halo.addColorStop(1, `rgba(${dotColor},0)`);
        ctx!.fillStyle = halo;
        ctx!.fillRect(q.x - outer, q.y - outer, outer * 2, outer * 2);
        exploredLabels.push({ text: n.kind === "tag" ? "#" + n.title : n.title, x: q.x, y: q.y, radius: r });
      }
      if (style.starGlow || p.glow > 0.05) {
        ctx!.shadowColor = `rgba(${dotColor},${style.starGlow ? alpha : p.glow * q.opacity})`;
        ctx!.shadowBlur = style.starGlow * star.halo * q.s * dpr * (theme === "light" ? 0.48 : 1) + 18 * p.glow;
      }
      // 멀리 돌아간 점만 바깥 30% 구간에서 서서히 초점이 흐려진다.
      const blur = style.peripheralBlur && Math.min(1, Math.max(0, q.z * 2.4))
        * Math.max(0, (Math.hypot(p.x, p.y) - 0.7) / 0.3) * (1 - p.glow);
      const softRadius = r * (1 + 0.8 * blur);
      if (blur > 0.01) {
        const gradient = ctx!.createRadialGradient(q.x, q.y, r * (1 - 0.65 * blur), q.x, q.y, softRadius);
        gradient.addColorStop(0, `rgba(${dotColor},${alpha * (1 - 0.38 * blur)})`);
        gradient.addColorStop(1, `rgba(${dotColor},0)`);
        ctx!.fillStyle = gradient;
      } else {
        ctx!.fillStyle = `rgba(${dotColor},${alpha})`;
      }
      ctx!.beginPath();
      ctx!.arc(q.x, q.y, softRadius, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.shadowBlur = 0;
      if (!highlighted && p.glow > 0.4 && i === focus) {
        ctx!.font = "500 12px Pretendard Variable, system-ui, sans-serif";
        const labelColor = theme === "light" ? "20,22,28" : "237,237,237";
        ctx!.fillStyle = `rgba(${labelColor},${p.glow * 0.9 * q.opacity})`;
        ctx!.fillText(n.title, q.x + r + 6, q.y + 4);
      }
    });
    if (exploredLabels.length) drawConstellationLabels(ctx!, exploredLabels, w, theme === "light", reveal);
    if (blackHoleTime !== undefined && holeCenter) {
      blackHole?.draw(ctx!, projected, holeCenter, Math.max(8, radius * 0.095), scale, blackHoleTime);
    }
  }

  // 움직임을 줄였을 때: 강조 변화만 몇 프레임 그려서 멈춘다
  function settleGlow(frames = 24) {
    if (frames <= 0 || !still() || !enabled) return;
    draw(lastT);
    requestAnimationFrame(() => settleGlow(frames - 1));
  }

  let raf = 0;
  const start = performance.now();
  const frame = (now: number) => {
    const skyTime = reduced && !style.alwaysRotate ? lastT : (now - start) / 1000;
    const scene = playback && blackHoleTime(Math.max(0, (now - playback.started) / 1000), playback.options);
    if (playback && scene === undefined) {
      playback = undefined;
      blackHole = undefined;
      run(false);
      if (enabled && !still()) draw(skyTime);
      return;
    }
    draw(skyTime, scene);
    raf = requestAnimationFrame(frame); // 탭이 숨겨지면 브라우저가 알아서 멈춘다
  };
  const run = (resizeCanvas = true) => {
    cancelAnimationFrame(raf);
    canvas.toggleAttribute("data-black-hole", Boolean(playback));
    if (!enabled && !playback && !constellation) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    if (resizeCanvas) resize();
    else if (still()) draw(lastT);
    if (!still()) raf = requestAnimationFrame(frame);
  };
  onSettings((s) => {
    reduced = reducedMotion(s);
    enabled = Boolean(preview) || s.wallpaper === "graph";
    ACCENT = cssColor("--accent");
    ACCENT2 = cssColor("--accent-2");
    theme = resolvedTheme(s);
    starPalette = THEME_STARS[theme].map((color) => tintStar(color, ACCENT));
    run();
  });
  run();
  return {
    play(options: BlackHoleOptions | null) {
      if (options && constellation) return false;
      playback = options ? { started: performance.now(), options } : undefined;
      blackHole = undefined;
      run(!enabled || !w);
      return true;
    },
    explore(id: string, ids: string[], position: StarPosition) {
      const source = indexOf.get(id);
      if (source === undefined) return;
      const stars = new Set(ids.flatMap((id) => {
        const index = indexOf.get(id);
        return index === undefined ? [] : [index];
      }));
      constellation = { source, stars, position, started: performance.now() };
      playback = undefined;
      blackHole = undefined;
      run(false);
      if (!still()) draw(lastT);
      return () => {
        constellation = undefined;
        run(false);
      };
    },
  };
}

function drawConstellationLabels(
  ctx: CanvasRenderingContext2D,
  labels: { text: string; x: number; y: number; radius: number }[],
  width: number,
  light: boolean,
  opacity: number,
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.font = "500 11px Pretendard Variable, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = light ? "rgba(250,251,253,0.85)" : "rgba(12,12,18,0.85)";
  ctx.fillStyle = light ? "#303746" : "#e4e3ee";
  const placed: { left: number; right: number; y: number }[] = [];
  for (const label of labels) {
    const gap = label.radius + 6;
    const textWidth = Math.min(180, ctx.measureText(label.text).width);
    const right = Math.min(width - textWidth - 6, label.x + gap);
    const left = Math.max(6, label.x - gap - textWidth);
    const candidates = [
      { left: right, y: label.y },
      { left, y: label.y },
      { left: right, y: label.y + 15 },
      { left, y: label.y - 15 },
    ];
    const position = candidates.find(({ left, y }) => !placed.some((box) =>
      Math.abs(box.y - y) < 13 && left < box.right + 4 && left + textWidth + 4 > box.left)) ?? candidates[0];
    ctx.strokeText(label.text, position.left, position.y, textWidth);
    ctx.fillText(label.text, position.left, position.y, textWidth);
    placed.push({ ...position, right: position.left + textWidth });
  }
  ctx.restore();
}

// 작은 그래프라 시작할 때 힘 기반 배치를 한 번 돌린다. 결과는 [-1, 1] 범위.
function layoutGraph(graph: GraphData): P[] {
  const n = graph.nodes.length;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts: P[] = graph.nodes.map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: Math.cos(a) * 0.6, y: Math.sin(a) * 0.6, z: (rand() - 0.5) * 0.8, deg: 0, phase: rand() * 6.28, glow: 0 };
  });
  for (const [a, b] of graph.edges) {
    pts[a].deg++;
    pts[b].deg++;
  }
  for (let it = 0; it < 400; it++) {
    const cool = 1 - it / 400;
    const fx = new Float64Array(n), fy = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d2 = dx * dx + dy * dy + 0.01;
        const f = 0.02 / d2;
        fx[i] += dx * f; fy[i] += dy * f;
        fx[j] -= dx * f; fy[j] -= dy * f;
      }
    }
    for (const [a, b, wgt] of graph.edges) {
      const dx = pts[b].x - pts[a].x, dy = pts[b].y - pts[a].y;
      const f = 0.05 * (0.5 + wgt);
      fx[a] += dx * f; fy[a] += dy * f;
      fx[b] -= dx * f; fy[b] -= dy * f;
    }
    for (let i = 0; i < n; i++) {
      fx[i] -= pts[i].x * 0.02;
      fy[i] -= pts[i].y * 0.02;
      pts[i].x += Math.max(-0.05, Math.min(0.05, fx[i])) * cool;
      pts[i].y += Math.max(-0.05, Math.min(0.05, fy[i])) * cool;
    }
  }
  const maxR = Math.max(...pts.map((p) => Math.hypot(p.x, p.y)), 0.001);
  for (const p of pts) {
    p.x /= maxR;
    p.y /= maxR;
  }
  return pts;
}
