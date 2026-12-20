import {
  Bounds,
  Entity,
  Point,
  Segment,
  type Canvas,
  utils,
} from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const { clamp, getRandomFloat, getRandomInt, scaleBetween } = utils;

const BACKGROUND = '#6574ff';
const COLORS = {
  white: '#ffffff',
  ghost: '#edf8ff',
  ghostShade: '#dce6fa',
  softy: '#f5b8b5',
  fab: '#fffb74',
  miami: '#72dbde',
  lit: '#ff714c',
  lunar: '#665b85',
  pepto: '#ea94ba',
};
const SHAPE_COLORS = [COLORS.miami, COLORS.fab, COLORS.lit, COLORS.pepto];
const SHAPE_TYPES = ['TRIANGLE', 'ZIGZAG', 'RING'] as const;

type ShapeType = (typeof SHAPE_TYPES)[number];

type PointLike = {
  x: number;
  y: number;
};

type Ray = {
  a: PointLike;
  b: PointLike;
};

type Intersection = {
  x: number;
  y: number;
  param: number;
  angle: number;
};

function pointGenerator(bounds: Bounds) {
  const x = getRandomInt(bounds.x, bounds.x + bounds.w);
  const y = getRandomInt(bounds.y, bounds.y + bounds.h);
  return new Point(x, y);
}

function randomPositionOutsideBounds(bounds: Bounds, itemBounds: Bounds) {
  const randPt = pointGenerator(bounds);
  const [dx, dy] = randPt.delta(bounds.center);
  const axisHorizontal = dx <= dy;

  let x = randPt.x;
  let y = randPt.y;
  if (axisHorizontal) {
    if (randPt.x <= bounds.center.x) {
      x = bounds.x - itemBounds.w;
    }
    if (randPt.x > bounds.center.x) {
      x = bounds.x + bounds.w;
    }
  } else {
    if (randPt.y <= bounds.center.y) {
      y = bounds.y - itemBounds.h;
    }
    if (randPt.y > bounds.center.y) {
      y = bounds.y + bounds.h;
    }
  }

  return new Point(x, y);
}

function getMinFromPoints(p1: PointLike, p2: PointLike) {
  return new Point(Math.min(p1.x, p2.x), Math.min(p1.y, p2.y));
}

function getMaxFromPoints(p1: PointLike, p2: PointLike) {
  return new Point(Math.max(p1.x, p2.x), Math.max(p1.y, p2.y));
}

function createBoundsFromSegments(segments: Segment[]) {
  const points = segments.reduce<Point[]>((acc, cur) => {
    acc.push(cur.p1, cur.p2);
    return acc;
  }, []);

  const minP = points.reduce((acc, cur) => getMinFromPoints(acc, cur));
  const maxP = points.reduce((acc, cur) => getMaxFromPoints(acc, cur));
  const [width, height] = minP.delta(maxP);
  return new Bounds(minP.x, minP.y, width, height);
}

// https://github.com/ncase/sight-and-light
function getIntersection(ray: Ray, segment: Segment): Intersection | null {
  const r_px = ray.a.x;
  const r_py = ray.a.y;
  const r_dx = ray.b.x - ray.a.x;
  const r_dy = ray.b.y - ray.a.y;
  const s_px = segment.a.x;
  const s_py = segment.a.y;
  const s_dx = segment.b.x - segment.a.x;
  const s_dy = segment.b.y - segment.a.y;
  const r_mag = Math.sqrt(r_dx * r_dx + r_dy * r_dy);
  const s_mag = Math.sqrt(s_dx * s_dx + s_dy * s_dy);
  if (r_dx / r_mag == s_dx / s_mag && r_dy / r_mag == s_dy / s_mag) {
    return null;
  }
  const T2 =
    (r_dx * (s_py - r_py) + r_dy * (r_px - s_px)) / (s_dx * r_dy - s_dy * r_dx);
  const T1 = (s_px + s_dx * T2 - r_px) / r_dx;
  if (T1 < 0) return null;
  if (T2 < 0 || T2 > 1) return null;
  return {
    x: r_px + r_dx * T1,
    y: r_py + r_dy * T1,
    param: T1,
    angle: 0,
  };
}

function within(min: number, max: number, val: number) {
  return val > min && val < max;
}

function wrap(min: number, max: number, value: number) {
  const maxLessMin = max - min;
  return ((((value - min) % maxLessMin) + maxLessMin) % maxLessMin) + min;
}

