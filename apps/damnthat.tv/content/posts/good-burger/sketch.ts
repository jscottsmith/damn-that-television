import { type Canvas } from '@gush/candybar';

type Bounds = { x: number; y: number; width: number; height: number };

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

  distance(point: SimPoint) {
    return Math.hypot(this.x - point.x, this.y - point.y);
  }

  applyVelocity(velocity: Velocity) {
    this.x += velocity.vx;
    this.y += velocity.vy;
  }
}

class Velocity {
  vx: number;
  vy: number;

  constructor(vx: number, vy: number) {
    this.vx = vx;
    this.vy = vy;
  }

  flipX() {
    this.vx *= -1;
  }

  flipY() {
    this.vy *= -1;
  }

  multiply(scalar: number) {
    this.vx *= scalar;
    this.vy *= scalar;
    return this;
  }
}

function random(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function drawBurger(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f0a04b';
  ctx.beginPath();
  ctx.ellipse(
    size / 2,
    size * 0.74,
    size * 0.42,
    size * 0.14,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.fillStyle = '#6b3e26';
  ctx.fillRect(size * 0.14, size * 0.5, size * 0.72, size * 0.14);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(size * 0.1, size * 0.52);
  ctx.lineTo(size * 0.9, size * 0.48);
  ctx.lineTo(size * 0.82, size * 0.58);
  ctx.lineTo(size * 0.16, size * 0.6);
  ctx.fill();
  ctx.fillStyle = '#7dbe4a';
  ctx.beginPath();
  ctx.ellipse(
    size / 2,
    size * 0.48,
    size * 0.4,
    size * 0.07,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.fillStyle = '#e8923a';
  ctx.beginPath();
  ctx.arc(size / 2, size * 0.42, size * 0.36, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d0';
  for (const [sx, sy] of [
    [0.4, 0.26],
    [0.58, 0.22],
    [0.48, 0.34],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(
      size * sx,
      size * sy,
      size * 0.035,
      size * 0.02,
      0.5,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

class Explosion {
  center: SimPoint;
  power: number;
  radius: number;
  r = 1;
  dead = false;
  dpr: number;

  constructor(center: SimPoint, radius: number, dpr: number) {
    this.center = center;
    this.power = 0.2;
    this.radius = radius;
    this.dpr = dpr;
  }

  update() {
    this.r += this.power;
    this.power *= 0.95;
    if (this.power < 0.01) this.dead = true;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.strokeStyle = '#4963cc';
    ctx.globalAlpha = 0.5 * this.power;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = (1 - this.power) * this.radius * this.dpr;
    ctx.beginPath();
    ctx.arc(this.center.x, this.center.y, this.r * this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class Burger {
  id: number;
  center: SimPoint;
  radius: number;
  velocity: Velocity;
  friction = 0.995;

  constructor(
    id: number,
    center: SimPoint,
    radius: number,
    velocity: Velocity,
  ) {
    this.id = id;
    this.center = center;
    this.radius = radius;
    this.velocity = velocity;
  }

  update(bounds: Bounds, burgers: Burger[], dpr: number) {
    this.center.applyVelocity(this.velocity);
    const right = bounds.x + bounds.width;
    const bottom = bounds.y + bounds.height;

    if (this.center.x + this.radius >= right) {
      this.center.x = right - this.radius;
      this.velocity.flipX();
    } else if (this.center.x - this.radius <= bounds.x) {
      this.center.x = bounds.x + this.radius;
      this.velocity.flipX();
    }
    if (this.center.y + this.radius >= bottom) {
      this.center.y = bottom - this.radius;
      this.velocity.flipY();
    } else if (this.center.y - this.radius <= bounds.y) {
      this.center.y = bounds.y + this.radius;
      this.velocity.flipY();
    }

    for (const other of burgers) {
      if (other.id === this.id) continue;
      const dx = this.center.x - other.center.x;
      const dy = this.center.y - other.center.y;
      const distance = Math.hypot(dx, dy);
      const minDistance = other.radius + this.radius;
      if (distance >= minDistance || distance === 0) continue;

      const tangent = Math.atan2(dy, dx);
      const spread = minDistance - distance;
      this.center.x += spread * Math.cos(tangent);
      this.center.y += spread * Math.sin(tangent);
      other.center.x -= spread * Math.cos(tangent);
      other.center.y -= spread * Math.sin(tangent);
      const punch = 2 * dpr;
      this.velocity.vx += punch * Math.cos(tangent);
      this.velocity.vy += punch * Math.sin(tangent);
      other.velocity.vx -= punch * Math.cos(tangent);
      other.velocity.vy -= punch * Math.sin(tangent);
      break;
    }

    this.velocity.multiply(this.friction);
  }

  draw(ctx: CanvasRenderingContext2D) {
    drawBurger(
      ctx,
      this.center.x - this.radius,
      this.center.y - this.radius,
      this.radius * 2,
    );
  }
}

class GoodBurgerSketch {
  burgers: Burger[] = [];
  bursts: Explosion[] = [];
  width = 0;
  height = 0;
  dpr = 1;
  nextId = 0;
  dragging = false;
  interacted = false;
  launch = false;
  slingRadius: number | null = null;
  start = new SimPoint(0, 0);
  aim = new SimPoint(0, 0);
  canvas: HTMLCanvasElement | null = null;

  setup = (canvas: Canvas) => {
    this.canvas = canvas.canvas;
    window.addEventListener('mousedown', this.onDown);
    window.addEventListener('mousemove', this.onMove);
    window.addEventListener('mouseup', this.onUp);
    window.addEventListener('touchstart', this.onTouchStart);
    window.addEventListener('touchmove', this.onTouchMove);
    window.addEventListener('touchend', this.onUp);
    this.resizeTo(canvas);
  };

  resize = (canvas: Canvas) => {
    this.resizeTo(canvas);
  };

  destroy = () => {
    window.removeEventListener('mousedown', this.onDown);
    window.removeEventListener('mousemove', this.onMove);
    window.removeEventListener('mouseup', this.onUp);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onUp);
  };

  draw = ({ ctx, bounds, pointer }: Canvas) => {
    const gradient = ctx.createLinearGradient(0, 0, bounds.w, bounds.h);
    gradient.addColorStop(0, '#d4eef7');
    gradient.addColorStop(1, '#95e3e5');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, bounds.w, bounds.h);
    this.drawTitle(ctx, bounds.w, bounds.h);

    for (const burger of this.burgers) burger.draw(ctx);
    for (const burst of this.bursts) burst.draw(ctx);

    if (this.dragging) {
      const radius = this.start.distance(this.aim) / 4;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2 * this.dpr;
      ctx.beginPath();
      ctx.moveTo(this.start.x, this.start.y);
      ctx.lineTo(this.aim.x, this.aim.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.start.x, this.start.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    this.drawPointer(ctx, pointer);
  };

  drawPointer(ctx: CanvasRenderingContext2D, pointer: Canvas['pointer']) {
    if (!pointer?.lastPosition) return;

    ctx.beginPath();
    ctx.arc(
      pointer.position.x,
      pointer.position.y,
      10 * this.dpr,
      0,
      Math.PI * 2,
    );
    ctx.lineWidth = 2 * this.dpr;
    ctx.strokeStyle = '#2a2d32';
    ctx.stroke();
  }

  update = ({ tick, bounds }: Canvas) => {
    if (!this.interacted && tick < 300 && tick % 30 === 0) this.launchDemo();
    if (this.launch) {
      this.launch = false;
      this.addBurger(this.start, this.aim);
    }

    const box = { x: 0, y: 0, width: bounds.w, height: bounds.h };
    for (const burger of this.burgers)
      burger.update(box, this.burgers, this.dpr);
    for (const burst of this.bursts) burst.update();
    this.bursts = this.bursts.filter((burst) => !burst.dead);
  };

  onDown = (event: MouseEvent) => {
    const point = this.point(event.clientX, event.clientY);
    if (!point) return;
    this.interacted = true;
    this.dragging = true;
    this.start = point;
    this.aim = point;
  };

  onMove = (event: MouseEvent) => {
    const point = this.point(event.clientX, event.clientY);
    if (point) this.aim = point;
  };

  onUp = () => {
    if (!this.dragging) return;
    this.slingRadius = this.start.distance(this.aim) / 4;
    this.dragging = false;
    this.launch = true;
  };

  onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    const point = this.point(touch.clientX, touch.clientY);
    if (!point) return;
    event.preventDefault();
    this.interacted = true;
    this.dragging = true;
    this.start = point;
    this.aim = point;
  };

  onTouchMove = (event: TouchEvent) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    const point = this.point(touch.clientX, touch.clientY);
    if (!point) return;
    event.preventDefault();
    this.aim = point;
  };

  point(clientX: number, clientY: number) {
    const canvas = this.canvas;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * this.dpr;
    const y = (clientY - rect.top) * this.dpr;
    if (x < 0 || y < 0 || x > this.width || y > this.height) return null;
    return new SimPoint(x, y);
  }

  launchDemo() {
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const start = new SimPoint(
      random(halfW - halfW / 20, halfW + halfW / 20),
      random(halfH - halfH / 20, halfH + halfH / 20),
    );
    this.addBurger(start, new SimPoint(halfW, halfH));
  }

  addBurger(start: SimPoint, aim: SimPoint) {
    const halfW = this.width / 2;
    const radius = this.slingRadius ?? random(halfW / 10, halfW / 20);
    this.slingRadius = null;
    const size = radius > 0 ? radius : halfW / 16;
    const [dx, dy] = start.delta(aim);
    const center = new SimPoint(start.x, start.y);
    this.burgers.push(
      new Burger(
        this.nextId,
        center,
        size,
        new Velocity(dx, dy).multiply(0.25),
      ),
    );
    this.bursts.push(
      new Explosion(new SimPoint(start.x, start.y), size, this.dpr),
    );
    this.nextId += 1;
  }

  drawTitle(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const size = Math.max(width, height) / 10;
    const depth = Math.round(16 * this.dpr);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `900 italic ${size}px Futura, sans-serif`;
    for (let index = 0; index <= depth; index += 1) {
      const shade = index / depth;
      ctx.fillStyle = '#59dbd9';
      ctx.shadowColor = `hsl(${169 + 20 * shade}, 64%, 60%)`;
      ctx.shadowOffsetX = depth - index;
      ctx.shadowOffsetY = depth - index;
      ctx.fillText('Sliders', width / 2, height / 2 + size / 3);
    }
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff';
    ctx.fillText('Sliders', width / 2, height / 2 + size / 3);
    ctx.restore();
  }

  resizeTo(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;
    this.width = w;
    this.height = h;
    this.dpr = canvas.dpr;
    this.burgers = [];
    this.bursts = [];
  }
}

export function createSketch() {
  return [new GoodBurgerSketch()];
}
