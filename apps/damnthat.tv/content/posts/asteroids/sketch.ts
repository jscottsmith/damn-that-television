import { type Canvas as CandybarCanvas } from '@gush/candybar';
import type { SketchStage } from '../../../lib/content/sketch';

let DPR = 1;
let GRID_CELL_SIZE = 80;
const ASTEROID_COUNT = 8;
const ASTEROID_MAX_SIZE = 10;
const ASTEROID_MIN_SIZE = 30;
const ASTEROID_SPEED = 2;
const DEMO = true;
const BACKGROUND = '#183070';

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2d context is unavailable');
  }
  return context;
}

class AsteroidsGame {
  [key: string]: any;

  constructor(canvas: HTMLCanvasElement, dpr: number) {
    this.canvas = canvas;
    this.dpr = dpr;
    DPR = dpr;
    GRID_CELL_SIZE = Math.max(1, canvas.width / 10);
    this.ctx = context2d(canvas);
    this.uniqueId = 0;
    this.tick = 0;
    this.shotDelay = false;

    this.handleKeydown = this.handleKeydown.bind(this);
    this.handleKeyup = this.handleKeyup.bind(this);

    this.setupListeners();
    this.setupKeys();
    this.setupSpatialGrid();
    this.addAsteroids();
    this.setupRocket();

    this.particles = [];
    this.bolts = [];
    if (DEMO) this.demo();
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeydown);
    window.removeEventListener('keyup', this.handleKeyup);
    clearTimeout(this.timer);
    clearTimeout(this.shotTimer);
  }

  step() {
    this.runDemo();
    this.drawBG();
    this.drawSpatialGrid();
    this.drawAsteroid();
    this.handleShooting();
    this.drawBolts();
    this.drawParticles();
    this.updateRocket();
    this.drawRocket();
    this.tick += 1;
  }

  demo() {
    this.demo1 = true;
    this.demo2 = false;

    this.timer = setTimeout(() => {
      this.demo1 = false;
      this.demo2 = true;

      this.timer = setTimeout(() => {
        this.demo2 = false;
      }, 1000);
    }, 1300);
  }

  addAsteroids() {
    this.asteroids = [];
    for (let i = 0; i < ASTEROID_COUNT; i++) {
      const x = getRandomInt(0, this.canvas.width);
      const y = getRandomInt(0, this.canvas.height);
      const vx = getRandomInt(
        -ASTEROID_SPEED * this.dpr,
        ASTEROID_SPEED * this.dpr,
      );
      const vy = getRandomInt(
        -ASTEROID_SPEED * this.dpr,
        ASTEROID_SPEED * this.dpr,
      );
      const size = getRandomInt(
        ASTEROID_MIN_SIZE * this.dpr,
        ASTEROID_MAX_SIZE * this.dpr,
      );

      this.uniqueId++;

      const asteroid = new Asteroid(x, y, vx, vy, size, this.uniqueId);
      this.asteroids.push(asteroid);
      this.spatialGrid.addEntity(asteroid);
    }
  }

  setupSpatialGrid() {
    this.spatialGrid = new SpatialGrid(
      0,
      0,
      this.canvas.width,
      this.canvas.height,
      GRID_CELL_SIZE,
    );
  }

  setupRocket() {
    this.rocket = new Rocket(
      this.canvas.width / 2,
      this.canvas.height / 2,
      15 * this.dpr,
    );
    this.spatialGrid.addEntity(this.rocket);
  }

  setupListeners() {
    window.addEventListener('keydown', this.handleKeydown);
    window.addEventListener('keyup', this.handleKeyup);
  }

  setupKeys() {
    this.keys = {
      space: false,
      up: false,
      down: false,
      right: false,
      left: false,
    };
  }
  handleKeydown(event) {
    // key event
    switch (event.keyCode) {
      case 32:
        this.keys.space = true;
        event.preventDefault();
        break;
      case 40:
        this.keys.down = true;
        event.preventDefault();
        break;
      case 39:
        this.keys.right = true;
        event.preventDefault();
        break;
      case 38:
        this.keys.up = true;
        event.preventDefault();
        break;
      case 37:
        this.keys.left = true;
        event.preventDefault();
        break;
    }
  }

  handleKeyup(event) {
    // key events
    switch (event.keyCode) {
      case 32:
        this.keys.space = false;
        break;
      case 40:
        this.keys.down = false;
        break;
      case 39:
        this.keys.right = false;
        break;
      case 38:
        this.keys.up = false;
        break;
      case 37:
        this.keys.left = false;
        break;
    }
  }

  handleShooting() {
    if (this.keys.space && !this.shotDelay) {
      // set a delay between shots
      this.shotDelay = true;

      let { x, y } = this.rocket.position;
      x = x + this.rocket.canvas.width / 2;
      y = y + this.rocket.canvas.height / 2;

      const rotation = this.rocket.rotation;
      const power = 40;
      const length = 70;

      // add bolt velocity to initial velocity
      const initialVelocity = this.rocket.velocity;
      const boltVelocity = movePointAtAngle(
        this.rocket.velocity,
        (rotation / 180) * Math.PI + Math.PI / 2,
        power,
      );
      const { x: vx, y: vy } = boltVelocity;

      // create a bolt
      const bolt = new Bolt(x, y, vx, vy, length, rotation);
      this.bolts.push(bolt);

      // cancel delay
      this.shotTimer = setTimeout(() => {
        this.shotDelay = false;
      }, 100);
    }
  }

  updateRocket() {
    if (this.keys.right) this.rocket.rotateClockwise();
    if (this.keys.left) this.rocket.rotateCounterClockwise();
    if (this.keys.up) {
      this.addParticles(this.rocket);
      this.rocket.accelerate();
    }
    if (this.keys.down) {
      this.addParticles(this.rocket);
      this.rocket.decelerate();
    }
    this.rocket.updatePosition();
    this.positionCheck(this.rocket);
    this.rocket.draw();
  }

  positionCheck(object) {
    const size = object.canvasSize || object.size;
    const { position } = object;

    if (position.x < -size) {
      object.position.x = this.canvas.width;
      object.bounds.x = this.canvas.width;
    }
    if (position.y < -size) {
      object.position.y = this.canvas.height;
      object.bounds.y = this.canvas.height;
    }
    if (position.x > this.canvas.width) {
      object.position.x = -size;
      object.bounds.x = -size;
    }
    if (position.y > this.canvas.height) {
      object.position.y = -size;
      object.bounds.y = -size;
    }
  }

  addParticles(object) {
    let { x, y } = object.position;
    x = x + object.bounds.width / 2;
    y = y + object.bounds.height / 2;
    let { x: vx, y: vy } = object.velocity;
    vx = vx;
    vy = vy;

    const particle = new Particle(x, y, vx, vy, 5 * this.dpr);
    this.particles.push(particle);
  }

  drawBolts() {
    if (!this.bolts.length) return;
    this.bolts.forEach((bolt, i) => {
      this.positionCheck(bolt);
      bolt.updatePosition();
      bolt.draw(this.ctx);
      bolt.check(this.ctx);
      if (bolt.dead) this.bolts.splice(i, 1);
    });
  }

  drawParticles() {
    if (!this.particles.length) return;
    this.particles.forEach((particle, i) => {
      this.positionCheck(particle);
      particle.updatePosition();
      particle.updateSize();
      particle.draw(this.ctx);
      if (particle.dead) this.particles.splice(i, 1);
    });
  }

  drawRocket() {
    this.ctx.drawImage(
      this.rocket.canvas,
      this.rocket.position.x,
      this.rocket.position.y,
      this.rocket.canvas.width,
      this.rocket.canvas.height,
    );
  }

  drawBG() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#271232');
    gradient.addColorStop(1, BACKGROUND);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawAsteroid() {
    this.asteroids.map((asteroid) => {
      asteroid.draw(this.ctx);
      asteroid.updatePosition(this.ctx);
    });
  }

  drawSpatialGrid() {
    this.spatialGrid.draw(this.ctx);
    this.spatialGrid.update(this.ctx);
    this.spatialGrid.queryForCollisionPairs();
  }

  runDemo() {
    if (this.demo1) {
      this.addParticles(this.rocket);
      this.rocket.rotateCounterClockwise();
      this.rocket.accelerate();
    }
    if (this.demo2) {
      this.addParticles(this.rocket);
      this.rocket.rotateClockwise();
      this.rocket.decelerate();
    }
  }
}