function getSightPolygon(
  sightX: number,
  sightY: number,
  segments: Segment[],
  originAngle: number,
  spread: number,
) {
  const points = segments.reduce<PointLike[]>(
    (acc, cur) => [...acc, cur.a, cur.b],
    [],
  );

  const pi = Math.PI;
  const normMin = pi;
  const norm = pi + spread;
  const normMax = pi + spread * 2;

  const uniquePoints = ((items: PointLike[]) => {
    const set: Record<string, true> = {};
    return items.filter((p) => {
      const key = `${p.x},${p.y}`;
      if (key in set) {
        return false;
      }
      set[key] = true;
      return true;
    });
  })(points);

  const uniqueAngles = [normMin, normMax];

  uniquePoints.forEach((point) => {
    const angle = Math.atan2(point.y - sightY, point.x - sightX);
    const normAngle = wrap(-pi, pi, angle - originAngle) + norm;

    if (within(normMin, normMax, normAngle)) {
      uniqueAngles.push(normAngle - 0.00001, normAngle, normAngle + 0.00001);
    }
  });

  const sightOrigin = { x: sightX, y: sightY };
  const intersects: Intersection[] = [];

  for (let j = 0; j < uniqueAngles.length; j++) {
    const angle = uniqueAngles[j]! + originAngle - norm;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const ray = {
      a: { x: sightX, y: sightY },
      b: { x: sightX + dx, y: sightY + dy },
    };
    let closestIntersect: Intersection | null = null;
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      if (!segment) continue;
      const intersect = getIntersection(ray, segment);
      if (!intersect) continue;
      if (!closestIntersect || intersect.param < closestIntersect.param) {
        closestIntersect = intersect;
      }
    }
    if (!closestIntersect) continue;
    closestIntersect.angle = angle;
    intersects.push(closestIntersect);
  }

  const sorted = intersects.sort((a, b) => a.angle - b.angle);
  return [sightOrigin, ...sorted];
}

class SceneBounds extends Bounds {
  segments: Segment[];
  replaceMe = true;

  constructor(x: number, y: number, w: number, h: number) {
    super(x, y, w, h);
    this.segments = [
      new Segment(new Point(x, y), new Point(x + w, y)),
      new Segment(new Point(x + w, y), new Point(x + w, y + h)),
      new Segment(new Point(x + w, y + h), new Point(x, y + h)),
      new Segment(new Point(x, y + h), new Point(x, y)),
    ];
  }

  draw = ({ ctx }: Canvas) => {
    ctx.beginPath();
    this.segments.forEach((seg, i) => {
      if (i === 0) {
        ctx.moveTo(...seg.p1.position);
        ctx.lineTo(...seg.p2.position);
      } else {
        ctx.lineTo(...seg.p2.position);
      }
    });
  };

  update = (_canvas: Canvas) => {};
}

class Shape {
  type: ShapeType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  dpr: number;
  segments: Segment[] = [];
  bounds: Bounds;
  entered = false;
  dead = false;

  constructor(config: {
    type: ShapeType;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    dpr: number;
  }) {
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.vx = config.vx;
    this.vy = config.vy;
    this.color = config.color;
    this.dpr = config.dpr;
    this.bounds = new Bounds(config.x, config.y, 0, 0);
    this.createShapes();
  }

  createShapes() {
    switch (this.type) {
      case 'ZIGZAG':
        this.createZigZag();
        return;
      case 'TRIANGLE':
        this.createTriangle();
        return;
      case 'RING':
        this.createRing();
        return;
    }
  }

  moveTo(x: number, y: number) {
    const dx = x - this.x;
    const dy = y - this.y;
    this.x = x;
    this.y = y;
    this.segments.forEach((seg) => seg.move(dx, dy));
    this.bounds.moveTo(x, y);
  }

  updateBoundsFromSegments() {
    this.bounds = createBoundsFromSegments(this.segments);
    this.x = this.bounds.x;
    this.y = this.bounds.y;
  }

  addSegment(prevPoint: Point, nextPoint: Point) {
    this.segments.push(
      new Segment(
        new Point(prevPoint.x, prevPoint.y),
        new Point(nextPoint.x, nextPoint.y),
      ),
    );
  }

