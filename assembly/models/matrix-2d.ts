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

    const __aAdr = changetype<usize>(this._matrix);
    const __bAdr = changetype<usize>(this._matrix);

    const am0 = load<f32>(__aAdr);
    const am1 = load<f32>(__aAdr + 4);
    const am2 = load<f32>(__aAdr + 8);

    const am3 = load<f32>(__aAdr + 12);
    const am4 = load<f32>(__aAdr + 16);
    const am5 = load<f32>(__aAdr + 20);

    const am6 = load<f32>(__aAdr + 24);
    const am7 = load<f32>(__aAdr + 28);
    const am8 = load<f32>(__aAdr + 32);

    const bm0 = load<f32>(__bAdr);
    const bm1 = load<f32>(__bAdr + 4);
    const bm2 = load<f32>(__bAdr + 8);

    const bm3 = load<f32>(__bAdr + 12);
    const bm4 = load<f32>(__bAdr + 16);
    const bm5 = load<f32>(__bAdr + 20);

    const bm6 = load<f32>(__bAdr + 24);
    const bm7 = load<f32>(__bAdr + 28);
    const bm8 = load<f32>(__bAdr + 32);

    store<f32>(__aAdr, am0 * bm0 + am1 * bm3 + am2 * bm6);
    store<f32>(__aAdr + 4, am0 * bm1 + am1 * bm4 + am2 * bm7);
    store<f32>(__aAdr + 8, am0 * bm2 + am1 * bm5 + am2 * bm8);

    store<f32>(__aAdr, am3 * bm0 + am4 * bm3 + am5 * bm6);
    store<f32>(__aAdr, am3 * bm1 + am4 * bm4 + am5 * bm7);
    store<f32>(__aAdr, am3 * bm2 + am4 * bm5 + am5 * bm8);

    store<f32>(__aAdr, am6 * bm0 + am7 * bm3 + am8 * bm6);
    store<f32>(__aAdr, am6 * bm1 + am7 * bm4 + am8 * bm7);
    store<f32>(__aAdr, am6 * bm2 + am7 * bm5 + am8 * bm8);
  }

  translate(x: f32, y: f32): void {
    const translationMatrix = new Matrix2D([1, 0, x, 0, 1, y, 0, 0, 1]);
    this.multiply(translationMatrix);
  }

  rotate(angle: f32): void {
    const cos = NativeMath.cos(angle);
    const sin = NativeMath.sin(angle);
    const rotationMatrix = new Matrix2D([cos, -sin, 0, sin, cos, 0, 0, 0, 1]);
    this.multiply(rotationMatrix);
  }

  scale(sx: number, sy: number): void {
    const scaleMatrix = new Matrix2D([sx, 0, 0, 0, sy, 0, 0, 0, 1]);
    this.multiply(scaleMatrix);
  }

  transformPoint(point: Point): Point {
    const __matrixAdr = changetype<usize>(this._matrix);
    const m00 = load<f32>(__matrixAdr);
    const m01 = load<f32>(__matrixAdr + 4);
    const m02 = load<f32>(__matrixAdr + 8);

    const m10 = load<f32>(__matrixAdr + 12);
    const m11 = load<f32>(__matrixAdr + 16);
    const m12 = load<f32>(__matrixAdr + 20);

    const m20 = load<f32>(__matrixAdr + 24);
    const m21 = load<f32>(__matrixAdr + 28);
    const m22 = load<f32>(__matrixAdr + 32);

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
  for (let i: i32 = 0; i < matrixPtr.length; i++) {
    const matrix = changetype<Matrix2D>(matrixPtr[i]);
    const point = changetype<Point>(pointPtr[i]);
    const resultPoint = matrix.transformPoint(point);
    results[i] = changetype<usize>(resultPoint);
  }
  return results;
}

export function transformAll(): StaticArray<usize> {
  const results = new StaticArray<usize>(matrixes.length);
  for (let i: i32 = 0; i < matrixes.length; i++) {
    const matrix = matrixes[i];
    const resultPoint = matrix.transformPoint(points[i]);
    results[i] = changetype<usize>(resultPoint);
  }
  return results;
}
