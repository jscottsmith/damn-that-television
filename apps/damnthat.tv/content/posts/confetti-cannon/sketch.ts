import { type Canvas } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const DECAY = 4;
const SPREAD = 60;
const GRAVITY = 1200;
const SKY = '#9FF781';
const FIELD = '#F3F781';

function lengthOf(x0: number, y0: number, x1: number, y1: number) {
  return Math.hypot(x1 - x0, y1 - y0);
}

function degrees(x0: number, y0: number, x1: number, y1: number) {
  return (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
}

function random(min: number, max: number) {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  if (Number.isInteger(min) && Number.isInteger(max)) {
    return Math.floor(Math.random() * (high - low + 1)) + low;
  }
  return Math.random() * (high - low) + low;
}

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  d: number;
  d0: number;
  color: string;
  tilt: number;
  tiltAngle: number;
  tiltAngleIncremental: number;
  angle: number;
  age: number;
};

class ConfettiSketch {
  particles: Particle[] = [];
  origin = { x: 0, y: 0 };
  aim = { x: 0, y: 0 };
  dragging = false;
  fired = false;
  width = 0;
  height = 0;
  dpr = 1;

  setup = (canvas: Canvas) => {
    this.bind(canvas);
    window.addEventListener('mousedown', this.onDown);
    window.addEventListener('mouseup', this.onUp);
    window.addEventListener('mousemove', this.onMove);
    window.addEventListener('touchstart', this.onTouchStart);
    window.addEventListener('touchend', this.onUp);
    window.addEventListener('touchmove', this.onTouchMove);
  };

  resize = (canvas: Canvas) => {
    this.bind(canvas);
  };