  createRing() {
    const turns = 6;
    const rad = (2 * Math.PI) / turns;
    const dist = getRandomFloat(5, 30) * this.dpr;
    const start = new Point(this.x, this.y);
    let i = 0;
    while (i < turns) {
      const angle = rad * i;
      const prevPoint = i === 0 ? start : this.segments[i - 1]!.p2;
      const nextPoint = prevPoint.clone().moveAtAngle(angle, dist);
      this.addSegment(prevPoint, nextPoint);
      ++i;
    }

    this.updateBoundsFromSegments();
  }

  createTriangle() {
    const turns = 3;
    const sa = getRandomFloat(-Math.PI, Math.PI);
    const rad = (Math.PI * 2) / 3;
    const dist = getRandomFloat(10, 40) * this.dpr;
    const start = new Point(this.x, this.y);
    let i = 0;
    while (i < turns) {
      const angle = rad * i + sa;
      const prevPoint = i === 0 ? start : this.segments[i - 1]!.p2;
      const nextPoint = prevPoint.clone().moveAtAngle(angle, dist);
      this.addSegment(prevPoint, nextPoint);
      ++i;
    }
    this.updateBoundsFromSegments();
  }

  createZigZag() {
    const turns = getRandomInt(2, 7);
    const sa = getRandomFloat(-Math.PI, Math.PI);
    const ta = getRandomFloat(Math.PI / 6, Math.PI / 4);
    const dist1 = getRandomFloat(15, 30) * this.dpr;
    const dist2 = getRandomFloat(10, 25) * this.dpr;
    const start = new Point(this.x, this.y);

    let i = 0;
    while (i < turns) {
      const even = i % 2 === 0;
      const dist = even ? dist1 : dist2;
      const angle = even ? sa - ta : sa + ta;
      const prevPoint = i === 0 ? start : this.segments[i - 1]!.p2;
      const nextPoint = prevPoint.clone().moveAtAngle(angle, dist);
      this.addSegment(prevPoint, nextPoint);
      ++i;
    }

    this.updateBoundsFromSegments();
  }

  drawZigZag({ ctx, dpr }: Canvas) {
    ctx.beginPath();
    this.segments.forEach((seg, i) => {
      if (i === 0) {
        ctx.moveTo(...seg.p1.position);
        ctx.lineTo(...seg.p2.position);
      } else {
        ctx.lineTo(...seg.p2.position);
      }
    });
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 5 * dpr;
    ctx.stroke();
  }

  drawPoly({ ctx }: Canvas) {
    ctx.beginPath();
    this.segments.forEach((seg, i) => {
      if (i === 0) {
        ctx.moveTo(...seg.p1.position);
        ctx.lineTo(...seg.p2.position);
      } else {
        ctx.lineTo(...seg.p2.position);
      }
    });
    ctx.closePath();
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  drawRing({ ctx, dpr }: Canvas) {
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 6 * dpr;
    ctx.beginPath();
    ctx.arc(
      this.bounds.center.x,
      this.bounds.center.y,
      this.bounds.hw,
      0,
      2 * Math.PI,
      false,
    );
    ctx.closePath();
    ctx.stroke();
  }

  draw = (canvas: Canvas) => {
    switch (this.type) {
      case 'ZIGZAG':
        this.drawZigZag(canvas);
        return;
      case 'TRIANGLE':
        this.drawPoly(canvas);
        return;
      case 'RING':
        this.drawRing(canvas);
        return;
    }
  };

  update = (_canvas: Canvas) => {
    this.bounds.move(this.vx, this.vy);
    this.segments.forEach((seg) => {
      seg.move(this.vx, this.vy);
    });
  };
}

class Projector extends Entity {
  x: number;
  y: number;
  r: number;
  baseWidth: number;
  shadowWidth: number;
  innerR: number;
  angle = 0;
  norm = 0;
  center: Point;
  source: Point;
  base: Point;
  baseLeft: Point;
  baseRight: Point;
  pointer: Point;
  maxDist: number;
  moveDist: number;

  constructor({
    radius = 100,
    p1,
    p2,
  }: {
    radius?: number;
    p1: Point;
    p2: Point;
  }) {
    super();
    this.x = p1.x;
    this.y = p1.y;
    this.r = radius;
    this.baseWidth = this.r / 2;
    this.shadowWidth = this.r * 2;
    this.innerR = this.r * 0.2;
    this.center = p1.clone();
    this.source = p1.clone();
    this.base = p2;
    this.baseLeft = p2.clone().move(-this.baseWidth / 2, 0);
    this.baseRight = p2.clone().move(this.baseWidth / 2, 0);
    this.pointer = p1.clone();
    this.maxDist = this.center.distance(new Point(0, 0));
    this.moveDist = this.r - this.innerR - this.r / 10;
  }

