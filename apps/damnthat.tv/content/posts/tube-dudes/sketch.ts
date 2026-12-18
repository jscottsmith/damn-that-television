import {
  type Canvas,
  Entity,
  Point,
  type Pointer,
  Spring,
} from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const MOUSE_STRENGTH = 0.7;
const MOUSE_RADIUS = 100;
const LINK_ITERATIONS = 10;

const color = {
  bg: '#F4F3EE',
  dude1: '#E59090',
  dude2: '#E0D67A',
  dude3: '#8385D7',
  pupil: '#31343B',
  mouth: '#60464E',
  cursor: '#31343B',
  lip: '#d16060',
};

function moved(self: Point, other: Point): [number, number] {
  return [self.x - other.x, self.y - other.y];
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2d context is unavailable');
  }
  return context;
}

function linkChain(points: Link[]) {
  points.forEach((point, index) => {
    const previous = points[index - 1];
    const next = points[index + 1];
    const isLast = index === points.length - 1;
    const isFirst = index === 0;

    if (isLast && previous) {
      point.addLink(previous);
      return;
    }

    if (isFirst && next) {
      point.addLink(next);
      return;
    }

    if (previous) point.addLink(previous);
    if (next) point.addLink(next);
  });
}

class Link extends Point {
  vx = 0;
  vy = 0;
  fx = 0;
  fy = 0;
  mass: number;
  links: Link[] = [];
  restingDist: number | null = null;
  dpr: number;

  constructor({
    x,
    y,
    dpr,
    isFixed,
    mass = 2.8,
  }: {
    x: number;
    y: number;
    dpr: number;
    isFixed?: boolean;
    mass?: number;
  }) {
    super(x, y);
    this.mass = mass;
    this.dpr = dpr;
    this.isFixed = isFixed;
  }

  applyForce(x: number, y: number) {
    this.fx += x;
    this.fy += y;
  }

  addLink(point: Link) {
    this.links = [...this.links, point];
    for (const link of this.links) {
      if (link.restingDist != null) continue;
      link.restingDist = link.distance(this);
    }
  }

  solveLinks() {
    for (let iteration = 0; iteration < LINK_ITERATIONS; iteration += 1) {
      for (const link of this.links) {
        const { restingDist } = link;
        if (restingDist == null) continue;

        const currentDist = link.distance(this);
        if (currentDist === 0) continue;

        const [diffX, diffY] = moved(link, this);
        const diff = (restingDist - currentDist) / currentDist;
        const translateX = diffX * 0.5 * diff;
        const translateY = diffY * 0.5 * diff;

        if (!this.isFixed) {
          this.move(-translateX, -translateY);
          this.applyForce(-translateX, -translateY);
        }

        if (!link.isFixed) {
          link.move(translateX, translateY);
          link.applyForce(translateX, translateY);
        }
      }
    }
  }

  applyForceFromMouse(pointer: Pointer) {
    if (!pointer.lastPosition) return;

    const distance = this.distance(pointer.position);
    const radius = MOUSE_RADIUS * this.dpr;
    if (distance >= radius) return;

    const dx = pointer.position.x - pointer.lastPosition.x;
    const dy = pointer.position.y - pointer.lastPosition.y;
    const power = (1 - distance / radius) * MOUSE_STRENGTH;
    this.applyForce(dx * power, dy * power);
  }

  solveVelocity(maxY: number) {
    if ((this.fx === 0 && this.fy === 0) || this.isFixed) return;

    const ax = this.fx / this.mass;
    const ay = this.fy / this.mass;
    this.vx += ax;
    this.vy += ay;
    this.x += this.vx;
    this.y += this.vy;
    this.fx = 0;
    this.fy = 0;

    if (this.y > maxY) {
      this.y = maxY;
      this.vy = 0;
      this.vx /= 2;
    }
  }

  update = (canvas: Canvas) => {
    if (this.isFixed) return;
    if (canvas.pointer) this.applyForceFromMouse(canvas.pointer);
    this.solveLinks();
    this.solveVelocity(canvas.bounds.h);
  };
}

