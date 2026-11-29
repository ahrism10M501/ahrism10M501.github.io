import { capturedPhoton, PhotonDisk } from "./photon-disk";
import { BinaryBlackHole } from "./binary-black-hole";

export const BLACK_HOLE_DURATION = 25;
const FORMATION = 2.6;
const FADE_START = 16;

export interface BlackHoleOptions {
  time?: number;
  binary?: boolean;
  reverse?: boolean;
}

export function blackHoleTime(elapsed: number, { time, reverse }: BlackHoleOptions) {
  const active = time ?? FADE_START - FORMATION;
  const end = FORMATION + active;
  let scene = elapsed;
  if (time !== undefined && elapsed > FORMATION) {
    scene = elapsed < end
      ? FORMATION + (elapsed - FORMATION) * (FADE_START - FORMATION) / active
      : FADE_START + (elapsed - end);
  }
  if (scene >= BLACK_HOLE_DURATION) return undefined;
  return reverse ? BLACK_HOLE_DURATION - scene : scene;
}

const GRAVITY = 0.00115;
const SCHWARZSCHILD_RADIUS = 0.036;
const CAPTURE_RADIUS = 0.048;
const STEP = 1 / 120;

interface Point { x: number; y: number }
interface Star extends Point { vx: number; vy: number; capturedAt?: number }
interface Stream {
  star: number;
  launch: number;
  duration: number;
  angle: number;
  spin: number;
  radius: number;
  lifetime: number;
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export class BlackHole {
  private tick = 0;
  private stars: Star[];
  private readonly streams: Stream[] = [];
  private readonly checkpoints: Star[][] = [];
  private readonly binary?: BinaryBlackHole;
  private disk?: PhotonDisk;

  constructor(points: Point[], cx: number, cy: number, scale: number, private readonly options: BlackHoleOptions = {}) {
    if (options.binary) this.binary = new BinaryBlackHole();
    this.stars = points.map((point, i) => {
      const x = (point.x - cx) / scale;
      const y = (point.y - cy) / scale;
      const r = Math.hypot(x, y);
      const order = i * 0.61803398875 % 1;
      if (options.binary) {
        const angularSpeed = (i % 3 ? 1 : -1) * Math.sqrt(GRAVITY / (r * r + 0.12 ** 2) ** 1.5);
        return { x, y, vx: -y * angularSpeed, vy: x * angularSpeed };
      }
      if (r > 0.14) {
        const launch = 0.18 + 2.7 * r + 0.8 * order;
        const duration = 1.7 + 3.4 * r;
        const direction = Math.atan2(-y, x);
        for (let packet = 0; packet < 6; packet++) {
          const phase = (order + packet * 0.382) % 1;
          const spin = 1.7 + phase * 2.8;
          this.streams.push({
            star: i, launch: launch + packet * 0.19, duration: duration * (0.85 + 0.32 * phase), angle: direction + spin,
            spin, radius: 9.1 + phase * 5.1, lifetime: 4.2 + phase * 2.75,
          });
        }
      }
      if (r <= CAPTURE_RADIUS) return { x, y, vx: 0, vy: 0, capturedAt: 0 };

      const circularSpeed = Math.sqrt(GRAVITY * r) / (r - SCHWARZSCHILD_RADIUS);
      const circular = order >= 0.84 && r > 3 * SCHWARZSCHILD_RADIUS;
      const flyby = order >= 0.64 && !circular;
      const distant = 1 - 0.62 * smooth((r - 0.34) / 0.65);
      const inward = circular ? 0 : distant * (0.014 + 0.052 / (1 + 8 * r * r)) * (flyby ? 1.8 : 1);
      const tangential = distant * circularSpeed * (circular ? 1 : flyby ? 1.25 : 0.24 + 0.32 * order);
      const direction = i % 3 === 0 ? -1 : 1;
      return {
        x, y,
        vx: (-inward * x - direction * tangential * y) / r,
        vy: (-inward * y + direction * tangential * x) / r,
      };
    });
    if (options.reverse) this.checkpoints.push(this.stars.map((star) => ({ ...star })));
  }

  center(cx: number, cy: number, scale: number, elapsed: number) {
    if (this.binary) return { x: cx, y: cy };
    const drift = smooth(elapsed / 4) * (1 - smooth((elapsed - 13) / 5));
    return {
      x: cx + scale * 0.092 * drift * Math.sin(elapsed * 0.38),
      y: cy + scale * 0.056 * drift * Math.sin(elapsed * 0.56),
    };
  }

  advance(elapsed: number) {
    const target = Math.floor(Math.min(elapsed, BLACK_HOLE_DURATION) / STEP);
    if (target < this.tick) {
      const checkpoint = Math.floor(target / 120);
      this.tick = checkpoint * 120;
      this.stars = this.checkpoints[checkpoint].map((star) => ({ ...star }));
    }
    while (this.tick < target) {
      const time = ++this.tick * STEP;
      const fade = 1 - smooth((time - 13) / 5);
      const gravity = GRAVITY * fade;
      this.binary?.advance(time);
      for (const star of this.stars) {
        if (star.capturedAt !== undefined) continue;
        if (this.binary) this.binary.kick(star, STEP * fade);
        else if (gravity > 0) this.kick(star, gravity);
        star.x += star.vx * STEP;
        star.y += star.vy * STEP;
        if (this.binary || gravity <= 0) continue;
        if (Math.hypot(star.x, star.y) <= CAPTURE_RADIUS) star.capturedAt = time;
        else this.kick(star, gravity);
      }
      if (this.options.reverse && this.tick % 120 === 0 && this.tick / 120 === this.checkpoints.length) {
        this.checkpoints.push(this.stars.map((star) => ({ ...star })));
      }
    }
  }

  project(point: Point, cx: number, cy: number, center: Point, scale: number, elapsed: number, index: number) {
    const star = this.stars[index];
    if (star.capturedAt !== undefined && elapsed >= 20) {
      const delay = 4 * (index * 0.61803398875 % 1);
      return smooth(elapsed - 20 - delay);
    }

    // Blend against the live sky so both position and velocity match at the two handoffs.
    const influence = smooth(elapsed / FORMATION) * (1 - smooth((elapsed - 13) / (BLACK_HOLE_DURATION - 13)));
    const drift = 1 - smooth(Math.hypot(star.x, star.y) / 0.8);
    point.x += (cx + (center.x - cx) * drift + star.x * scale - point.x) * influence;
    point.y += (cy + (center.y - cy) * drift + star.y * scale - point.y) * influence;
    return star.capturedAt === undefined ? 1 : 1 - smooth(elapsed / 2.6) * smooth((elapsed - star.capturedAt) / 0.25);
  }

  draw(ctx: CanvasRenderingContext2D, points: Point[], center: Point, size: number, scale: number, elapsed: number) {
    if (this.binary) {
      this.binary.draw(ctx, center.x, center.y, scale, size, elapsed);
      return;
    }
    const visibility = 1 - smooth((elapsed - FADE_START) / 2);
    if (visibility <= 0) return;

    ctx.save();
    for (const stream of this.streams) {
      const age = elapsed - stream.launch - stream.duration;
      if (age >= 0) {
        const progress = age / stream.lifetime;
        const radius = stream.radius + (6 - stream.radius) * clamp(progress) ** 1.35;
        const azimuth = stream.angle + Math.min(age, stream.lifetime) * 36 / ((radius + stream.radius) / 2) ** 1.5;
        if (progress < 1) {
          const disk = this.disk ??= new PhotonDisk();
          disk.particle(ctx, center.x, center.y, size, radius, azimuth, visibility * (0.65 + 0.42 * smooth(progress)));
        } else {
          const plunge = (age - stream.lifetime) / 0.9;
          if (plunge >= 1) continue;
          const ray = capturedPhoton(plunge, 2.5 + stream.spin * 0.52);
          // Show only light that can reach the viewer from the plunging region.
          const disk = this.disk ??= new PhotonDisk();
          disk.particle(ctx, center.x, center.y, size, ray.radius, azimuth + ray.bend, visibility * 0.9 * (1 - smooth(plunge)));
        }
        continue;
      }
      const p = 1 + age / stream.duration;
      if (p <= 0) continue;

      const source = points[stream.star];
      const dx = source.x - center.x;
      const dy = center.y - source.y;
      const startAngle = Math.atan2(dy, dx);
      const offset = stream.angle - stream.spin - startAngle;
      const turn = startAngle + p * p * (stream.spin + Math.atan2(Math.sin(offset), Math.cos(offset)));
      const distance = Math.hypot(dx, dy) * (1 - p) ** 2 + size * stream.radius / Math.sqrt(27) * p;
      const yScale = 1 - 0.74 * smooth((p - 0.44) / 0.56);
      const x = center.x + Math.cos(turn) * distance;
      const y = center.y - Math.sin(turn) * distance * yScale;
      ctx.fillStyle = "#ffd99f";
      ctx.globalAlpha = visibility * 0.72 * smooth(p / 0.12);
      const dot = 0.65 + 0.55 * p;
      ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
    }
    ctx.restore();
  }

  private kick(star: Star, gravity: number) {
    // Paczyński–Wiita: Φ = −GM/(r − rₛ). Half kick for the leapfrog step.
    const r = Math.hypot(star.x, star.y);
    const impulse = -gravity * STEP / (2 * r * (r - SCHWARZSCHILD_RADIUS) ** 2);
    star.vx += star.x * impulse;
    star.vy += star.y * impulse;
  }
}
