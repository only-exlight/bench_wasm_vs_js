import { Point, points } from "./point";

export const DEF_MATRIX: StaticArray<f32> = [1, 0, 0, 0, 1, 0, 0, 0, 1];

class Matrix2D {
  private _matrix: StaticArray<f32>;

  constructor(matrix: StaticArray<f32>) {
    this._matrix = matrix;
  }

  multiply(matrix: Matrix2D): void {
    const a = this._matrix;
    const b = matrix.getData();

    this._matrix[0] = a[0] * b[0] + a[1] * b[3] + a[2] * b[6];
    this._matrix[1] = a[0] * b[1] + a[1] * b[4] + a[2] * b[7];
    this._matrix[2] = a[0] * b[2] + a[1] * b[5] + a[2] * b[8];

    this._matrix[3] = a[3] * b[0] + a[4] * b[3] + a[5] * b[6];
    this._matrix[4] = a[3] * b[1] + a[4] * b[4] + a[5] * b[7];
    this._matrix[5] = a[3] * b[2] + a[4] * b[5] + a[5] * b[8];

    this._matrix[6] = a[6] * b[0] + a[7] * b[3] + a[8] * b[6];
    this._matrix[7] = a[6] * b[1] + a[7] * b[4] + a[8] * b[7];
    this._matrix[8] = a[6] * b[2] + a[7] * b[5] + a[8] * b[8];
  }

  translate(x: f32, y: f32): void {
    const translationMatrix = new Matrix2D([1, 0, x, 0, 1, y, 0, 0, 1]);
    this.multiply(translationMatrix);
  }

  rotate(angle: f32): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rotationMatrix = new Matrix2D([cos, -sin, 0, sin, cos, 0, 0, 0, 1]);
    this.multiply(rotationMatrix);
  }

  scale(sx: number, sy: number): void {
    const scaleMatrix = new Matrix2D([sx, 0, 0, 0, sy, 0, 0, 0, 1]);
    this.multiply(scaleMatrix);
  }

  transformPoint(point: Point): Point {
    const m00 = this._matrix[0];
    const m01 = this._matrix[1];
    const m02 = this._matrix[2];

    const m10 = this._matrix[3];
    const m11 = this._matrix[4];
    const m12 = this._matrix[5];

    const m20 = this._matrix[6];
    const m21 = this._matrix[7];
    const m22 = this._matrix[8];

    const w = m20 * point.x + m21 * point.y + m22;

    const nx = (m00 * point.x + m01 * point.y + m02) / w;
    const ny = (m10 * point.x + m11 * point.y + m12) / w;

    return new Point(nx, ny);
  }

  getData(): StaticArray<f32> {
    return this._matrix;
  }
}

export const matrixes: Array<Matrix2D> = new Array<Matrix2D>();

export function createMatrix2d(matrix: StaticArray<f32>): usize {
  const matrix2d = new Matrix2D(matrix);
  matrixes.push(matrix2d);
  return changetype<usize>(matrix2d);
}

export function transformPointByMatrix(matrixPtr: usize, pointPtr: usize): usize {
  const matrix = changetype<Matrix2D>(matrixPtr);
  const point = changetype<Point>(pointPtr);
  const resultPoint = matrix.transformPoint(point);
  return changetype<usize>(resultPoint);
}

export function translate(matrixPtr: usize, x: f32, y: f32): void {
  const matrix = changetype<Matrix2D>(matrixPtr);
  matrix.translate(x, y);
}

export function scale(matrixPtr: usize, sx: f32, sy: f32): void {
  const matrix = changetype<Matrix2D>(matrixPtr);
  matrix.translate(sx, sy);
}

export function transformPointsByMatrixes(matrixPtr: Array<usize>, pointPtr: Array<usize>): StaticArray<usize> {
  const results = new StaticArray<usize>(matrixPtr.length);
  for (let i = 0; i < matrixPtr.length; i++) {
    const matrix = changetype<Matrix2D>(matrixPtr[i]);
    const point = changetype<Point>(pointPtr[i]);
    const resultPoint = matrix.transformPoint(point);
    results[i] = changetype<usize>(resultPoint);
  }
  return results;
}

export function transformAll(): StaticArray<usize> {
  const results = new StaticArray<usize>(matrixes.length);
  for (let i = 0; i < matrixes.length; i++) {
    const matrix = matrixes[i];
    const resultPoint = matrix.transformPoint(points[i]);
    results[i] = changetype<usize>(resultPoint);
  }
  return results;
}