class Body extends Entity {
  width: number;
  height: number;
  color: string;
  position: Point;
  resolution: number;
  dpr: number;
  spine: Link[] = [];

  constructor({
    width,
    height,
    position,
    resolution,
    color,
    dpr,
  }: {
    width: number;
    height: number;
    position: Point;
    resolution: number;
    color: string;
    dpr: number;
  }) {
    super();
    this.width = width;
    this.height = height;
    this.position = position;
    this.resolution = resolution;
    this.color = color;
    this.dpr = dpr;
    this.constructSpine();
    linkChain(this.spine);
  }

  constructSpine() {
    const pointAmt = Math.round(this.height / this.resolution);
    const offY = this.height / pointAmt;
    const x = this.position.x;

    for (let i = 0; i <= pointAmt; i += 1) {
      this.spine.push(
        new Link({
          x,
          y: this.position.y - offY * i,
          dpr: this.dpr,
          isFixed: i === 0,
        }),
      );
    }
  }

  draw = ({ ctx }: Canvas) => {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, this.width / 2, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    for (const point of this.spine) {
      ctx.lineTo(point.x, point.y);
    }
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.width;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  update = (canvas: Canvas) => {
    const fy = Math.abs(Math.sin(canvas.tick / 40)) * -1 - 1;
    const fx = Math.sin(canvas.tick / 100) * 0.1;

    for (const point of this.spine) {
      point.applyForce(fx, fy);
      point.update(canvas);
    }
  };
}

class Arm extends Entity {
  joint: Link;
  length: number;
  width: number;
  resolution: number;
  color: string;
  mass?: number;
  dpr: number;
  points: Link[];

  constructor({
    joint,
    length,
    resolution,
    color,
    mass,
    width,
    dpr,
  }: {
    joint: Link;
    length: number;
    resolution: number;
    color: string;
    mass?: number;
    width: number;
    dpr: number;
  }) {
    super();
    this.joint = joint;
    this.length = length;
    this.width = width;
    this.resolution = resolution;
    this.color = color;
    this.mass = mass;
    this.dpr = dpr;
    this.points = [joint];
    this.constructArm();
    linkChain(this.points);
  }

  constructArm() {
    const armPoints = Math.round(this.length / this.resolution);
    const offY = this.length / armPoints;
    const x = this.joint.x;

    for (let i = 0; i <= armPoints; i += 1) {
      const point = new Link({
        x,
        y: this.joint.y - offY * i,
        dpr: this.dpr,
        mass: this.mass,
      });

      if (i === 0) point.addLink(this.joint);
      this.points.push(point);
    }
  }

  draw = ({ ctx }: Canvas) => {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.joint.x, this.joint.y, this.width / 2, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = this.color;
    ctx.beginPath();
    for (const point of this.points) {
      ctx.lineTo(point.x, point.y);
    }
    ctx.lineWidth = this.width;
    ctx.stroke();
  };
}

class Tangent {
  p1: Point;
  p2: Point;
  hw: number;
  theta = 0;
  center: Point;
  t1: Link;
  t2: Link;
  private readonly rightAngle = Math.PI / 2;

  constructor({
    p1,
    p2,
    width,
    dpr,
  }: {
    p1: Point;
    p2: Point;
    width: number;
    dpr: number;
  }) {
    this.p1 = p1;
    this.p2 = p2;
    this.hw = width / 2;
    this.center = new Point(0, 0);
    this.t1 = new Link({ x: 0, y: 0, dpr, isFixed: true });
    this.t2 = new Link({ x: 0, y: 0, dpr, isFixed: true });
    this.setCenter();
    this.setAngle();
    this.moveTangentPoints();
  }

  setCenter() {
    const [dx, dy] = moved(this.p1, this.p2);
    this.center.moveTo(this.p1.x - dx / 2, this.p1.y - dy / 2);
  }

  setAngle() {
    this.theta = this.p1.angleRadians(this.p2);
  }

  moveTangentPoints() {
    const angle = this.theta + this.rightAngle;
    this.t1.moveTo(this.center.x, this.center.y).moveAtAngle(angle, -this.hw);
    this.t2.moveTo(this.center.x, this.center.y).moveAtAngle(angle, this.hw);
  }