  getWhiteGradient(
    ctx: CanvasRenderingContext2D,
    center = this.source,
    radius = this.r,
  ) {
    const rx = center.x;
    const ry = center.y;
    const gradient = ctx.createRadialGradient(rx, ry, radius, rx, ry, 0);
    gradient.addColorStop(1, COLORS.white);
    gradient.addColorStop(0.5, COLORS.ghost);
    gradient.addColorStop(0, COLORS.ghostShade);
    return gradient;
  }

  getPinkGradient(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
  ) {
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(1, COLORS.softy);
    gradient.addColorStop(0, COLORS.pepto);
    return gradient;
  }

  drawBase(ctx: CanvasRenderingContext2D) {
    ctx.strokeStyle = COLORS.pepto;
    ctx.lineWidth = this.baseWidth;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.base.x, this.base.y);
    ctx.stroke();
  }

  drawBaseShadow(ctx: CanvasRenderingContext2D) {
    const h = this.toValue(ctx.canvas.height);
    const x = this.center.x - this.pointer.x;
    ctx.fillStyle = COLORS.lunar;
    ctx.beginPath();
    ctx.moveTo(this.baseLeft.x, this.baseLeft.y);
    ctx.lineTo(this.baseRight.x, this.baseRight.y);
    ctx.lineTo(this.baseRight.x + x + this.shadowWidth, h);
    ctx.lineTo(this.baseLeft.x + x - this.shadowWidth, h);
    ctx.closePath();
    ctx.fill();
  }

  drawWhites(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.getWhiteGradient(ctx);
    ctx.beginPath();
    ctx.arc(this.center.x, this.center.y, this.r, 0, 2 * Math.PI, false);
    ctx.closePath();
    ctx.fill();
  }