/*============================
 * Asteroid Class
 *===========================*/

class Asteroid {
  [key: string]: any;
  constructor(x, y, vx, vy, size, id) {
    this.id = id;
    this.size = size;
    this.velocity = {
      x: vx,
      y: vy,
    };
    this.position = {
      x,
      y,
    };

    // generates a random convex polygon
    this.points = generatePolygon(this.size / 2, this.size / 2, this.size, 6);
    this.bounds = this.getBounds();
    this.dead = false;
  }

  getBounds() {
    // loops through points to get min and max
    // values to determine the bounds of the asteroid
    let maxX = 0;
    let minX = 0;
    let maxY = 0;
    let minY = 0;

    this.points.forEach((point) => {
      if (point.x > maxX) maxX = point.x;
      if (point.x < minX) minX = point.x;
      if (point.y > maxY) maxY = point.y;
      if (point.y < minY) minY = point.y;
    });

    this.width = maxX - minX;
    this.height = maxY - minY;

    return {
      x: minX + this.position.x,
      y: minY + this.position.y,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  setupPoints() {
    // using generatePolygon() instead
    // this generates a random polygon thats not convex
    let r = 0;
    let angle = 0;
    for (var i = 1; i <= 6; i++) {
      angle += 0.3 + Math.random() * 0.3;
      if (angle > 2 * Math.PI) {
        //stop before it becomes convex
        break;
      }
      r = 5 + Math.random() * 100 + Math.random() * 50;
      this.points.push({
        x: i - 1 + r * Math.cos(angle),
        y: i - 1 + r * Math.sin(angle),
      });
    }
  }

  updatePosition(ctx) {
    // tracks positioning on the canvas.

    if (this.position.x < -this.bounds.width) {
      this.position.x = ctx.canvas.width;
      // this.bounds.x = ctx.canvas.width;
    }
    if (this.position.y < -this.bounds.height) {
      this.position.y = ctx.canvas.height;
      // this.bounds.y = ctx.canvas.height;
    }
    if (this.position.x > ctx.canvas.width) {
      this.position.x = -this.bounds.width;
      // this.bounds.x = -this.bounds.width;
    }
    if (this.position.y > ctx.canvas.height) {
      this.position.y = -this.bounds.height;
      // this.bounds.y = -this.bounds.height;
    }

    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.bounds = this.getBounds();
    // this.bounds.x += this.velocity.x;
    // this.bounds.y += this.velocity.y;
  }

  draw(ctx) {
    // draw bounds
    ctx.lineWidth = 2 * DPR;
    ctx.strokeStyle = this.hit ? 'red' : '#6a5159';
    ctx.strokeRect(
      this.bounds.x,
      this.bounds.y,
      this.bounds.width,
      this.bounds.height,
    );
    // ctx.fillStyle = '#ec6c24';
    // this.hit ? ctx.fillRect(this.position.x, this.position.y, this.bounds.width, this.bounds.height) : null;

    ctx.strokeStyle = '#ec6c24';

    ctx.lineWidth = 2 * DPR;
    ctx.beginPath();
    this.points.map((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x + this.position.x, point.y + this.position.y);
        return;
      }
      ctx.lineTo(point.x + this.position.x, point.y + this.position.y);
    });
    ctx.closePath();
    ctx.stroke();
  }
}

