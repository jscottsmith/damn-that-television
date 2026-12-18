import { type Canvas, type Pointer } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const BACKGROUND = '#252f3d';
const COLORS = [
  '#d16060',
  '#edb07b',
  '#7bc4a2',
  '#343a5b',
  '#9b7bad',
  '#a05065',
];
const ELASTICITY = 0.05;
const DAMPING = 0.4;
const MASS = 10;
const MOUSE_STRENGTH = 1;
const WAVE_COUNT = 4;

let mouseRadius = 200;

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function cycle(value: number, total: number) {
  return ((value % total) + total) % total;
}

class SimPoint {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  delta(point: SimPoint): [number, number] {
    return [this.x - point.x, this.y - point.y];
  }

  distance(point: { x: number; y: number }) {
    const dx = point.x - this.x;
    const dy = point.y - this.y;
    return Math.hypot(dx, dy);
  }
}

class SpringPoint extends SimPoint {
  ox: number;
  oy: number;
  vx = 0;
  vy = 0;
  fx = 0;
  fy = 0;
  isFixed: boolean;
  mass: number;
  elasticity: number;
  damping: number;
  attractors: SpringPoint[] = [];

  constructor({
    x,
    y,
    isFixed = false,
    mass = MASS,
    elasticity = ELASTICITY,
    damping = DAMPING,
  }: {
    x: number;
    y: number;
    isFixed?: boolean;
    mass?: number;
    elasticity?: number;
    damping?: number;
  }) {
    super(x, y);
    this.ox = x;
    this.oy = y;
    this.isFixed = isFixed;
    this.mass = mass;
    this.elasticity = elasticity;
    this.damping = damping;
  }

  addAttractor(point: SpringPoint) {
    this.attractors.push(point);
  }

  applyForce(x: number, y: number) {
    this.fx += x;
    this.fy += y;
  }

  update = ({ pointer }: Canvas) => {
    if (this.isFixed || !pointer) return;

    const distance = this.distance(pointer.position);
    if (distance < mouseRadius && pointer.lastPosition) {
      const dx = pointer.position.x - pointer.lastPosition.x;
      const dy = pointer.position.y - pointer.lastPosition.y;
      const power = (1 - distance / mouseRadius) * MOUSE_STRENGTH;
      this.applyForce(dx * power, dy * power);
    }

    this.fx += (this.ox - this.x) * this.elasticity;
    this.fy += (this.oy - this.y) * this.elasticity;

    for (const point of this.attractors) {
      this.applyForce(point.x - this.x, point.y - this.y);
    }

    if (this.fx === 0 && this.fy === 0) return;

    this.vx = this.damping * this.vx + this.fx / this.mass;
    this.vy = this.damping * this.vy + this.fy / this.mass;
    this.x += this.vx;
    this.y += this.vy;
    this.fx = 0;
    this.fy = 0;
  };
}

class PolyWave {
  points: SpringPoint[] = [];
  color: string;
  dpr: number;
  elasticity: number;
  damping: number;

  constructor({
    verts,
    color,
    elasticity,
    damping,
    dpr,
  }: {
    verts: Array<{ point: SimPoint; isSpring?: boolean }>;
    color: string;
    elasticity: number;
    damping: number;
    dpr: number;
  }) {
    this.color = color;
    this.dpr = dpr;
    this.elasticity = elasticity;
    this.damping = damping;
    this.construct(verts);
    this.linkNeighbors();
  }

  construct(verts: Array<{ point: SimPoint; isSpring?: boolean }>) {
    const resolution = 50;

    for (let index = 0; index < verts.length; index += 1) {
      const from = verts[index];
      const to = verts[index + 1];
      if (!from || !to) continue;

      const [dx, dy] = to.point.delta(from.point);
      const count = Math.max(
        1,
        Math.round(from.point.distance(to.point) / resolution),
      );
      const offX = dx / count;
      const offY = dy / count;

      if (from.isSpring) {
        for (let step = 1; step <= count; step += 1) {
          this.points.push(
            new SpringPoint({
              x: from.point.x + offX * step,
              y: from.point.y + offY * step,
              elasticity: this.elasticity,
              damping: this.damping,
              isFixed: step === count,
            }),
          );
        }
      } else {
        this.points.push(
          new SpringPoint({
            x: to.point.x,
            y: to.point.y,
            isFixed: true,
          }),
        );
      }
    }
  }