  update() {
    this.setCenter();
    this.setAngle();
    this.moveTangentPoints();
  }
}

class Arms {
  tan: Tangent;
  la: Arm;
  ra: Arm;

  constructor({
    p1,
    p2,
    shoulderWidth,
    length,
    width,
    resolution,
    color,
    dpr,
  }: {
    p1: Link;
    p2: Link;
    shoulderWidth: number;
    length: number;
    width: number;
    resolution: number;
    color: string;
    dpr: number;
  }) {
    this.tan = new Tangent({ p1, p2, width: shoulderWidth, dpr });
    const config = { length, width, resolution, color, dpr };
    this.la = new Arm({ ...config, joint: this.tan.t1 });
    this.ra = new Arm({ ...config, joint: this.tan.t2 });
  }

  draw = (canvas: Canvas) => {
    this.la.draw(canvas);
    this.ra.draw(canvas);
  };

  update = (canvas: Canvas) => {
    const fy = Math.abs(Math.sin(canvas.tick / 40)) * -1 - 1;
    const sin = Math.sin(canvas.tick / 100);
    this.tan.update();

    for (const point of this.la.points) {
      point.applyForce(sin * 0.1 - 1, fy);
      point.update(canvas);
    }

    for (const point of this.ra.points) {
      point.applyForce(sin * 0.1 + 1, fy);
      point.update(canvas);
    }
  };
}

class Eye {
  color: string;
  pupilColor: string;
  size: number;
  theta = 0;
  position: Point;
  pupil: Spring;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;

  constructor({
    size,
    position,
    theta,
    color,
    pupilColor,
  }: {
    size: number;
    position: Point;
    theta: number;
    color: string;
    pupilColor: string;
  }) {
    this.color = color;
    this.pupilColor = pupilColor;
    this.size = size;
    this.position = position;
    this.pupil = new Spring({
      x: 0,
      y: 0,
      elasticity: 0.5,
      damping: 0.3,
      mass: 30,
    });
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = size;
    this.ctx = context2d(this.canvas);
    this.setTheta(theta);
    this.drawLocal();
  }

  setTheta(theta: number) {
    this.theta = theta + Math.PI / 2;
  }

  drawLocal() {
    const { ctx, size } = this;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(this.theta);

    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2, true);
    ctx.clip();

    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = this.pupilColor;
    ctx.beginPath();
    ctx.arc(this.pupil.x, this.pupil.y, size / 4, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.translate(-size / 2, -size / 2);
    ctx.fillStyle = this.color;
    ctx.fillRect(0, 0, size, size / 3);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, size, size / 3);
    ctx.restore();
  }

  draw = ({ ctx }: Canvas) => {
    this.drawLocal();
    ctx.drawImage(
      this.canvas,
      this.position.x - this.size / 2,
      this.position.y - this.size / 2,
      this.size,
      this.size,
    );
  };

  update = (theta: number) => {
    this.setTheta(theta);
    this.pupil.update({});
  };
}

class Eyes {
  tan: Tangent;
  li: Eye;
  ri: Eye;
  ct1: Point | null = null;
  ct2: Point | null = null;

  constructor({
    p1,
    p2,
    width,
    size,
    color,
    pupilColor,
    dpr,
  }: {
    p1: Link;
    p2: Link;
    width: number;
    size: number;
    color: string;
    pupilColor: string;
    dpr: number;
  }) {
    this.tan = new Tangent({ p1, p2, width, dpr });
    this.li = new Eye({
      size,
      color,
      pupilColor,
      position: this.tan.t1,
      theta: this.tan.theta,
    });
    this.ri = new Eye({
      size,
      color,
      pupilColor,
      position: this.tan.t2,
      theta: this.tan.theta,
    });
  }

  setVelocity() {
    if (!this.ct1 || !this.ct2) return;

    const [ldx, ldy] = moved(this.tan.t1, this.ct1);
    const [rdx, rdy] = moved(this.tan.t2, this.ct2);
    this.li.pupil.applyForce(-ldx, -ldy);
    this.ri.pupil.applyForce(-rdx, -rdy);
  }

