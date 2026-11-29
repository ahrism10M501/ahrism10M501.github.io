// 배경화면: 글 사이 연결 그래프가 천천히 돌고 숨 쉰다.
// 탐색기에서 파일 위에 올리면(shell:hover-node) 그 글과 이웃이 빛난다.
// 설정: 배경화면 graph | gradient | solid, 움직임 줄이기, 강조색·테마를 따라 색이 바뀐다.
import type { GraphData } from "../lib/graph";
import { getSettings, onSettings, reducedMotion, resolvedTheme } from "./settings";

type RGB = [number, number, number];
const VIOLET: RGB = [168, 120, 255];

function cssColor(name: string): RGB {
  const probe = document.createElement("span");
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g) ?? ["220", "0", "201"];
  probe.remove();
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

interface P { x: number; y: number; z: number; deg: number; phase: number; glow: number }

// 그래프는 글 수만큼 커지므로 페이지에 넣지 않고 /wallpaper-graph.json 하나를 받아 캐시한다.
export async function initWallpaper() {
  const canvas = document.getElementById("wallpaper") as HTMLCanvasElement | null;
  if (!canvas) return;
  let graph: GraphData;
  try {
    graph = await (await fetch("/wallpaper-graph.json")).json();
  } catch {
    return;
  }
  start(canvas, graph);
}

function start(canvas: HTMLCanvasElement, graph: GraphData) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !graph.nodes?.length) return;

  const pts = layoutGraph(graph);
  const neighbors = graph.nodes.map(() => new Set<number>());
  for (const [a, b] of graph.edges) {
    neighbors[a].add(b);
    neighbors[b].add(a);
  }
  const indexOf = new Map(graph.nodes.map((n, i) => [n.id, i]));
  let focus = -1;
  window.addEventListener("shell:hover-node", (e) => {
    const id = (e as CustomEvent<string | null>).detail;
    focus = id ? (indexOf.get(id) ?? -1) : -1;
    if (reduced && enabled) settleGlow();
  });

  let reduced = reducedMotion();
  let enabled = getSettings().wallpaper === "graph";
  let ACCENT = cssColor("--accent");
  let ACCENT2 = cssColor("--accent-2");
  let LABEL: RGB = resolvedTheme() === "light" ? [20, 22, 28] : [237, 237, 237];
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
    radius = Math.min(desk?.width ?? w, desk?.height ?? h) * 0.4;
    if (reduced && enabled) draw(lastT);
  };
  window.addEventListener("resize", resize);

  let lastT = 0;
  const projected = pts.map(() => ({ x: 0, y: 0, s: 1, z: 0 }));

  function draw(t: number) {
    lastT = t;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);

    const spin = t * 0.012; // 화면 안에서 천천히 회전 (약 9분에 한 바퀴)
    const tilt = 0.35 * Math.sin(t * 0.07); // 앞뒤로 살짝 기울기
    const breath = 0.5 + 0.5 * Math.sin(t * 0.75); // 약 8초 주기
    const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);

    pts.forEach((p, i) => {
      const x = p.x * cs - p.y * sn;
      const y0 = p.x * sn + p.y * cs;
      const y = y0 * ct - p.z * st;
      const z = y0 * st + p.z * ct;
      const s = 2.4 / (2.4 + z);
      projected[i] = { x: cx + x * radius * s, y: cy + y * radius * s, s, z };
      const target = focus < 0 ? 0 : i === focus ? 1 : neighbors[focus].has(i) ? 0.6 : 0;
      p.glow += (target - p.glow) * 0.12;
    });

    const base = 0.55 + 0.25 * breath;
    for (const [a, b, wgt] of graph.edges) {
      const pa = projected[a], pb = projected[b];
      const lit = Math.max(pts[a].glow, pts[b].glow) * (focus === a || focus === b ? 1 : 0.3);
      const col = lit > 0.05 ? ACCENT : ACCENT2;
      const alpha = (0.07 + 0.22 * wgt) * base + lit * 0.5;
      ctx!.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
      ctx!.lineWidth = 0.6 + wgt * 1.2 + lit;
      ctx!.beginPath();
      ctx!.moveTo(pa.x, pa.y);
      ctx!.lineTo(pb.x, pb.y);
      ctx!.stroke();
    }

    graph.nodes.forEach((n, i) => {
      const p = pts[i], q = projected[i];
      const pulse = 1 + 0.18 * Math.sin(t * 0.9 + p.phase);
      const r = (2 + Math.sqrt(p.deg) * 1.3) * q.s * pulse * (1 + p.glow * 0.8);
      const col = n.kind === "twinkle" ? VIOLET : ACCENT;
      const alpha = Math.min(1, (0.28 + 0.2 * breath) * q.s + p.glow * 0.6);
      if (p.glow > 0.05) {
        ctx!.shadowColor = `rgba(${col[0]},${col[1]},${col[2]},${p.glow})`;
        ctx!.shadowBlur = 18 * p.glow;
      }
      ctx!.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
      ctx!.beginPath();
      ctx!.arc(q.x, q.y, r, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.shadowBlur = 0;
      if (p.glow > 0.4 && i === focus) {
        ctx!.font = "500 12px Pretendard Variable, system-ui, sans-serif";
        ctx!.fillStyle = `rgba(${LABEL[0]},${LABEL[1]},${LABEL[2]},${p.glow * 0.9})`;
        ctx!.fillText(n.title, q.x + r + 6, q.y + 4);
      }
    });
  }

  // 움직임을 줄였을 때: 강조 변화만 몇 프레임 그려서 멈춘다
  function settleGlow(frames = 24) {
    if (frames <= 0) return;
    draw(lastT);
    requestAnimationFrame(() => settleGlow(frames - 1));
  }

  let raf = 0;
  const start = performance.now();
  const frame = (now: number) => {
    draw((now - start) / 1000);
    raf = requestAnimationFrame(frame); // 탭이 숨겨지면 브라우저가 알아서 멈춘다
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!enabled) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    resize();
    if (reduced) draw(lastT);
    else raf = requestAnimationFrame(frame);
  };
  onSettings((s) => {
    reduced = reducedMotion(s);
    enabled = s.wallpaper === "graph";
    ACCENT = cssColor("--accent");
    ACCENT2 = cssColor("--accent-2");
    LABEL = resolvedTheme(s) === "light" ? [20, 22, 28] : [237, 237, 237];
    run();
  });
  run();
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
