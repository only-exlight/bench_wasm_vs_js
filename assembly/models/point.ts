export class Point {
  public x: f32;
  public y: f32;

  constructor(x: f32 = 0, y: f32 = 0) {
    this.x = x;
    this.y = y;
  }

  move(x: f32, y: f32): void {
    this.x += x;
    this.y += y;
  }
}

export const points: Array<Point> = [];

export function createPoint(x: f32, y: f32): usize {
  const point = new Point(x, y);
  points.push(point);
  return changetype<usize>(point);
}