/*============================
 * Bolt Class
 *===========================*/

class Bolt {
  [key: string]: any;
  constructor(x, y, vx, vy, length, rotation) {
    this.velocity = {
      x: vx,
      y: vy,
    };
    this.position = {
      x,
      y,
    };
    this.rotation = rotation;
    this.length = length;
    this.dead = false;
  }

  updatePosition() {
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.endpoint = movePointAtAngle(
      this.position,
      (this.rotation / 180) * Math.PI + Math.PI / 2,
      this.length,
    );
  }

  check(ctx) {
    const { x: px, y: py } = this.position;
    const { x: ex, y: ey } = this.endpoint;
    const { width, height } = ctx.canvas;

    if (
      (px < 0 && ex < 0) ||
      (py < 0 && ex < 0) ||
      (px > width && ex > width) ||
      (py > height && ey > height)
    ) {
      this.dead = true;
    }
  }

  draw(ctx) {
    ctx.strokeStyle = '#ebdf56';
    ctx.lineWidth = 2 * DPR;
    ctx.beginPath();
    ctx.moveTo(this.position.x, this.position.y);
    ctx.lineTo(this.endpoint.x, this.endpoint.y);
    ctx.stroke();
  }
}

/*============================
 * Rocket Class
 *===========================*/

class Rocket {
  [key: string]: any;
  constructor(x, y, size) {
    this.power = 0.2;
    this.brake = -0.2;
    this.velocity = {
      x: 0,
      y: 0,
    };
    this.position = {
      x,
      y,
    };
    this.bounds = {
      x,
      y,
      width: size * 2,
      height: size * 2,
    };
    this.size = size;
    this.width = size;
    this.height = size;
    this.rotation = 0;

    this.canvasSize = this.size * 2;
    this.center = this.canvasSize / 2;

    const ship = document.createElement('canvas');
    this.ctx = context2d(ship);
    this.canvas = ship;

    this.canvas.width = this.canvasSize;
    this.canvas.height = this.canvasSize;

    this.draw();
  }