  destroy = () => {
    window.removeEventListener('mousedown', this.onDown);
    window.removeEventListener('mouseup', this.onUp);
    window.removeEventListener('mousemove', this.onMove);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onUp);
    window.removeEventListener('touchmove', this.onTouchMove);
  };

  draw = ({ ctx, bounds, pointer }: Canvas) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, bounds.h);
    gradient.addColorStop(0, SKY);
    gradient.addColorStop(1, FIELD);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    this.drawTitle(ctx, bounds.w, bounds.h);
    if (this.dragging) {
      this.drawVector(ctx);
      this.drawPower(ctx);
    }
    this.drawConfetti(ctx);
    this.drawPointer(ctx, pointer);
  };

  update = (canvas: Canvas) => {
    if (!this.fired && canvas.bounds.h > 2) {
      this.fired = true;
      this.fire(this.origin.x, this.origin.y, this.aim.x, this.aim.y);
    }

    const dt = Math.min(canvas.deltaTime / 1000 || 1 / 60, 0.05);
    for (const particle of this.particles) {
      particle.age += dt;
      particle.vy += GRAVITY * this.dpr * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      const tiltAngle = 0.0005 * particle.d;
      particle.angle += 0.01;
      particle.tiltAngle += tiltAngle + particle.tiltAngleIncremental;
      particle.tilt =
        Math.sin(particle.tiltAngle - particle.r / 2) * particle.r * 2;
      particle.y += Math.sin(particle.angle + particle.r / 2) * 2;
      particle.x += Math.cos(particle.angle) / 2;
      const t = Math.min(particle.age / DECAY, 1);
      particle.d = particle.d0 * (1 - t ** 4);
    }
    this.particles = this.particles.filter((particle) => particle.age < DECAY);
  };

  onDown = (event: MouseEvent) => {
    const point = this.eventPoint(event.clientX, event.clientY);
    if (!point || !this.contains(point)) return;
    this.origin = point;
    this.aim = point;
    this.dragging = true;
  };

  onMove = (event: MouseEvent) => {
    const point = this.eventPoint(event.clientX, event.clientY);
    if (!point) return;
    this.aim = point;
  };

  onUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    this.fire(this.origin.x, this.origin.y, this.aim.x, this.aim.y);
  };

  onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    const point = this.eventPoint(touch.clientX, touch.clientY);
    if (!point || !this.contains(point)) return;
    event.preventDefault();
    this.origin = point;
    this.aim = point;
    this.dragging = true;
  };

  onTouchMove = (event: TouchEvent) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    event.preventDefault();
    const point = this.eventPoint(touch.clientX, touch.clientY);
    if (point) this.aim = point;
  };

  contains(point: { x: number; y: number }) {
    return (
      point.x >= 0 &&
      point.y >= 0 &&
      point.x <= this.width &&
      point.y <= this.height
    );
  }

  eventPoint(clientX: number, clientY: number) {
    const canvas = this.canvas;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * this.dpr,
      y: (clientY - rect.top) * this.dpr,
    };
  }

  canvas: HTMLCanvasElement | null = null;

  bind(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    this.canvas = canvas.canvas;
    this.dpr = canvas.dpr;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;
    this.width = w;
    this.height = h;
    this.origin = { x: w, y: h * 1.25 };
    this.aim = { x: w, y: h * 2 };
  }

  fire(x0: number, y0: number, x1: number, y1: number) {
    const length = lengthOf(x0, y0, x1, y1);
    const angle = degrees(x0, y0, x1, y1) + 180;
    const amount = length / 5 + 5;
    const velocity = length * 10;
    for (let index = 0; index < amount; index += 1) {
      const speed = random(velocity / 4, velocity);
      const direction =
        (random(angle - SPREAD / 2, angle + SPREAD / 2) * Math.PI) / 180;
      const friction = random(0.1, 0.25);
      const size = random(15, 25) * this.dpr;
      this.particles.push({
        x: x0,
        y: y0,
        vx: Math.cos(direction) * speed * (1 - friction),
        vy: Math.sin(direction) * speed * (1 - friction),
        r: random(4, 6) * this.dpr,
        d: size,
        d0: size,
        color: `rgb(${random(30, 255)}, ${random(30, 230)}, ${random(30, 230)})`,
        tilt: random(10, -10),
        tiltAngle: 0,
        tiltAngleIncremental: random(0.07, 0.05),
        angle,
        age: 0,
      });
    }
  }

  drawTitle(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const size = Math.min(width, height) / 12;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${size}px Futura, sans-serif`;
    ctx.fillText('Confetti Cannon', width / 2, height * 0.48);
    ctx.fillStyle = '#333';
    ctx.font = `400 ${size * 0.38}px Futura, sans-serif`;
    ctx.fillText(
      'click, drag & release',
      width / 2,
      height * 0.48 + size * 0.55,
    );
  }

  drawVector(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = 'pink';
    ctx.lineWidth = 2 * this.dpr;
    ctx.beginPath();
    ctx.moveTo(this.origin.x, this.origin.y);
    ctx.lineTo(this.aim.x, this.aim.y);
    ctx.stroke();
  }

  drawPower(ctx: CanvasRenderingContext2D) {
    const radius =
      (lengthOf(this.origin.x, this.origin.y, this.aim.x, this.aim.y) / 20) *
      this.dpr;
    ctx.beginPath();
    ctx.arc(this.origin.x, this.origin.y, radius, 0, Math.PI * 2);
    ctx.lineWidth = 2 * this.dpr;
    ctx.strokeStyle = '#333';
    ctx.stroke();
  }

  drawPointer(ctx: CanvasRenderingContext2D, pointer: Canvas['pointer']) {
    if (!pointer || !pointer.lastPosition) return;

    ctx.beginPath();
    ctx.arc(
      pointer.position.x,
      pointer.position.y,
      15 * this.dpr,
      0,
      Math.PI * 2,
    );
    ctx.lineWidth = 2 * this.dpr;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  drawConfetti(ctx: CanvasRenderingContext2D) {
    for (const sprite of this.particles) {
      ctx.beginPath();
      ctx.lineWidth = sprite.d / 2;
      ctx.strokeStyle = sprite.color;
      ctx.moveTo(sprite.x + sprite.tilt + sprite.r, sprite.y);
      ctx.lineTo(sprite.x + sprite.tilt, sprite.y + sprite.tilt + sprite.r);
      ctx.stroke();
    }
  }
}

export const stage = {
  background: `linear-gradient(${SKY}, ${FIELD})`,
} satisfies SketchStage;

export function createSketch() {
  return [new ConfettiSketch()];
}
