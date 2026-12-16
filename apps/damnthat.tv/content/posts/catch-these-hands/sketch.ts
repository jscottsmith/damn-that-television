import { type Canvas } from '@gush/candybar';

const BACKGROUND = '#EDF8FF';
const PINK = '#EA94BA';
const PURPLE = '#665b85';
const CURSOR = '#2a2d32';
const MOUSE_STRENGTH = 0.25;

let mouseRadius = 100;

class SimPoint {
  x: number;
  y: number;
  isFixed = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  delta(point: SimPoint): [number, number] {
    return [this.x - point.x, this.y - point.y];
  }

  distance(point: { x: number; y: number }) {
    return Math.hypot(point.x - this.x, point.y - this.y);
  }

  move(x: number, y: number) {
    this.x += x;
    this.y += y;
  }

  angleRadians(point: SimPoint) {
    return Math.atan2(point.y - this.y, point.x - this.x);
  }
}

class PhysicsPoint extends SimPoint {
  vx = 0;
  vy = 0;
  fx = 0;
  fy = 0;
  mass: number;

  constructor(x: number, y: number, mass: number, isFixed: boolean) {
    super(x, y);
    this.mass = mass;
    this.isFixed = isFixed;
  }

  applyForce(x: number, y: number) {
    this.fx += x;
    this.fy += y;
  }

  update(pointer: Canvas['pointer']) {
    if (this.isFixed) return;

    if (pointer && pointer.lastPosition) {
      const distance = this.distance(pointer.position);
      if (distance < mouseRadius) {
        const dx = pointer.position.x - pointer.lastPosition.x;
        const dy = pointer.position.y - pointer.lastPosition.y;
        const power = (1 - distance / mouseRadius) * MOUSE_STRENGTH;
        this.applyForce(dx * power, dy * power);
      }
    }

    if (this.fx === 0 && this.fy === 0) return;

    this.vx += this.fx / this.mass;
    this.vy += this.fy / this.mass;
    this.x += this.vx;
    this.y += this.vy;
    this.fx = 0;
    this.fy = 0;
  }
}

class Stick {
  p1: PhysicsPoint;
  p2: PhysicsPoint;
  restingDist: number;

  constructor(p1: PhysicsPoint, p2: PhysicsPoint) {
    this.p1 = p1;
    this.p2 = p2;
    this.restingDist = p1.distance(p2);
  }

  update() {
    if (this.p1.isFixed && this.p2.isFixed) return;

    for (let iteration = 0; iteration < 2; iteration += 1) {
      const currentDist = this.p1.distance(this.p2);
      if (currentDist === 0) return;
      const [diffX, diffY] = this.p1.delta(this.p2);
      const percent = (this.restingDist - currentDist) / currentDist / 2;
      const translateX = diffX * percent;
      const translateY = diffY * percent;

      if (this.p1.isFixed) {
        this.p2.move(-translateX * 2, -translateY * 2);
        this.p2.applyForce(-translateX * 2, -translateY * 2);
      } else if (this.p2.isFixed) {
        this.p1.move(translateX * 2, translateY * 2);
        this.p1.applyForce(translateX * 2, translateY * 2);
      } else {
        this.p1.move(translateX, translateY);
        this.p1.applyForce(translateX * 2, translateY * 2);
        this.p2.move(-translateX, -translateY);
        this.p2.applyForce(-translateX * 2, -translateY * 2);
      }
    }
  }
}

function capsule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const radius = width / 2;
  ctx.beginPath();
  ctx.arc(x + radius, y + radius, radius, Math.PI, 0);
  ctx.arc(x + radius, y + height - radius, radius, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
}

class Hand {
  tip: PhysicsPoint;
  previous: PhysicsPoint;
  width: number;
  isLeft: boolean;
  theta = 0;

  constructor(
    tip: PhysicsPoint,
    previous: PhysicsPoint,
    width: number,
    isLeft: boolean,
  ) {
    this.tip = tip;
    this.previous = previous;
    this.width = width;
    this.isLeft = isLeft;
  }

  update() {
    this.theta = this.tip.angleRadians(this.previous) - Math.PI / 2;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const size = this.width;
    ctx.save();
    ctx.translate(this.tip.x, this.tip.y);
    if (this.isLeft) ctx.scale(-1, 1);
    ctx.rotate(this.isLeft ? -this.theta : this.theta);
    ctx.translate(-size / 2.7, -size);
    ctx.fillStyle = PINK;
    const fingerWidth = size * 0.16;
    const fingerHeight = size * 0.48;
    for (let index = 0; index < 4; index += 1) {
      capsule(
        ctx,
        size * 0.14 + index * fingerWidth * 1.35,
        0,
        fingerWidth,
        fingerHeight,
      );
    }
    ctx.beginPath();
    ctx.ellipse(
      size * 0.52,
      size * 0.62,
      size * 0.34,
      size * 0.28,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.save();
    ctx.translate(size * 0.02, size * 0.5);
    ctx.rotate(-0.7);
    capsule(ctx, 0, 0, fingerWidth, size * 0.32);
    ctx.restore();
    ctx.restore();
  }
}

class Arm {
  width: number;
  height: number;
  forceX: number;
  forceY: number;
  resolution: number;
  spine: PhysicsPoint[] = [];
  sticks: Stick[] = [];
  hand: Hand;
  dpr: number;