  accelerate() {
    const degOffset = Math.PI / 2;
    this.velocity = movePointAtAngle(
      this.velocity,
      (this.rotation / 180) * Math.PI + degOffset,
      this.power,
    );
  }

  decelerate() {
    const degOffset = Math.PI / 2;
    this.velocity = movePointAtAngle(
      this.velocity,
      (this.rotation / 180) * Math.PI + degOffset,
      this.brake,
    );
  }

  updatePosition() {
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.bounds.x += this.velocity.x;
    this.bounds.y += this.velocity.y;
  }

  rotateCounterClockwise() {
    if (this.rotation <= 0) {
      this.rotation = 360;
    } else {
      this.rotation -= 5;
    }
  }

  rotateClockwise() {
    if (this.rotation >= 360) {
      this.rotation = 0;
    } else {
      this.rotation += 5;
    }
  }

  drawShip() {
    const offset = this.center / 2;
    this.ctx.strokeStyle = 'white';
    this.ctx.lineWidth = 2 * DPR;
    this.ctx.beginPath();
    this.ctx.moveTo(this.size / 2 - offset, -offset * 1.7);
    this.ctx.lineTo(this.size - offset, this.size - offset);
    this.ctx.lineTo(0 - offset, this.size - offset);
    this.ctx.closePath();
    this.ctx.stroke();
  }

  draw() {
    this.ctx.fillStyle = this.hit
      ? 'rgba(255, 0, 0, 0.5)'
      : 'rgba(255, 255, 255, 0.1)';
    this.ctx.clearRect(0, 0, this.canvasSize, this.canvasSize);
    this.ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);

    // ctx transforms
    this.ctx.save();
    this.ctx.translate(this.center, this.center);
    this.ctx.rotate((this.rotation / 180) * Math.PI);

    this.drawShip();

    // reset translate/rotation
    this.ctx.restore();
  }
}

/*============================
 * Spatial Grid Class
 *===========================*/

