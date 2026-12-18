import { type Canvas } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const BACKGROUND = '#19141b';
const MOUSE_STRENGTH = 20;
const ORB_COUNT = 4;

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function lerp(start: number, end: number, amount: number) {
  return (1 - amount) * start + amount * end;
}

class OrbSpring {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx = 0;
  vy = 0;
  fx = 0;
  fy = 0;
  mass: number;
  elasticity: number;
  damping: number;

  constructor({
    x,
    y,
    mass,
    elasticity,
    damping,
  }: {
    x: number;
    y: number;
    mass: number;
    elasticity: number;
    damping: number;
  }) {
    this.x = x;
    this.y = y;
    this.ox = x;
    this.oy = y;
    this.mass = mass;
    this.elasticity = elasticity;
    this.damping = damping;
  }

  applyForce(x: number, y: number) {
    this.fx += x;
    this.fy += y;
  }

  update() {
    this.fx += (this.ox - this.x) * this.elasticity;
    this.fy += (this.oy - this.y) * this.elasticity;

    if (this.fx === 0 && this.fy === 0) return;

    const ax = this.fx / this.mass;
    const ay = this.fy / this.mass;
    this.vx = this.damping * this.vx + ax;
    this.vy = this.damping * this.vy + ay;
    this.x += this.vx;
    this.y += this.vy;
    this.fx = 0;
    this.fy = 0;
  }
}

class ControlPoint {
  x: number;
  y: number;
  originX: number;
  originY: number;
  start = randomFloat(1, 10000);
  speedX = randomFloat(0, 2);
  speedY = randomFloat(0, 1);
  maxMoveX: number;
  maxMoveY: number;

  constructor(x: number, y: number, maxMoveX: number, maxMoveY: number) {
    this.x = x;
    this.y = y;
    this.originX = x;
    this.originY = y;
    this.maxMoveX = maxMoveX;
    this.maxMoveY = maxMoveY;
  }

  update(tick: number) {
    const sin = (tick + this.start) * 0.01;
    this.x = this.originX + Math.sin(sin * this.speedX) * this.maxMoveX;
    this.y = this.originY + Math.sin(sin * this.speedY) * this.maxMoveY;
  }
}

class WaveLine {
  points: ControlPoint[] = [];

  constructor(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    resolution: number,
    maxMoveX: number,
    maxMoveY: number,
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.hypot(dx, dy);
    const count = Math.max(1, Math.round(distance / resolution));
    const offX = dx / count;
    const offY = dy / count;

    for (let index = 0; index <= count; index += 1) {
      this.points.push(
        new ControlPoint(
          x1 + offX * index,
          y1 + offY * index,
          maxMoveX,
          maxMoveY,
        ),
      );
    }
  }