  draw = (canvas: Canvas) => {
    this.li.draw(canvas);
    this.ri.draw(canvas);
  };

  update = () => {
    this.ct1 = this.tan.t1.clone();
    this.ct2 = this.tan.t2.clone();
    const { theta } = this.tan;
    this.tan.update();
    this.setVelocity();
    this.li.update(theta);
    this.ri.update(theta);
  };
}

class Mouth {
  tan: Tangent;
  lip: Spring;
  mouthColor: string;
  size: number;
  width: number;
  mouthLeft: Point;
  mouthRight: Point;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  ct: Point | null = null;

  constructor({
    p1,
    p2,
    size,
    mouthColor,
    dpr,
  }: {
    p1: Link;
    p2: Link;
    size: number;
    mouthColor: string;
    dpr: number;
  }) {
    this.tan = new Tangent({ p1, p2, width: size, dpr });
    this.mouthColor = mouthColor;
    this.size = size + size * 4;
    this.width = size * 1.5;
    const off = -this.width / 2;

    this.lip = new Spring({
      x: this.width / 2 + off,
      y: this.width + off,
      elasticity: 0.6,
      damping: 0.1,
      mass: 15,
    });
    this.mouthLeft = new Point(off, this.width / 2 + off);
    this.mouthRight = new Point(this.width + off, this.width / 2 + off);
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = this.size;
    this.ctx = context2d(this.canvas);
    this.drawLocal();
  }

  drawLocal() {
    const { ctx, size } = this;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(this.tan.theta - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(this.mouthLeft.x, this.mouthLeft.y);
    ctx.quadraticCurveTo(
      this.mouthLeft.x,
      this.mouthLeft.y + this.lip.y,
      this.lip.x,
      this.lip.y,
    );
    ctx.quadraticCurveTo(
      this.mouthRight.x,
      this.mouthRight.y + this.lip.y,
      this.mouthRight.x,
      this.mouthRight.y,
    );
    ctx.closePath();
    ctx.fillStyle = this.mouthColor;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'white';
    ctx.fillRect(
      this.mouthLeft.x,
      this.mouthLeft.y,
      this.width * 2,
      this.width / 7,
    );
    ctx.restore();
  }

  setVelocity() {
    if (!this.ct) return;
    const [, dy] = moved(this.tan.center, this.ct);
    this.lip.applyForce(0, -dy * 2);
  }

  draw = ({ ctx }: Canvas) => {
    this.drawLocal();
    ctx.drawImage(
      this.canvas,
      this.tan.center.x - this.size / 2,
      this.tan.center.y - this.size / 2,
      this.size,
      this.size,
    );
  };

  update = () => {
    this.ct = this.tan.center.clone();
    this.tan.update();
    this.setVelocity();
    this.lip.update({});
  };
}

class TubeDude extends Entity {
  body: Body;
  arms: Arms;
  eyes: Eyes;
  mouth: Mouth;

  constructor({
    position,
    width,
    height,
    color: dudeColor,
    mouthColor,
    pupilColor,
    resolution,
    dpr,
  }: {
    position: Point;
    width: number;
    height: number;
    color: string;
    mouthColor: string;
    pupilColor: string;
    resolution: number;
    dpr: number;
  }) {
    super();
    const pointAmt = Math.round(height / resolution);
    this.body = new Body({
      color: dudeColor,
      width,
      height,
      position,
      resolution,
      dpr,
    });
    this.arms = new Arms({
      p1: spinePoint(this.body.spine, Math.round(pointAmt * 0.6)),
      p2: spinePoint(this.body.spine, Math.round(pointAmt * 0.6) + 1),
      shoulderWidth: width / 1.4,
      length: height * 0.5,
      width: width / 4,
      resolution,
      color: dudeColor,
      dpr,
    });
    this.eyes = new Eyes({
      p1: spinePoint(this.body.spine, Math.round(pointAmt * 0.8)),
      p2: spinePoint(this.body.spine, Math.round(pointAmt * 0.8) + 1),
      color: dudeColor,
      pupilColor,
      size: width / 3.5,
      width: width / 2,
      dpr,
    });
    this.mouth = new Mouth({
      p1: spinePoint(this.body.spine, Math.round(pointAmt * 0.8)),
      p2: spinePoint(this.body.spine, Math.round(pointAmt * 0.8) - 1),
      size: width / 3.5,
      mouthColor,
      dpr,
    });
  }