// adapted with slight modifications from
// https://github.com/kirbysayshi/broad-phase-bng/blob/master/lib/ro.coltech.spatial-grid.js

class SpatialGrid {
  [key: string]: any;

  constructor(minX, minY, maxX, maxY, cellSize) {
    this.entities = [];
    this.min = {
      x: minX,
      y: minY,
    };
    this.max = {
      x: maxX,
      y: maxY,
    };
    this.pxCellSize = cellSize;
    this.grid = [[]];

    // these are purely for reporting purposes
    this.collisionTests = 0;
    this.totalCells = 0;
    this.allocatedCells = 0;
    this.hashChecks = 0;
  }

  update(ctx) {
    const cGridWidth = Math.floor((this.max.x - this.min.x) / this.pxCellSize);
    const cGridHeight = Math.floor((this.max.y - this.min.y) / this.pxCellSize);

    // the total number of cells this grid will contain
    this.totalCells = cGridWidth * cGridHeight;
    this.allocatedCells = 0;

    // construct grid
    // NOTE: this is a purposeful use of the Array() constructor
    this.grid = Array(cGridWidth);

    // insert all entities into grid
    for (let i = 0; i < this.entities.length; i++) {
      const entity = this.entities[i];

      // if entity is outside the grid extents, then ignore it
      if (
        entity.bounds.x < this.min.x ||
        entity.bounds.x > this.max.x ||
        entity.bounds.y < this.min.y ||
        entity.bounds.y > this.max.y
      ) {
        continue;
      }

      // find extremes of cells that entity overlaps
      // subtract min to shift grid to avoid negative numbers
      const cXEntityMin = Math.floor(
        (entity.bounds.x - this.min.x) / this.pxCellSize,
      );
      const cXEntityMax = Math.floor(
        (entity.bounds.x + entity.bounds.width - this.min.x) / this.pxCellSize,
      );
      const cYEntityMin = Math.floor(
        (entity.bounds.y - this.min.y) / this.pxCellSize,
      );
      const cYEntityMax = Math.floor(
        (entity.bounds.y + entity.bounds.height - this.min.y) / this.pxCellSize,
      );

      // insert entity into each cell it overlaps
      // we're looping to make sure that all cells between extremes are found
      for (let cX = cXEntityMin; cX <= cXEntityMax; cX++) {
        // make sure a column exists, initialize if not to grid height length
        // NOTE: again, a purposeful use of the Array constructor
        if (!this.grid[cX]) {
          this.grid[cX] = Array(cGridHeight);
        }

        const gridCol = this.grid[cX];

        // loop through each cell in this column
        for (let cY = cYEntityMin; cY <= cYEntityMax; cY++) {
          // ensure we have a bucket to put entities into for this cell
          if (!gridCol[cY]) {
            gridCol[cY] = [];

            // this is for stats purposes only
            this.allocatedCells += 1;
          }

          const gridCell = gridCol[cY];

          // add entity to cell
          gridCell.push(entity);

          // draw this grid cell since it has active entities
          // @TODO move to the draw method and dupe mapping sot it's
          // easily disabled
          ctx.fillStyle = 'rgba(255, 255, 0, 0.05)';
          ctx.fillRect(
            cX * this.pxCellSize,
            cY * this.pxCellSize,
            this.pxCellSize,
            this.pxCellSize,
          );
        }
      }
    }
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  removeEntity(entity) {
    this.entities.splice(this.entities.indexOf(entity), 1);
  }

  queryForCollisionPairs() {
    // store checked hash ids
    const checked = {};

    // store collision pairs
    const pairs: any[][] = [];

    // reset counts, for debug/comparison purposes
    this.collisionTests = 0;
    this.hashChecks = 0;

    // for every column in the grid...
    for (let i = 0; i < this.grid.length; i++) {
      const gridCol = this.grid[i];

      // ignore columns that have no cells
      if (!gridCol) {
        continue;
      }

      // for every cell within a column of the grid...
      for (let j = 0; j < gridCol.length; j++) {
        const gridCell = gridCol[j];

        // ignore cells that have no objects
        if (!gridCell) {
          continue;
        }

        // for every object in a cell...
        for (let k = 0; k < gridCell.length; k++) {
          const entityA = gridCell[k];

          // for every other object in a cell...
          for (let l = k + 1; l < gridCell.length; l++) {
            const entityB = gridCell[l];

            // create a unique key to mark this pair.
            // use both combinations to ensure linear time
            const hashA = entityA.id + ':' + entityB.id;
            const hashB = entityB.id + ':' + entityA.id;

            this.hashChecks += 2;
            // console.log(checked[hashA]);

            entityA.hit = false;
            entityB.hit = false;

            if (!checked[hashA] && !checked[hashB]) {
              // mark this pair has checked
              checked[hashA] = true;
              checked[hashB] = true;

              this.collisionTests += 1;

              if (this.aabb2DIntersection(entityA, entityB)) {
                pairs.push([entityA, entityB]);
              }
            }
          }
        }
      }
    }

    pairs.map((pair) => {
      pair[0].hit = true;
      pair[1].hit = true;
    });

    return pairs;
  }

  // this is taken verbatim from the BruteForceTech
  aabb2DIntersection(a, b) {
    return (
      Math.abs(a.bounds.x - b.bounds.x) * 2 < a.bounds.width + b.bounds.width &&
      Math.abs(a.bounds.y - b.bounds.y) * 2 < a.bounds.height + b.bounds.height
    );
  }

  draw(ctx) {
    const cGridWidth = Math.floor((this.max.x - this.min.x) / this.pxCellSize);
    const cGridHeight = Math.floor((this.max.y - this.min.y) / this.pxCellSize);

    ctx.save();
    ctx.lineWidth = '1';
    ctx.strokeStyle = 'rgba( 0, 200, 255, 0.1 )';

    for (let i = 0; i < cGridWidth; i++) {
      const x = this.min.x + i * this.pxCellSize;

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.max.y);
      ctx.stroke();
    }

    for (let j = 0; j <= cGridHeight; j++) {
      const y = this.min.y + j * this.pxCellSize;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.max.x, y);
      ctx.stroke();
    }

