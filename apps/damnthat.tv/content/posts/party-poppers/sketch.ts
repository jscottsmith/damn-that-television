import { Point, utils, type Canvas } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';
import handOpenAsset from './hand-open.png';
import handPinchAsset from './hand-pinch.png';
import handsUpAsset from './hands-up.png';

const { getRandomFloat, getRandomInt, lerp, scaleBetween } = utils;

const PI = Math.PI;
const PI_4 = PI / 4;

const COLORS = {
  black: '#1f1f1f',
  white: '#ffffff',
  blueLightest: '#96e6f0',
  blueLight: '#39b8d5',
  blue: '#006982',
  blueDark: '#00566b',
  redLight: '#f49471',
  red: '#eb5f2d',
  purpleLight: '#c8b9ff',
  purple: '#5a46d7',
  pinkLight: '#fac8d2',
  yellow: '#ffdc8c',
  greenLight: '#96fab5',
  green: '#50eb82',
} as const;

const BACKGROUND = COLORS.blueLight;
const GRAVITY = 1;
const FRICTION = 0.15;
const DEPTH = 2;
const MIN_POWER = 200;
const MAX_POWER = 700;
const ANGLE_SPREAD = PI / 3;
const CONFETTI_WIDTH = 10;
const CONFETTI_LENGTH = 10;
const CONFETTI_FLUTTER_MIN = 0.1;
const CONFETTI_FLUTTER_MAX = 0.3;
const AREA_BUFFER = 50;
const EXPLOSION_DECAY = 0.95;
const HAND_OFF_X = 0.81;
const HAND_OFF_Y = 0.26;

const CONFETTI_COLORS = [
  COLORS.black,
  COLORS.white,
  COLORS.blueLightest,
  COLORS.blue,
  COLORS.blueDark,
  COLORS.redLight,
  COLORS.red,
  COLORS.purpleLight,
  COLORS.purple,
  COLORS.pinkLight,
  COLORS.yellow,
  COLORS.greenLight,
  COLORS.green,
];

function assetSrc(asset: string | { src: string }) {
  return typeof asset === 'string' ? asset : asset.src;
}

function loadImage(asset: string | { src: string }) {
  const image = new Image();
  image.src = assetSrc(asset);
  return image;
}

function canvasPointer(pointer: Canvas['pointer']) {
  return pointer ? pointer : null;
}

class Confetti {
  x: number;
  y: number;
  power: number;
  angle: number;
  length = 0;
  width = 0;
  color: string = COLORS.white;
  incremental = 0;
  cos = 0;
  friction = 1;
  gravity = 0;
  velocity = new Point(0, 0);
  spin = 0;
  tilt = 0;
  dead = false;

  constructor({
    x,
    y,
    power,
    angle,
  }: {
    x: number;
    y: number;
    power: number;
    angle: number;
  }) {
    this.x = x;
    this.y = y;
    this.power = power;
    this.angle = angle;
  }

  setup(dpr: number) {
    this.length = CONFETTI_LENGTH * dpr;
    this.width = CONFETTI_WIDTH * dpr;
    this.color =
      CONFETTI_COLORS[getRandomInt(0, CONFETTI_COLORS.length - 1)] ??
      COLORS.white;

    const halfSpread = ANGLE_SPREAD / 2;
    const angle = getRandomFloat(
      this.angle - halfSpread,
      this.angle + halfSpread,
    );
    this.incremental = getRandomFloat(
      CONFETTI_FLUTTER_MIN,
      CONFETTI_FLUTTER_MAX,
    );
    this.cos = getRandomFloat(0, PI * 2);
    this.friction = 1 - FRICTION;
    this.gravity = GRAVITY * dpr + getRandomFloat(0, DEPTH);

    const distance = getRandomFloat(
      this.power * MIN_POWER * dpr,
      this.power * MAX_POWER * dpr,
    );
    this.velocity = new Point(0, 0).moveAtAngle(angle, distance);
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.dead) return;

