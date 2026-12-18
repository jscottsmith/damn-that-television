import { type Canvas } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const BACKGROUND = '#f5b8b5';

function lerp(start: number, end: number, amount: number) {
  return (1 - amount) * start + amount * end;
}

function scaleBetween(
  value: number,
  minOut: number,
  maxOut: number,
  minIn: number,
  maxIn: number,
) {
  return ((maxOut - minOut) * (value - minIn)) / (maxIn - minIn) + minOut;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

class SimPoint {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  clone() {
    return new SimPoint(this.x, this.y);
  }

  moveAtAngle(angle: number, distance: number) {
    this.x += Math.cos(angle) * distance;
    this.y += Math.sin(angle) * distance;
    return this;
  }

  lerpTo(destination: SimPoint, amount: number) {
    this.x = lerp(this.x, destination.x, amount);
    this.y = lerp(this.y, destination.y, amount);
    return this;
  }
}

function context2d(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2d context is unavailable');
  return context;
}

class Eye {
  x: number;
  y: number;
  r: number;
  d: number;
  pad: number;
  w: number;
  h: number;
  center: SimPoint;
  pupil: SimPoint;
  iris: SimPoint;
  pupilSize: number;
  pupilMin: number;
  pupilMax: number;
  pupilRad: number;
  irisRad: number;
  maxPupilOffset: number;
  maxIrisOffset: number;
  lidWidth: number;
  lidLeft: SimPoint;
  lidRight: SimPoint;
  lidPos: number;
  lidMax: number;
  lidMin: number;
  lidOpen: number;
  blink: 'down' | 'up' | false = false;
  leer = false;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tmp: HTMLCanvasElement;
  tmpCtx: CanvasRenderingContext2D;

  constructor(x: number, y: number, radius: number) {
    this.x = x;
    this.y = y;
    this.r = radius;
    this.d = radius * 2;
    this.pad = radius / 1.5;
    this.w = this.d + this.pad * 2;
    this.h = this.d + this.pad * 2;
    this.center = new SimPoint(radius + this.pad, radius + this.pad);
    this.pupil = this.center.clone();
    this.iris = this.center.clone();
    this.pupilSize = radius;
    this.pupilMin = radius * 0.8;
    this.pupilMax = radius;
    this.pupilRad = this.pupilSize / 3.2;
    this.irisRad = this.pupilSize / 2.2;
    this.maxPupilOffset = (radius - this.pupilRad) * 0.5;
    this.maxIrisOffset = (radius - this.irisRad) * 0.5;
    this.lidWidth = radius / 12;
    this.lidLeft = new SimPoint(this.pad, this.center.y);
    this.lidRight = new SimPoint(this.w - this.pad, this.center.y);
    this.lidPos = radius / 3 + this.pad;
    this.lidMax = this.lidPos;
    this.lidMin = this.lidPos * 1.3;
    this.lidOpen = this.lidMax;

    this.canvas = document.createElement('canvas');
    this.ctx = context2d(this.canvas);
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.tmp = document.createElement('canvas');
    this.tmpCtx = context2d(this.tmp);
    this.tmp.width = this.w;
    this.tmp.height = this.h;
  }

  setLeer(leer: boolean) {
    this.leer = leer;
    this.blink = leer ? 'down' : 'up';
    this.lidOpen = leer ? this.lidMin : this.lidMax;
  }

  curve(side: 'left' | 'right'): [number, number, number, number] {
    const cx = this.center.x / 2.2 - this.lidPos / 2.2 + this.pad;
    if (side === 'left') return [cx, this.lidPos, this.center.x, this.lidPos];
    return [this.w - cx, this.lidPos, this.lidRight.x, this.lidRight.y];
  }

  traceLid(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.moveTo(this.lidLeft.x, this.lidLeft.y);
    ctx.quadraticCurveTo(...this.curve('left'));
    ctx.quadraticCurveTo(...this.curve('right'));
  }

  drawLidCut() {
    this.ctx.globalCompositeOperation = 'destination-out';
    this.traceLid(this.ctx);
    this.ctx.lineTo(this.w, this.center.y);
    this.ctx.lineTo(this.w, 0);
    this.ctx.lineTo(0, 0);
    this.ctx.lineTo(0, this.center.y);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.globalCompositeOperation = 'source-over';
  }

  drawCrease(upper: boolean) {
    this.tmpCtx.lineWidth = this.lidWidth;
    this.tmpCtx.lineCap = 'round';
    this.tmpCtx.strokeStyle = upper ? '#c68eab' : '#f5b8b5';
    this.traceLid(this.tmpCtx);
    this.tmpCtx.stroke();
    this.tmpCtx.clearRect(0, this.center.y, this.w, this.h / 2);
    this.ctx.drawImage(this.tmp, 0, 0, this.w, this.h);
    this.tmpCtx.clearRect(0, 0, this.w, this.h);
  }

  drawShadow() {
    const gradient = this.ctx.createRadialGradient(
      this.center.x,
      this.center.y,
      this.r + this.pad,
      this.center.x,
      this.center.y,
      0,
    );
    gradient.addColorStop(0, '#f5b8b5');
    gradient.addColorStop(1, '#c68eab');
    this.ctx.fillStyle = gradient;
    this.traceLid(this.ctx);
    this.ctx.lineTo(this.w, this.center.y);
    this.ctx.lineTo(this.w, 0);
    this.ctx.lineTo(0, 0);
    this.ctx.lineTo(0, this.center.y);
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawHalf(upper: boolean) {
    this.drawLidCut();
    this.drawShadow();
    this.drawCrease(upper);
  }

  drawLocal() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    const gradient = this.ctx.createRadialGradient(
      this.center.x,
      this.center.y,
      this.r,
      this.center.x,
      this.center.y,
      0,
    );
    gradient.addColorStop(1, 'white');
    gradient.addColorStop(0.5, '#edf8ff');
    gradient.addColorStop(0, '#dce6fa');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.w, this.h);

    this.ctx.fillStyle = '#4eb1b6';
    this.ctx.beginPath();
    this.ctx.arc(this.iris.x, this.iris.y, this.irisRad, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#2c2f34';
    this.ctx.beginPath();
    this.ctx.arc(this.pupil.x, this.pupil.y, this.pupilRad, 0, Math.PI * 2);
    this.ctx.fill();

    const off = this.r / 4;
    const size = this.r / 15;
    this.ctx.save();
    this.ctx.translate(this.center.x - off, this.center.y - off);
    this.ctx.rotate(Math.PI / 4);
    this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
    this.ctx.fillRect(0, 0, size, size);
    this.ctx.fillRect(0, size + size / 2, size, size / 2);
    this.ctx.restore();

    this.drawHalf(true);
    this.ctx.save();
    this.ctx.translate(0, this.h);
    this.ctx.scale(1, -1);
    this.drawHalf(false);
    this.ctx.restore();
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.drawLocal();
    ctx.drawImage(
      this.canvas,
      this.x - this.w / 2,
      this.y - this.h / 2,
      this.w,
      this.h,
    );
  }

  lookAt(x: number, y: number) {
    const angle = Math.atan2(this.y - y, this.x - x);
    const dist = Math.hypot(this.x - x, this.y - y);
    const pupilDistance = clamp(
      scaleBetween(dist, 0, this.maxPupilOffset, 0, 400),
      0,
      this.maxPupilOffset,
    );
    const irisDistance = clamp(
      scaleBetween(dist, 0, this.maxIrisOffset, 0, 400),
      0,
      this.maxIrisOffset,
    );
    this.pupil.lerpTo(
      this.center.clone().moveAtAngle(angle, -pupilDistance),
      0.1,
    );
    this.iris.lerpTo(
      this.center.clone().moveAtAngle(angle, -irisDistance),
      0.1,
    );
  }

  update(tick: number, lookX: number, lookY: number) {
    if (tick % 200 === 0 || (tick % 240 === 0 && !this.leer))
      this.blink = 'down';

    if (this.blink === 'up') this.lidPos = lerp(this.lidPos, this.lidOpen, 0.3);
    if (this.blink === 'down')
      this.lidPos = lerp(this.lidPos, this.center.y, 0.2);
    if (this.lidPos > this.center.y - 1 && this.blink === 'down')
      this.blink = 'up';
    if (this.lidPos < this.lidOpen - 1 && this.blink === 'up')
      this.blink = false;

    this.pupilSize = lerp(
      this.pupilSize,
      this.leer ? this.pupilMin : this.pupilMax,
      this.leer ? 0.3 : 0.2,
    );
    this.pupilRad = this.pupilSize / 3.2;
    this.lookAt(lookX, lookY);
  }
}

class CreepSketch {
  eyes: Eye[] = [];
  width = 0;
  height = 0;
  dpr = 1;
  canvas: HTMLCanvasElement | null = null;

  setup = (canvas: Canvas) => {
    this.canvas = canvas.canvas;
    window.addEventListener('mousedown', this.onDown);
    window.addEventListener('mouseup', this.onUp);
    this.rebuild(canvas);
  };

  resize = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  destroy = () => {
    window.removeEventListener('mousedown', this.onDown);
    window.removeEventListener('mouseup', this.onUp);
  };

  onDown = (event: MouseEvent) => {
    if (!this.hit(event.clientX, event.clientY)) return;
    for (const eye of this.eyes) eye.setLeer(true);
  };

  onUp = () => {
    for (const eye of this.eyes) eye.setLeer(false);
  };

  draw = ({ ctx, bounds, pointer }: Canvas) => {
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    for (const eye of this.eyes) eye.draw(ctx);
    if (!pointer || !pointer.lastPosition) return;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2 * this.dpr;
    ctx.beginPath();
    ctx.arc(
      pointer.position.x,
      pointer.position.y,
      10 * this.dpr,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  };

  update = ({ pointer, tick, bounds }: Canvas) => {
    let lookX = Math.sin(tick / 100) * bounds.w;
    let lookY = Math.sin(tick / 110) * (bounds.h / 3) + bounds.h / 3;
    if (pointer && pointer.lastPosition) {
      lookX = pointer.position.x;
      lookY = pointer.position.y;
    }
    for (const eye of this.eyes) eye.update(tick, lookX, lookY);
  };

  hit(clientX: number, clientY: number) {
    const canvas = this.canvas;
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * this.dpr;
    const y = (clientY - rect.top) * this.dpr;
    return x >= 0 && y >= 0 && x <= this.width && y <= this.height;
  }

  rebuild(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;
    this.width = w;
    this.height = h;
    this.dpr = canvas.dpr;
    const radius = w / 12;
    this.eyes = [
      new Eye(w / 2 - radius * 2, h / 2, radius),
      new Eye(w / 2 + radius * 2, h / 2, radius),
    ];
  }
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new CreepSketch()];
}