    ctx.restore();
    ctx.fillStyle = 'rgba( 150, 95, 255, 0.5 )';
    const size = 15 * DPR;
    ctx.font = `${size}px "Lucida Console", Monaco, monospace`;
    ctx.fillText('Total Cells      : ' + this.totalCells, 25 * DPR, 30 * DPR);
    ctx.fillText(
      'Allocated Cells  : ' + this.allocatedCells,
      25 * DPR,
      60 * DPR,
    );
    ctx.fillText('Hash Checks      : ' + this.hashChecks, 25 * DPR, 90 * DPR);
  }
}

/*============================
 * Particle Class
 *===========================*/

class Particle {
  [key: string]: any;
  constructor(x, y, vx, vy, size) {
    this.velocity = {
      x: vx,
      y: vy,
    };
    this.position = {
      x,
      y,
    };
    this.bounds = {
      x,
      y,
      width: size,
      height: size,
    };
    this.size = size;
    this.width = size;
    this.height = size;
    this.decay = 0.05;
    this.dead = false;
  }

  updateSize() {
    this.size -= this.decay;
    if (this.size <= 0) {
      this.dead = true;
    }
  }

  updatePosition() {
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.bounds.x += this.velocity.x;
    this.bounds.y += this.velocity.y;
  }

  draw(ctx) {
    ctx.fillStyle = '#8054dd';
    ctx.fillRect(
      this.position.x - this.size / 2,
      this.position.y - this.size / 2,
      this.size,
      this.size,
    );
  }
}

function distance(x0, y0, x1, y1) {
  // returns the length of a line segment
  const x = x1 - x0;
  const y = y1 - y0;
  return Math.sqrt(x * x + y * y);
}