    ctx.beginPath();
    ctx.lineWidth = this.width + this.spin;
    ctx.strokeStyle = this.color;
    ctx.moveTo(this.x + this.tilt, this.y - this.tilt);
    ctx.lineTo(this.x + this.tilt + this.length, this.y + this.tilt);
    ctx.stroke();
  }

  update(canvas: Canvas) {
    if (this.dead) return;

    const pointer = canvasPointer(canvas.pointer);
    if (pointer) {
      const dist = pointer.position.distance(new Point(this.x, this.y));
      const maxDist = (canvas.dpr * 25) / this.incremental;
      if (dist < maxDist) {
        let vx = dist * 0.003 * canvas.dpr;
        let vy = dist * 0.003 * canvas.dpr;
        if (this.x < pointer.position.x) vx *= -1;
        if (this.y < pointer.position.y) vy *= -1;
        this.velocity.x += vx;
        this.velocity.y += vy;
      }
    }

    this.velocity.x *= this.friction;
    this.velocity.y += this.gravity * this.friction;
    this.velocity.y *= this.friction;

    this.cos += this.incremental;
    this.spin = Math.cos(this.cos) * (this.width / 2);
    this.tilt = Math.sin(this.cos) * (this.length / 2);

    this.x += this.velocity.x;
    this.y += this.velocity.y;

    const { bounds } = canvas;
    if (
      this.y > bounds.h + AREA_BUFFER ||
      this.x > bounds.w + AREA_BUFFER ||
      this.x < -AREA_BUFFER
    ) {
      this.dead = true;
    }
  }
}

class Explosion {
  x: number;
  y: number;
  multiplier: number;
  velocity: Point;
  power = 1;
  r = 1;
  opacity = 0.5;
  dead = false;

  constructor({
    multiplier,
    x,
    y,
    velocity,
  }: {
    multiplier: number;
    x: number;
    y: number;
    velocity: Point;
  }) {
    this.x = x;
    this.y = y;
    this.multiplier = multiplier;
    this.velocity = velocity;
  }

  setup(dpr: number) {
    this.power = 1;
    this.r = 1 * dpr;
    this.opacity = 0.5;
  }

  update() {
    this.r += this.power;
    this.power *= EXPLOSION_DECAY;
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.velocity.x *= EXPLOSION_DECAY;
    this.velocity.y *= EXPLOSION_DECAY;
    if (this.power < 0.01) this.dead = true;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const color = ctx.createRadialGradient(
      this.x,
      this.y,
      this.r * (this.multiplier * this.power),
      this.x,
      this.y,
      this.r * this.multiplier,
    );
    color.addColorStop(0, COLORS.greenLight);
    color.addColorStop(1, COLORS.green);

    ctx.fillStyle = color;
    ctx.globalAlpha = this.opacity * this.power;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r * this.multiplier, 0, PI * 2, true);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

class Hand {
  origin = new Point(0, 0);
  open: HTMLImageElement | null = null;
  pinch: HTMLImageElement | null = null;
  up: HTMLImageElement | null = null;
  handUp = false;
  mousedown = false;

  setup() {
    this.open = loadImage(handOpenAsset);
    this.pinch = loadImage(handPinchAsset);
    this.up = loadImage(handsUpAsset);
  }

  setHandDown(point: Point) {
    this.origin = point.clone();
    this.handUp = false;
    this.mousedown = true;
  }

  setHandUp() {
    this.mousedown = false;
    this.handUp = true;
  }

