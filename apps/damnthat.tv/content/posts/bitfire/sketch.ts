import { type Canvas, utils } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

const BACKGROUND = '#222';
const FLAME_COLOR_DEPTH = 24;
const FLAME_COLOR_STOPS: Array<[number, string]> = [
  [0, 'lavender'],
  [0.1, 'yellow'],
  [0.3, 'gold'],
  [0.5, 'hotpink'],
  [0.6, 'tomato'],
  [0.8, 'darkslateblue'],
  [1, BACKGROUND],
];
const SPREAD_FROM = [
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'bottom',
  'left',
  'left',
  'right',
  'right',
  'top',
] as const;

type Side = (typeof SPREAD_FROM)[number];

function flameColors(size: number) {
  const sample = document.createElement('canvas');
  const context = sample.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2d context is unavailable');
  }

  sample.width = size;
  sample.height = 1;
  const gradient = context.createLinearGradient(0, 0, size, 0);
  for (const [offset, color] of FLAME_COLOR_STOPS) {
    gradient.addColorStop(offset, color);
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, 1);

  return Array.from({ length: size }, (_, x) => {
    const data = context.getImageData(x, 0, 1, 1).data;
    return `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
  });
}

class Pixel {
  x: number;
  y: number;
  idx: number;
  colors: string[];
  cell: number;
  top?: Pixel;
  left?: Pixel;
  bottom?: Pixel;
  right?: Pixel;

  constructor(
    x: number,
    y: number,
    colors: string[],
    idx: number,
    cell: number,
  ) {
    this.x = x;
    this.y = y;
    this.colors = colors;
    this.idx = idx;
    this.cell = cell;
  }

  setSides(sides: {
    top?: Pixel;
    left?: Pixel;
    bottom?: Pixel;
    right?: Pixel;
  }) {
    this.top = sides.top;
    this.left = sides.left;
    this.bottom = sides.bottom;
    this.right = sides.right;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.colors[this.idx] ?? BACKGROUND;
    ctx.fillRect(this.x, this.y, this.cell, this.cell);
  }

  update() {
    const side: Side =
      SPREAD_FROM[utils.getRandomInt(0, SPREAD_FROM.length - 1)] ?? 'bottom';
    const dest = this[side];

    if (dest && dest.idx < this.idx) {
      this.idx = dest.idx + utils.getRandomInt(-1, 4);
    } else {
      this.idx += 1;
    }

    if (this.idx > this.colors.length - 1) {
      this.idx = this.colors.length - 1;
    } else if (this.idx < 0) {
      this.idx = 0;
    }
  }
}

class BitfireSketch {
  pixels: Pixel[][] = [];
  rows = 0;
  columns = 0;
  width = 0;
  height = 0;

  setup = (canvas: Canvas) => {
    this.createMatrix(canvas);
  };

  resize = (canvas: Canvas) => {
    this.createMatrix(canvas);
  };

  draw = ({ ctx, pointer, tick, bounds, dpr }: Canvas) => {
    let column: number;
    let row: number;

    if (pointer && pointer.lastPosition) {
      column = Math.floor(pointer.position.x / this.cell);
      row = Math.floor(pointer.position.y / this.cell);
    } else {
      const angle = tick / 10;
      const radius = bounds.h / 4;
      column = Math.floor(
        (bounds.center.x + Math.sin(angle) * radius) / this.cell,
      );
      row = Math.floor(
        (bounds.center.y + Math.cos(angle) * radius) / this.cell,
      );
    }

    for (let y = 0; y < this.rows; y += 1) {
      for (let x = 0; x < this.columns; x += 1) {
        const pixel = this.pixels[y]?.[x];
        if (!pixel) continue;
        if (row === y && column === x) pixel.idx = 0;
        pixel.draw(ctx);
        pixel.update();
      }
    }

    this.drawPointer(ctx, pointer, dpr);
  };

  drawPointer(
    ctx: CanvasRenderingContext2D,
    pointer: Canvas['pointer'],
    dpr: number,
  ) {
    if (!pointer || !pointer.lastPosition) return;

    ctx.beginPath();
    ctx.arc(pointer.position.x, pointer.position.y, 10 * dpr, 0, Math.PI * 2);
    ctx.lineWidth = 2 * dpr;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  }

  cell = 8;

  createMatrix(canvas: Canvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height)) return;

    this.width = w;
    this.height = h;
    this.cell = 8 * canvas.dpr;
    const colors = flameColors(FLAME_COLOR_DEPTH);
    this.rows = Math.ceil(h / this.cell);
    this.columns = Math.ceil(w / this.cell);
    this.pixels = Array.from({ length: this.rows }, (_, y) =>
      Array.from({ length: this.columns }, (_, x) => {
        return new Pixel(
          x * this.cell,
          y * this.cell,
          colors,
          y >= this.rows - 2 ? 0 : colors.length - 1,
          this.cell,
        );
      }),
    );

    for (let y = 0; y < this.rows; y += 1) {
      for (let x = 0; x < this.columns; x += 1) {
        this.pixels[y]?.[x]?.setSides({
          top: this.pixels[y - 1]?.[x],
          left: this.pixels[y]?.[x - 1],
          bottom: this.pixels[y + 1]?.[x],
          right: this.pixels[y]?.[x + 1],
        });
      }
    }
  }
}

export const stage = {
  background: BACKGROUND,
} satisfies SketchStage;

export function createSketch() {
  return [new BitfireSketch()];
}