  drawPupil(ctx: CanvasRenderingContext2D) {
    const { x, y } = this.source;
    ctx.strokeStyle = COLORS.lunar;
    ctx.lineWidth = this.innerR / 3;
    ctx.fillStyle = COLORS.miami;
    ctx.beginPath();
    ctx.arc(x, y, this.innerR, 0, 2 * Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  drawBaseTop(ctx: CanvasRenderingContext2D) {
    const w = this.r;
    const h = this.r / 4;
    const x2 = this.center.x - w / 2;
    const y2 = this.center.y + this.r - h * 0.55;
    ctx.fillStyle = this.getPinkGradient(ctx, x2, y2, w);
    ctx.fillRect(x2, y2, w, h);
  }

  draw = ({ ctx }: Canvas) => {
    this.drawBaseShadow(ctx);
    this.drawBase(ctx);
    this.drawWhites(ctx);
    this.drawPupil(ctx);
    this.drawBaseTop(ctx);
  };

  update = ({ pointer, bounds, tick }: Canvas) => {
    const lerp = 0.3;
    const target =
      pointer && pointer.lastPosition
        ? pointer.position
        : new Point(
            bounds.w / 2 + Math.cos(tick / 45) * bounds.w * 0.28,
            bounds.h / 2 + Math.sin(tick / 55) * bounds.h * 0.22,
          );

    this.pointer = this.pointer.lerp(target, lerp);
    this.angle = this.center.angleRadians(this.pointer);

    const dist = this.pointer.distance(this.center);
    this.norm = clamp(scaleBetween(dist, 0, 1, 0, this.maxDist), 0, 1);

    const moveDist = this.norm * this.moveDist;
    const dest = this.center.clone().moveAtAngle(this.angle, moveDist);
    this.source = this.source.lerp(dest, lerp);
  };
}

type SceneItem = SceneBounds | Shape;

class VisionSketch {
  w = 0;
  h = 0;
  numberOfShapes = 0;
  projector: Projector | null = null;
  bounds: Bounds | null = null;
  shapes: SceneItem[] = [];

  setupScene(context: Canvas) {
    const width = context.canvas.clientWidth;
    const height = context.canvas.clientHeight;
    const w = width * context.dpr;
    const h = height * context.dpr;
    if (w < 2 || h < 2) return;

    this.w = w;
    this.h = h;
    this.numberOfShapes = Math.ceil(Math.max(width, height) / 100);

    const r = Math.max(width, height);
    this.projector = new Projector({
      radius: r / 20,
      p1: new Point(w / 2, h - h * 0.5),
      p2: new Point(w / 2, h - h * 0.15),
    });

    this.bounds = new Bounds(0, 0, w, h);
    const sceneShape = new SceneBounds(0, 0, w, h);

    if (this.shapes.length === 0) {
      this.shapes = [sceneShape];
      let i = 0;
      while (i < this.numberOfShapes) {
        this.addShape(context, true);
        i++;
      }
    } else {
      this.shapes = [
        ...this.shapes.filter(
          (shape) => !(shape instanceof SceneBounds && shape.replaceMe),
        ),
        sceneShape,
      ];
    }
  }

  getGradient(ctx: CanvasRenderingContext2D, center: PointLike, norm: number) {
    const radius = Math.max(this.w, this.h);
    const rx = center.x;
    const ry = center.y;
    const gradient = ctx.createRadialGradient(rx, ry, radius, rx, ry, 0);
    const alpha = 0.8 * norm;
    gradient.addColorStop(1, `rgba(244, 200, 219, ${alpha})`);
    gradient.addColorStop(0, 'rgba(244, 200, 219, 0)');
    return gradient;
  }

  drawLight(ctx: CanvasRenderingContext2D) {
    if (!this.projector) return;
    const mouse = this.projector.source;
    const angle = this.projector.angle;
    const norm = this.projector.norm || 0;
    const spread = (Math.PI / 6) * (1 - norm) + 0.05;
    const segments = this.shapes.reduce<Segment[]>(
      (acc, shape) => acc.concat(shape.segments),
      [],
    );
    const polygon = getSightPolygon(mouse.x, mouse.y, segments, angle, spread);

    if (polygon.length) {
      ctx.fillStyle = this.getGradient(ctx, mouse, norm);
      ctx.beginPath();
      ctx.moveTo(polygon[0]!.x, polygon[0]!.y);
      polygon.forEach((p) => {
        ctx.lineTo(p.x, p.y);
      });
      ctx.fill();
    }
  }

  addShape(context: Canvas, isInsideBounds = false) {
    if (!this.bounds) return;

    const type = SHAPE_TYPES[getRandomInt(0, SHAPE_TYPES.length - 1)];
    const color = SHAPE_COLORS[getRandomInt(0, SHAPE_COLORS.length - 1)];
    if (!type || !color) return;

    const shape = new Shape({
      type,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      color,
      dpr: context.dpr,
    });

    const startPosition = isInsideBounds
      ? pointGenerator(this.bounds)
      : randomPositionOutsideBounds(this.bounds, shape.bounds);
    const destPosition = pointGenerator(this.bounds);
    const [vx, vy] = startPosition.delta(destPosition);

    shape.moveTo(startPosition.x, startPosition.y);

    const speed =
      Math.max(shape.bounds.w, shape.bounds.h) /
      Math.max(this.bounds.w, this.bounds.h);

    shape.vx = vx * 0.02 * speed;
    shape.vy = vy * 0.02 * speed;

    this.shapes.push(shape);
  }

  updateShapes(context: Canvas) {
    if (!this.bounds) return;

    this.shapes.forEach((shape) => {
      if (shape instanceof Shape) {
        const doesIntersectsBounds = this.bounds!.intersectsWith(shape.bounds);
        if (doesIntersectsBounds) {
          shape.entered = true;
        }
        if (!doesIntersectsBounds && shape.entered) {
          shape.dead = true;
        }
      }

      shape.update(context);
    });

    this.shapes = this.shapes.filter(
      (shape) => !(shape instanceof Shape && shape.dead),
    );

    if (this.shapes.length < this.numberOfShapes) {
      this.addShape(context);
    }
  }

  setup = (context: Canvas) => this.setupScene(context);

  resize = (context: Canvas) => this.setupScene(context);

  draw = (canvas: Canvas) => {
    const { ctx, bounds, pointer, dpr } = canvas;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(...bounds.params);
    this.projector?.draw(canvas);
    this.drawLight(ctx);
    this.shapes.forEach((shape) => shape.draw(canvas));

    if (!pointer || !pointer.lastPosition) return;
    ctx.beginPath();
    ctx.arc(pointer.position.x, pointer.position.y, 10 * dpr, 0, Math.PI * 2);
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = COLORS.white;
    ctx.stroke();
  };

  update = (context: Canvas) => {
    this.projector?.update(context);
    this.updateShapes(context);
  };
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new VisionSketch()];
}