  draw({
    pointer,
    ctx,
    dpr,
  }: {
    pointer: Point;
    ctx: CanvasRenderingContext2D;
    dpr: number;
  }) {
    const img = this.handUp ? this.up : this.mousedown ? this.pinch : this.open;
    if (!img?.complete || img.naturalWidth === 0) return;

    const { x, y } = pointer;
    const theta = this.origin.angleRadians(pointer);
    const w = img.naturalWidth / 2;
    const h = img.naturalHeight / 2;
    const ix = w * HAND_OFF_X * dpr;
    const iy = h * HAND_OFF_Y * dpr;
    const iw = w * dpr;
    const ih = h * dpr;

    ctx.save();
    ctx.translate(x, y);

    if (x === this.origin.x && y === this.origin.y) {
      ctx.drawImage(img, -ix, -iy, iw, ih);
    } else if (x > this.origin.x) {
      ctx.rotate(this.mousedown ? theta - PI_4 : 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -ix, -iy, iw, ih);
    } else {
      ctx.rotate(this.mousedown ? theta + PI + PI_4 : 0);
      ctx.drawImage(img, -ix, -iy, iw, ih);
    }

    ctx.restore();
  }
}

class PartyPoppersSketch {
  canvas: HTMLCanvasElement | null = null;
  dpr = 1;
  width = 0;
  height = 0;
  mousedown = false;
  fireCannon = false;
  hintVisible = true;
  origin: Point | null = null;
  endPosition: Point | null = null;
  aim = new Point(0, 0);
  radius = 0;
  confetti: Confetti[] = [];
  explosions: Explosion[] = [];
  hand = new Hand();

  setup = (canvas: Canvas) => {
    this.bind(canvas);
    this.hand.setup();
    window.addEventListener('mousedown', this.onDown);
    window.addEventListener('mouseup', this.onUp);
    window.addEventListener('mousemove', this.onMove);
    window.addEventListener('touchstart', this.onTouchStart, {
      passive: false,
    });
    window.addEventListener('touchend', this.onTouchEnd);
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
  };

  resize = (canvas: Canvas) => {
    this.bind(canvas);
  };

  destroy = () => {
    window.removeEventListener('mousedown', this.onDown);
    window.removeEventListener('mouseup', this.onUp);
    window.removeEventListener('mousemove', this.onMove);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchmove', this.onTouchMove);
  };

  draw = (canvas: Canvas) => {
    const { ctx, bounds, dpr } = canvas;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    if (this.hintVisible) this.drawHint(ctx, bounds.w, bounds.h);

    for (const burst of this.explosions) burst.draw(ctx);
    for (const piece of this.confetti) piece.draw(ctx);

    const pointer = this.pointerPoint(canvas);
    if (this.mousedown && this.origin) {
      this.radius = this.origin.distance(pointer) / 5;
      this.drawCannon(ctx, dpr, this.origin, pointer);
    }

    const candybarPointer = canvasPointer(canvas.pointer);
    if (candybarPointer?.lastPosition) {
      this.hand.draw({ pointer, ctx, dpr });
    }
  };

  update = (canvas: Canvas) => {
    if (this.fireCannon) this.addConfetti(canvas);

    for (const burst of this.explosions) burst.update();
    for (const piece of this.confetti) piece.update(canvas);

    this.explosions = this.explosions.filter((burst) => !burst.dead);
    this.confetti = this.confetti.filter((piece) => !piece.dead);
  };

  onDown = (event: MouseEvent) => {
    const point = this.eventPoint(event.clientX, event.clientY);
    if (!point || !this.contains(point)) return;
    this.startPull(point);
  };

  onMove = (event: MouseEvent) => {
    const point = this.eventPoint(event.clientX, event.clientY);
    if (!point) return;
    this.aim = point;
    if (this.contains(point)) this.hintVisible = false;
  };

  onUp = (event: MouseEvent) => {
    if (!this.mousedown) return;
    const point = this.eventPoint(event.clientX, event.clientY);
    this.release(point ?? this.aim);
  };

  onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    const point = this.eventPoint(touch.clientX, touch.clientY);
    if (!point || !this.contains(point)) return;
    event.preventDefault();
    this.startPull(point);
  };