  linkNeighbors() {
    this.points.forEach((point, index) => {
      if (point.isFixed) return;
      const previous =
        this.points[index - 1] ?? this.points[this.points.length - 1];
      const next = this.points[index + 1] ?? this.points[0];
      if (previous) point.addAttractor(previous);
      if (next) point.addAttractor(next);
    });
  }

  draw = ({ ctx }: Canvas) => {
    ctx.beginPath();
    for (const point of this.points) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.lineWidth = 2 * this.dpr;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  update = (canvas: Canvas) => {
    for (const point of this.points) point.update(canvas);
  };
}

class Cursor {
  radius: number;
  lineWidth: number;

  constructor(dpr: number) {
    this.radius = 10 * dpr;
    this.lineWidth = 2 * dpr;
  }

  draw = ({ ctx, pointer }: Canvas) => {
    if (!pointer) return;
    ctx.strokeStyle = '#7bc4a2';
    ctx.lineWidth = this.lineWidth;
    ctx.beginPath();
    ctx.arc(
      pointer.position.x,
      pointer.position.y,
      this.radius,
      0,
      Math.PI * 2,
    );
    ctx.closePath();
    ctx.stroke();
  };
}

type WaveEntity = {
  draw?: (canvas: Canvas) => void;
  update?: (canvas: Canvas) => void;
};

class WavesSketch {
  entities: WaveEntity[] = [];
  width = 0;
  height = 0;
  interacted = false;

  noteInteraction = () => {
    this.interacted = true;
  };

  setup = (canvas: Canvas) => {
    window.addEventListener('mousemove', this.noteInteraction);
    window.addEventListener('touchstart', this.noteInteraction);
    this.rebuild(canvas);
  };

  resize = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  draw = (canvas: Canvas) => {
    const { ctx, bounds } = canvas;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    for (const entity of this.entities) entity.draw?.(canvas);
  };

  update = (canvas: Canvas) => {
    for (const entity of this.entities) entity.update?.(canvas);
    if (!this.interacted) this.playDemo(canvas);
  };

  destroy = () => {
    window.removeEventListener('mousemove', this.noteInteraction);
    window.removeEventListener('touchstart', this.noteInteraction);
  };

  playDemo({ pointer, tick, bounds }: Canvas) {
    if (!pointer) return;
    this.shiftPointer(
      pointer,
      bounds.w / 2,
      bounds.h / 2 + Math.cos(-tick / 20) * (bounds.h / 4),
    );
  }

  shiftPointer(pointer: Pointer, x: number, y: number) {
    if (!pointer.lastPosition) {
      pointer.lastPosition = pointer.position.clone();
    } else {
      pointer.lastPosition.moveTo(pointer.position.x, pointer.position.y);
    }
    pointer.position.moveTo(x, y);
  }

  rebuild(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;

    this.width = w;
    this.height = h;
    mouseRadius = 200 * canvas.dpr;

    const surface = new SimPoint(0, h / 2);
    const surfaceEnd = new SimPoint(w, h / 2);
    const bottomRight = new SimPoint(w, h);
    const bottomLeft = new SimPoint(0, h);
    const verts = [
      { point: surface, isSpring: true },
      { point: surfaceEnd },
      { point: bottomRight },
      { point: bottomLeft },
      { point: surface },
    ];

    this.entities = [
      ...Array.from({ length: WAVE_COUNT }, (_, index) => {
        return new PolyWave({
          verts,
          elasticity: randomFloat(0.1, 0.2),
          damping: randomFloat(0.88, 0.9),
          color: COLORS[cycle(index, COLORS.length)] ?? COLORS[0],
          dpr: canvas.dpr,
        });
      }),
      new Cursor(canvas.dpr),
    ];
  }
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new WavesSketch()];
}
