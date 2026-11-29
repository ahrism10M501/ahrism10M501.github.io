const TAU = 2 * Math.PI;
const CRITICAL_IMPACT = Math.sqrt(27);
const INCLINATION = 75 * Math.PI / 180;
const SIN_I = Math.sin(INCLINATION);
const COS_I = Math.cos(INCLINATION);
const RADIAL_BINS = 25;
const ANGLE_BINS = 56;
const INNER_RADIUS = 3.2;
const OUTER_RADIUS = 15;

interface ImagePoint { x: number; y: number; brightness: number; error: number }
interface RayCell { direct?: ImagePoint; lensed?: ImagePoint }

// Luminet (1979): Schwarzschild null geodesics in GM/c² units, u'' = 3u² − u.
function trace(x: number, y: number) {
  const impact = Math.hypot(x, y);
  const screenY = y / impact;
  let crossing = Math.atan2(COS_I, -screenY * SIN_I);
  let order = 0;
  let u = 0;
  let slope = 1 / impact;
  const step = 0.025;
  for (let angle = step; angle < 2 * TAU; angle += step) {
    slope += (3 * u * u - u) * step / 2;
    const next = u + slope * step;
    if (crossing <= angle) {
      const hit = u + (next - u) * (1 - (angle - crossing) / step);
      const radius = 1 / hit;
      if (radius >= INNER_RADIUS && radius < OUTER_RADIUS) {
        const dx = x / impact * Math.sin(crossing);
        const dy = screenY * COS_I * Math.sin(crossing) - SIN_I * Math.cos(crossing);
        return { radius, azimuth: Math.atan2(dy, dx), indirect: order > 0 };
      }
      crossing += Math.PI;
      order++;
    }
    if (next >= 0.5 || next <= 0) return;
    slope += (3 * next * next - next) * step / 2;
    u = next;
  }
}

const fraction = (x: number) => x - Math.floor(x);
const radialCell = (radius: number) => (radius - INNER_RADIUS) / (OUTER_RADIUS - INNER_RADIUS) * RADIAL_BINS;
const angleCell = (azimuth: number) => fraction(azimuth / TAU) * ANGLE_BINS;

export class PhotonDisk {
  private readonly cells: RayCell[] = Array.from({ length: RADIAL_BINS * ANGLE_BINS }, () => ({}));

  constructor() {
    for (let row = 0; row < 154; row++) {
      for (let col = 0; col < 154; col++) {
        const x = (col - 76.5) * 0.22;
        const y = (row - 76.5) * 0.22;
        const hit = trace(x, y);
        if (!hit) continue;
        const band = radialCell(hit.radius);
        const sector = angleCell(hit.azimuth);
        const cell = this.cells[Math.floor(band) * ANGLE_BINS + Math.floor(sector)];
        const key = hit.indirect ? "lensed" : "direct";
        const error = (fraction(band) - 0.5) ** 2 + (fraction(sector) - 0.5) ** 2;
        if (cell[key] && cell[key].error <= error) continue;
        const shift = hit.radius >= 6
          ? Math.sqrt(1 - 3 / hit.radius) / (1 + x * SIN_I / hit.radius ** 1.5)
          : Math.sqrt(1 - 2 / hit.radius) * Math.min(1, (hit.radius - INNER_RADIUS) / 3.2);
        cell[key] = { x, y, brightness: Math.min(1.35, 2.5 * shift ** 4), error };
      }
    }
  }

  particle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, radius: number, azimuth: number, light: number) {
    const scale = size / CRITICAL_IMPACT;
    const band = radialCell(radius) - 0.5;
    const sector = angleCell(azimuth) - 0.5;
    for (const key of ["direct", "lensed"] as const) {
      let x = 0, y = 0, brightness = 0, weight = 0;
      for (let dr = 0; dr <= 1; dr++) {
        const row = Math.floor(band) + dr;
        if (row < 0 || row >= RADIAL_BINS) continue;
        for (let da = 0; da <= 1; da++) {
          const col = (Math.floor(sector) + da + ANGLE_BINS) % ANGLE_BINS;
          const ray = this.cells[row * ANGLE_BINS + col][key];
          if (!ray) continue;
          const w = (1 - Math.abs(dr - fraction(band))) * (1 - Math.abs(da - fraction(sector)));
          x += ray.x * w;
          y += ray.y * w;
          brightness += ray.brightness * w;
          weight += w;
        }
      }
      if (weight <= 0.015) continue;
      ctx.fillStyle = key === "direct" ? "#ffbd78" : "#ffe4b1";
      ctx.globalAlpha = Math.min(0.92, light * brightness * (key === "direct" ? 1 : 0.72));
      const dot = key === "direct" ? 1.05 : 0.86;
      ctx.fillRect(cx + x / weight * scale - dot / 2, cy - y / weight * scale - dot / 2, dot, dot);
    }
  }
}

// Infalling null ray with subcritical impact parameter b. The path ends at r = 2.
export function capturedPhoton(progress: number, impact: number) {
  const radius = 6 - 4 * progress;
  const step = (6 - radius) / 12;
  let bend = 0;
  for (let i = 0; i < 12; i++) {
    const r = 6 - (i + 0.5) * step;
    bend += step * impact / (r * r * Math.sqrt(1 - impact ** 2 * (1 - 2 / r) / r ** 2));
  }
  return { radius, bend };
}