function doBoxesIntersect(a, b) {
  // AABB axis-aligned bounding boxes
  return (
    Math.abs(a.position.x - b.position.x) * 2 < a.width + b.width &&
    Math.abs(a.position.y - b.position.y) * 2 < a.height + b.height
  );
}

function getAngleDeg(x0, y0, x1, y1) {
  // degrees = atan2(deltaY, deltaX) * (180 / PI)
  const y = y1 - y0;
  const x = x1 - x0;
  return Math.atan2(y, x) * (180 / Math.PI);
}

function getAngleRadians(x0, y0, x1, y1) {
  // radians = atan2(deltaY, deltaX)
  const y = y1 - y0;
  const x = x1 - x0;
  return Math.atan2(y, x);
}

function movePointAtAngle(point, angle, distance) {
  return {
    x: point.x - Math.cos(angle) * distance,
    y: point.y - Math.sin(angle) * distance,
  };
}

function generatePolygon(ctrX, ctrY, aveRadius = 100, numVerts = 6) {
  // Ported from http://stackoverflow.com/a/25276331

  let irregularity = 0.3;
  let spikeyness = 0.1;

  irregularity = (clip(irregularity, 0, 1) * 2 * Math.PI) / numVerts;
  spikeyness = clip(spikeyness, 0, 1) * aveRadius;

  // generate n angle steps
  const angleSteps: number[] = [];
  const lower = (2 * Math.PI) / numVerts - irregularity;
  const upper = (2 * Math.PI) / numVerts + irregularity;
  let sum = 0;

  for (var i = 0; i < numVerts; i++) {
    const tmp = getRandomInt(lower, upper);
    angleSteps.push(tmp);
    sum = sum + tmp;
  }

  // normalize the steps so that point 0 and point n+1 are the same
  const k = sum / (2 * Math.PI);
  for (var i = 0; i < numVerts; i++) {
    angleSteps[i] = angleSteps[i] / k;
  }

  const points: { x: number; y: number }[] = [];
  let angle = getRandomInt(0, 2 * Math.PI);

  for (var i = 0; i < numVerts; i++) {
    const r_i = clip(randomGauss(aveRadius, spikeyness), 0, 2 * aveRadius);
    const x = ctrX + r_i * Math.cos(angle);
    const y = ctrY + r_i * Math.sin(angle);
    points.push({
      x,
      y,
    });

    angle = angle + angleSteps[i];
  }

  return points;
}

function clip(x, min, max) {
  if (min > max) {
    return x;
  } else if (x < min) {
    return min;
  } else if (x > max) {
    return max;
  } else {
    return x;
  }
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomGauss(mu, sigma, nsamples = 6) {
  // http://stackoverflow.com/a/33567961
  if (!nsamples) nsamples = 6;
  if (!sigma) sigma = 1;
  if (!mu) mu = 0;

  var run_total = 0;
  for (var i = 0; i < nsamples; i++) {
    run_total += Math.random();
  }

  return (sigma * (run_total - nsamples / 2)) / (nsamples / 2) + mu;
}

class AsteroidsSketch {
  game: AsteroidsGame | null = null;
  width = 0;
  height = 0;

  setup = (canvas: CandybarCanvas) => {
    this.mount(canvas);
  };

  resize = (canvas: CandybarCanvas) => {
    this.game?.destroy();
    this.game = null;
    this.width = 0;
    this.height = 0;
    this.mount(canvas);
  };

  draw = () => {
    this.game?.step();
  };

  destroy = () => {
    this.game?.destroy();
    this.game = null;
  };

  mount(canvas: CandybarCanvas) {
    const { w, h } = canvas.bounds;
    if (w < 2 || h < 2 || (w === this.width && h === this.height && this.game))
      return;
    this.game?.destroy();
    this.width = w;
    this.height = h;
    this.game = new AsteroidsGame(canvas.canvas, canvas.dpr);
  }
}

export const stage = {
  background: BACKGROUND,
  hideCursor: false,
} satisfies SketchStage;

export function createSketch() {
  return [new AsteroidsSketch()];
}