  draw = (canvas: Canvas) => {
    this.body.draw(canvas);
    this.eyes.draw(canvas);
    this.mouth.draw(canvas);
    this.arms.draw(canvas);
  };

  update = (canvas: Canvas) => {
    this.body.update(canvas);
    this.arms.update(canvas);
    this.mouth.update();
    this.eyes.update();
  };
}

function spinePoint(spine: Link[], index: number): Link {
  const point = spine[index];
  if (!point) {
    throw new Error(`Tube dude spine is missing point ${index}`);
  }
  return point;
}

class Background extends Entity {
  color: string;

  constructor(fill: string) {
    super();
    this.color = fill;
  }

  draw = ({ ctx, bounds }: Canvas) => {
    ctx.fillStyle = this.color;
    ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
  };
}

class Cursor extends Entity {
  radius: number;
  lineWidth: number;
  strokeStyle: string;
  private readonly pi2 = Math.PI * 2;

  constructor(strokeStyle: string, radius: number, lineWidth: number) {
    super();
    this.strokeStyle = strokeStyle;
    this.radius = radius;
    this.lineWidth = lineWidth;
  }

  draw = ({ ctx, pointer }: Canvas) => {
    if (!pointer || !pointer.lastPosition) return;

    ctx.strokeStyle = this.strokeStyle;
    ctx.lineWidth = this.lineWidth;
    ctx.beginPath();
    ctx.arc(
      pointer.position.x,
      pointer.position.y,
      this.radius,
      0,
      this.pi2,
      true,
    );
    ctx.closePath();
    ctx.stroke();
  };
}

class TubeDudesSketch extends Entity {
  private background: Background | null = null;
  private dudes: TubeDude[] = [];
  private cursor: Cursor | null = null;
  private width = 0;
  private height = 0;

  setup = (canvas: Canvas) => {
    this.rebuild(canvas);
  };

  resize = (canvas: Canvas) => {
    if (canvas.bounds.w === this.width && canvas.bounds.h === this.height) {
      return;
    }
    this.rebuild(canvas);
  };

  draw = (canvas: Canvas) => {
    this.background?.draw(canvas);
    for (const dude of this.dudes) dude.draw(canvas);
    this.cursor?.draw(canvas);
  };

  update = (canvas: Canvas) => {
    for (const dude of this.dudes) dude.update(canvas);
  };

  private rebuild(canvas: Canvas) {
    const { bounds, dpr } = canvas;
    if (bounds.w < 2 || bounds.h < 2) return;

    this.width = bounds.w;
    this.height = bounds.h;

    const bottomCenter = new Point(bounds.w / 2, bounds.h);
    const width = Math.max(bounds.w, bounds.h) / 15;
    const resolution = bounds.h / 30;
    const shared = {
      mouthColor: color.mouth,
      pupilColor: color.pupil,
      resolution,
      dpr,
      width,
    };

    this.background = new Background(color.bg);
    this.dudes = [
      new TubeDude({
        ...shared,
        position: bottomCenter.clone().move(bounds.w / 6, 0),
        color: color.dude1,
        height: bounds.h * 0.5,
      }),
      new TubeDude({
        ...shared,
        position: bottomCenter.clone().move(-bounds.w / 6, 0),
        color: color.dude2,
        height: bounds.h * 0.55,
      }),
      new TubeDude({
        ...shared,
        position: bottomCenter.clone(),
        color: color.dude3,
        height: bounds.h * 0.6,
      }),
    ];
    this.cursor = new Cursor(color.cursor, 10 * dpr, 2 * dpr);
  }
}

export const stage = {
  background: color.bg,
} satisfies SketchStage;

export function createSketch() {
  return [new TubeDudesSketch()];
}