  constructor({
    x,
    y,
    width,
    height,
    forceX,
    forceY,
    resolution,
    isLeft,
    dpr,
  }: {
    x: number;
    y: number;
    width: number;
    height: number;
    forceX: number;
    forceY: number;
    resolution: number;
    isLeft: boolean;
    dpr: number;
  }) {
    this.width = width;
    this.height = height;
    this.forceX = forceX;
    this.forceY = forceY;
    this.resolution = resolution;
    this.dpr = dpr;

    const count = Math.max(1, Math.round(height / resolution));
    const step = height / count;
    for (let index = 0; index <= count; index += 1) {
      this.spine.push(new PhysicsPoint(x, y - step * index, 1.9, index === 0));
    }
    for (let index = 0; index < count; index += 1) {
      const from = this.spine[index];
      const to = this.spine[index + 1];
      if (from && to) this.sticks.push(new Stick(from, to));
    }

    const tip = this.spine[this.spine.length - 1];
    const previous = this.spine[this.spine.length - 2];
    if (!tip || !previous) {
      throw new Error('Arm needs at least two points');
    }
    this.hand = new Hand(tip, previous, width * 3.2, isLeft);
  }

  drawShade(ctx: CanvasRenderingContext2D) {
    const base = this.spine[0];
    const next = this.spine[1];
    if (!base || !next) return;

    const dist = Math.floor(base.distance(next) / 2);
    for (let index = dist; index >= 0; index -= 1) {
      const amount = dist === 0 ? 0 : index / dist;
      const x = next.x + (base.x - next.x) * amount;
      const y = next.y + (base.y - next.y) * amount;
      ctx.globalAlpha = 1;
      ctx.fillStyle = PINK;
      ctx.beginPath();
      ctx.arc(x, y, this.width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PURPLE;
      ctx.globalAlpha = amount;
      ctx.beginPath();
      ctx.arc(x, y, this.width / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const base = this.spine[0];
    if (base) {
      ctx.fillStyle = PURPLE;
      ctx.beginPath();
      ctx.ellipse(
        base.x,
        base.y,
        this.width * 2,
        this.width / 2,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    this.drawShade(ctx);
    ctx.strokeStyle = PINK;
    ctx.lineWidth = this.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    this.spine.forEach((point, index) => {
      if (index === 0) return;
      ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    this.hand.draw(ctx);
  }

  update(canvas: Canvas) {
    for (const stick of this.sticks) stick.update();
    const length = this.spine.length;
    this.spine.forEach((point, index) => {
      if (!point.isFixed) {
        point.applyForce(this.forceX, this.forceY);
        point.applyForce(
          Math.sin(index - canvas.tick / 3) *
            0.055 *
            (length - index) *
            this.dpr,
          0,
        );
      }
      point.update(canvas.pointer);
    });
    this.hand.update();
  }
}

class HandsSketch {
  arms: Arm[] = [];
  width = 0;
  height = 0;
  dpr = 1;

  setup = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  resize = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  draw = ({ ctx, bounds, pointer }: Canvas) => {
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    for (const arm of this.arms) arm.draw(ctx);

    if (!pointer?.lastPosition) return;
    ctx.strokeStyle = CURSOR;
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

  update = (canvas: Canvas) => {
    for (const arm of this.arms) arm.update(canvas);
  };

  rebuild(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;

    this.width = w;
    this.height = h;
    this.dpr = canvas.dpr;
    mouseRadius = 100 * canvas.dpr;
    const width = w / 54;
    const height = h * 0.5;
    const resolution = h / 60;
    this.arms = [
      new Arm({
        x: w * 0.6,
        y: h * 0.9,
        width,
        height,
        forceX: -0.02,
        forceY: -0.2 * canvas.dpr,
        resolution,
        isLeft: true,
        dpr: canvas.dpr,
      }),
      new Arm({
        x: w * 0.4,
        y: h * 0.9,
        width,
        height,
        forceX: 0.02 * canvas.dpr,
        forceY: -0.2 * canvas.dpr,
        resolution,
        isLeft: false,
        dpr: canvas.dpr,
      }),
    ];
  }
}

export function createSketch() {
  return [new HandsSketch()];
}