  draw(ctx: CanvasRenderingContext2D, destination: WaveLine, amount: number) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(105, ${255 * amount + 70}, 200, 1)`;

    for (let index = 0; index < this.points.length - 1; index += 1) {
      const a1 = this.points[index];
      const a2 = this.points[index + 1];
      const b1 = destination.points[index];
      const b2 = destination.points[index + 1];
      if (!a1 || !a2 || !b1 || !b2) continue;

      const l1 = {
        x: lerp(a1.x, b1.x, amount),
        y: lerp(a1.y, b1.y, amount),
      };
      const l2 = {
        x: lerp(a2.x, b2.x, amount),
        y: lerp(a2.y, b2.y, amount),
      };
      const cpx = (l1.x + l2.x) * 0.5;
      const cpy = (l1.y + l2.y) * 0.5;

      if (index === 0) {
        ctx.moveTo(l1.x, l1.y);
      } else if (index === this.points.length - 2) {
        ctx.quadraticCurveTo(l1.x, l1.y, l2.x, l2.y);
      } else {
        ctx.quadraticCurveTo(l1.x, l1.y, cpx, cpy);
      }
    }

    ctx.stroke();
  }
}

class NeonOrb {
  radius: number;
  mass: number;
  spring: OrbSpring;
  top: WaveLine;
  bottom: WaveLine;
  lineCount: number;
  buffer: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  demoTick = 0;

  constructor(radius: number, mass: number, dpr: number) {
    this.radius = radius;
    this.mass = mass;
    this.spring = new OrbSpring({
      x: 0,
      y: 0,
      mass,
      elasticity: 0.95,
      damping: 0.95,
    });

    const diameter = radius * 2;
    const resolution = diameter / 4;
    const maxMoveY = diameter / 3;
    const maxMoveX = diameter / 10;
    this.lineCount = diameter / 8;
    this.top = new WaveLine(
      -maxMoveX,
      -maxMoveY,
      diameter + maxMoveX,
      -maxMoveY,
      resolution,
      maxMoveX,
      maxMoveY,
    );
    this.bottom = new WaveLine(
      -maxMoveX,
      diameter + maxMoveY,
      diameter + maxMoveX,
      diameter + maxMoveY,
      resolution,
      maxMoveX,
      maxMoveY,
    );

    this.buffer = document.createElement('canvas');
    this.buffer.width = Math.max(1, Math.ceil(diameter));
    this.buffer.height = Math.max(1, Math.ceil(diameter));
    const context = this.buffer.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2d context is unavailable');
    }
    this.context = context;
    this.context.lineWidth = 2 * dpr;
  }

  push(x: number, y: number) {
    this.spring.applyForce(x, y);
  }

  step(dpr: number) {
    this.demoTick += 1;
    if (this.demoTick <= 200) {
      this.push((200 - this.demoTick) * dpr, 0);
    }
    this.spring.update();
  }

  draw(ctx: CanvasRenderingContext2D, cx: number, cy: number, tick: number) {
    const { context, radius } = this;
    const diameter = radius * 2;

    context.globalAlpha = 0.1;
    context.fillStyle = BACKGROUND;
    context.fillRect(0, 0, diameter, diameter);
    context.globalAlpha = 1;

    for (let line = 0; line <= this.lineCount; line += 1) {
      this.top.draw(context, this.bottom, line / this.lineCount);
    }

    for (let index = 0; index < this.top.points.length; index += 1) {
      this.top.points[index]?.update(tick);
      this.bottom.points[index]?.update(tick);
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + this.spring.x, cy + this.spring.y, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      this.buffer,
      cx + this.spring.x - radius,
      cy + this.spring.y - radius,
      diameter,
      diameter,
    );
    ctx.restore();
  }
}

class NeonOrbsSketch {
  orbs: NeonOrb[] = [];
  width = 0;
  height = 0;

  setup = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  resize = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  draw = ({ ctx, bounds, tick, pointer, dpr }: Canvas) => {
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, bounds.w, bounds.h);

    const cx = bounds.w / 2;
    const cy = bounds.h / 2;
    for (const orb of this.orbs) {
      orb.draw(ctx, cx, cy, tick);
    }

    if (!pointer || !pointer.lastPosition) return;
    ctx.beginPath();
    ctx.arc(pointer.position.x, pointer.position.y, 10 * dpr, 0, Math.PI * 2);
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  };

  update = (canvas: Canvas) => {
    const pointer = canvas.pointer;
    let dx = 0;
    let dy = 0;
    if (pointer && pointer.lastPosition) {
      dx = (pointer.position.x - pointer.lastPosition.x) * MOUSE_STRENGTH;
      dy = (pointer.position.y - pointer.lastPosition.y) * MOUSE_STRENGTH;
    }

    for (const orb of this.orbs) {
      if (dx !== 0 || dy !== 0) orb.push(dx, dy);
      orb.step(canvas.dpr);
    }
  };

  rebuild(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;

    this.width = w;
    this.height = h;
    const unit = Math.min(w, h) * 0.1;
    this.orbs = Array.from({ length: ORB_COUNT }, (_, index) => {
      const place = ORB_COUNT - index;
      return new NeonOrb(place * unit, 100 + 50 * place, canvas.dpr);
    });
  }
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new NeonOrbsSketch()];
}