  onTouchMove = (event: TouchEvent) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    event.preventDefault();
    const point = this.eventPoint(touch.clientX, touch.clientY);
    if (!point) return;
    this.aim = point;
    if (this.contains(point)) this.hintVisible = false;
  };

  onTouchEnd = (event: TouchEvent) => {
    if (!this.mousedown) return;
    const touch = event.changedTouches[0];
    const point = touch
      ? this.eventPoint(touch.clientX, touch.clientY)
      : this.aim;
    this.release(point ?? this.aim);
  };

  startPull(point: Point) {
    this.mousedown = true;
    this.hintVisible = false;
    this.origin = point;
    this.aim = point.clone();
    this.hand.setHandDown(point);
  }

  release(point: Point) {
    this.endPosition = point;
    this.mousedown = false;
    this.fireCannon = true;
    this.hand.setHandUp();
  }

  addConfetti(canvas: Canvas) {
    this.fireCannon = false;
    if (!this.origin || !this.endPosition) return;

    const distance = this.endPosition.distance(this.origin);
    if (distance < 2) return;

    let amount = Math.floor(this.radius / canvas.dpr) * 5;
    const power = scaleBetween(distance, 0, 1, 0, canvas.bounds.w);
    const angle = this.endPosition.angleRadians(this.origin);

    while (amount) {
      const piece = new Confetti({
        x: this.origin.x,
        y: this.origin.y,
        power,
        angle,
      });
      piece.setup(canvas.dpr);
      this.confetti.push(piece);
      amount -= 1;
    }

    const multiplier = distance / 10;
    const burst = new Explosion({
      multiplier,
      x: this.origin.x,
      y: this.origin.y,
      velocity: new Point(0, 0).moveAtAngle(angle, multiplier),
    });
    burst.setup(canvas.dpr);
    this.explosions.push(burst);
  }

  drawCannon(
    ctx: CanvasRenderingContext2D,
    dpr: number,
    origin: Point,
    pointer: Point,
  ) {
    const dist = Math.floor(origin.distance(pointer) / 2);
    if (dist < 1) return;

    let i = dist;
    let color: string = COLORS.black;
    const alternate = 15 * dpr;

    while (i >= 0) {
      if ((dist - i) % alternate === 0) {
        color = color === COLORS.black ? COLORS.white : COLORS.black;
      }
      const n = i / dist;
      const x = lerp(origin.x, pointer.x, n);
      const y = lerp(origin.y, pointer.y, n);
      const r = lerp(this.radius, 0, n);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color === COLORS.black ? COLORS.white : COLORS.black;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI, false);
      ctx.closePath();
      ctx.fill();
      i -= dpr;
    }

    let j = this.radius;
    while (j >= 0) {
      color = color === COLORS.white ? COLORS.black : COLORS.white;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, j, 0, PI * 2, true);
      ctx.closePath();
      ctx.fill();
      j -= 5 * dpr;
    }
  }

  drawHint(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const size = Math.max(12 * this.dpr, Math.min(width, height) / 28);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.white;
    ctx.font = `700 ${size}px Helvetica, sans-serif`;
    ctx.fillText('CLICK AND DRAG FOR 🎉', width / 2, height / 2);
    ctx.restore();
  }

  pointerPoint(canvas: Canvas) {
    const pointer = canvasPointer(canvas.pointer);
    if (pointer?.lastPosition) {
      this.aim.moveTo(pointer.position.x, pointer.position.y);
    }
    return this.aim;
  }

  contains(point: Point) {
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
    return new Point(
      (clientX - rect.left) * this.dpr,
      (clientY - rect.top) * this.dpr,
    );
  }

  bind(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    this.canvas = canvas.canvas;
    this.dpr = canvas.dpr;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;
    this.width = w;
    this.height = h;
    this.hand.origin = new Point(w / 2, h / 2);
  }
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new PartyPoppersSketch()];
}
