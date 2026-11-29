import { PhotonDisk } from "./photon-disk";

const PRIMARY = 2 / 3;
const SECONDARY = 1 / 3;
const ETA = PRIMARY * SECONDARY;
const START = 0.092;
const END = 1 / 6;
const MERGER = 15;
const UNIT = 0.031;
const GRAVITY = 0.00115;
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

// Circular, nonspinning 1PN TaylorT2 in G=c=M=1, x=(MΩ)^(2/3).
const timeLeft = (x: number) => 5 / (256 * ETA * x ** 4) * (1 + (743 / 252 + 11 * ETA / 3) * x);
const phase = (x: number) => -(1 + (3715 / 1008 + 55 * ETA / 12) * x) / (32 * ETA * x ** 2.5);
const START_TIME = timeLeft(START);
const END_TIME = timeLeft(END);
const START_PHASE = phase(START);

// Numerical-relativity fits for nonspinning progenitors (Barausse et al. 2012, Rezzolla et al. 2008).
const BINDING_ENERGY = 1 - Math.sqrt(8 / 9);
const REMNANT_MASS = 1 - (BINDING_ENERGY * ETA + 4 * ETA ** 2 * (4 * 0.04827 - BINDING_ENERGY));
const REMNANT_SPIN = ETA * (2 * Math.sqrt(3) - 3.51712 * ETA + 2.5763 * ETA ** 2);
// Fundamental Kerr (2,2) mode fit, Berti et al. 2006.
const ANGULAR_FREQUENCY = (1.5251 - 1.1568 * (1 - REMNANT_SPIN) ** 0.1292) / REMNANT_MASS;
const QUALITY = 0.7 + 1.4187 * (1 - REMNANT_SPIN) ** -0.499;

interface Body { x: number; y: number; mass: number; light: number }

function bodies(elapsed: number): Body[] {
  if (elapsed >= MERGER) return [{ x: 0, y: 0, mass: REMNANT_MASS, light: 1 }];

  const remaining = START_TIME + (END_TIME - START_TIME) * elapsed / MERGER;
  let low = START, high = END;
  for (let i = 0; i < 20; i++) {
    const x = (low + high) / 2;
    if (timeLeft(x) > remaining) low = x;
    else high = x;
  }
  const x = (low + high) / 2;
  const angle = phase(x) - START_PHASE;
  const separation = UNIT * (1 / x - 1 + ETA / 3);
  // shortcut: Blend through the plunge at the end of the PN orbit, use an NR-calibrated waveform for a resolved merger.
  const blend = smooth((elapsed - (MERGER - 0.65)) / 0.65);
  const dx = separation * Math.cos(angle) * (1 - blend);
  const dy = separation * Math.sin(angle) * (1 - blend);
  return [
    { x: -SECONDARY * dx, y: -SECONDARY * dy, mass: PRIMARY, light: 1 - blend },
    { x: PRIMARY * dx, y: PRIMARY * dy, mass: SECONDARY, light: 1 - blend },
    { x: 0, y: 0, mass: REMNANT_MASS, light: blend },
  ];
}

export class BinaryBlackHole {
  private field = bodies(0);
  private disk?: PhotonDisk;

  advance(elapsed: number) {
    this.field = bodies(elapsed);
  }

  kick(star: { x: number; y: number; vx: number; vy: number }, dt: number) {
    for (const body of this.field) {
      const x = star.x - body.x, y = star.y - body.y;
      const softening = 2 * UNIT * body.mass;
      const impulse = -GRAVITY * body.mass * body.light * dt / (x * x + y * y + softening ** 2) ** 1.5;
      star.vx += x * impulse;
      star.vy += y * impulse;
    }
  }

  draw(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, size: number, elapsed: number) {
    const visibility = smooth(elapsed / 2.6) * (1 - smooth((elapsed - 16) / 2));
    if (visibility <= 0) return;

    const disk = this.disk ??= new PhotonDisk();
    const ringTime = Math.max(0, elapsed - MERGER) * 45;
    const phase = ANGULAR_FREQUENCY * ringTime;
    const ringing = Math.exp(-phase / (2 * QUALITY)) * Math.sin(phase);
    ctx.save();
    for (const body of bodies(elapsed)) {
      if (body.light <= 0) continue;
      const x = cx + body.x * scale, y = cy + body.y * scale;
      const shadow = size * body.mass * (1 + 0.07 * ringing);
      ctx.globalAlpha = visibility * body.light;
      ctx.fillStyle = "#050407";
      ctx.beginPath();
      ctx.arc(x, y, shadow, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 96; i++) {
        const radius = 6.2 + (i % 12) * 0.35;
        const azimuth = i * 2.399963 + elapsed * 50 / (body.mass * radius ** 1.5);
        disk.particle(ctx, x, y, shadow, radius, azimuth, visibility * body.light * (0.8 + 0.15 * ringing));
      }
    }
    ctx.restore();
  }
}
