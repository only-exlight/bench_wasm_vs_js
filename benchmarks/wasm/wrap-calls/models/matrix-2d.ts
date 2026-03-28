import * as wasm from "../../../../build/release";
import { Point } from "./point";

export type Matrix = [number, number, number, number, number, number, number, number, number];

const DEF_MATRIX: Matrix = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export class Matrix2D {
  private _matrix: Matrix;

  get m00() {
    return this._matrix[0];
  }

  get m01() {
    return this._matrix[1];
  }

  get m02() {
    return this._matrix[2];
  }

  get m10() {
    return this._matrix[3];
  }

  get m11() {
    return this._matrix[4];
  }

  get m12() {
    return this._matrix[5];
  }

  get m20() {
    return this._matrix[6];
  }

  get m21() {
    return this._matrix[7];
  }

  get m22() {
    return this._matrix[8];
  }

  constructor(matrix?: Matrix) {
    this._matrix = matrix ?? DEF_MATRIX;
  }

  clone(): Matrix2D {
    return new Matrix2D([...this.getData()]);
  }

  multiply(matrix: Matrix2D): Matrix2D {
    const a = this._matrix;
    const b = matrix.getData();

    const m = DEF_MATRIX.slice() as Matrix;

    m[0] = a[0] * b[0] + a[1] * b[3] + a[2] * b[6];
    m[1] = a[0] * b[1] + a[1] * b[4] + a[2] * b[7];
    m[2] = a[0] * b[2] + a[1] * b[5] + a[2] * b[8];

    m[3] = a[3] * b[0] + a[4] * b[3] + a[5] * b[6];
    m[4] = a[3] * b[1] + a[4] * b[4] + a[5] * b[7];
    m[5] = a[3] * b[2] + a[4] * b[5] + a[5] * b[8];

    m[6] = a[6] * b[0] + a[7] * b[3] + a[8] * b[6];
    m[7] = a[6] * b[1] + a[7] * b[4] + a[8] * b[7];
    m[8] = a[6] * b[2] + a[7] * b[5] + a[8] * b[8];

    return new Matrix2D(m);
  }

  translate(x: number, y: number): Matrix2D {
    const translationMatrix = new Matrix2D([1, 0, x, 0, 1, y, 0, 0, 1]);
    return this.multiply(translationMatrix);
  }

  rotate(angle: number): Matrix2D {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const rotationMatrix = new Matrix2D([cos, -sin, 0, sin, cos, 0, 0, 0, 1]);
    return this.multiply(rotationMatrix);
  }

  scale(sx: number, sy: number): Matrix2D {
    const scaleMatrix = new Matrix2D([sx, 0, 0, 0, sy, 0, 0, 0, 1]);
    return this.multiply(scaleMatrix);
  }

  transformPoint(point: Point): Point {
    const matrixPtr = wasm.__pin(wasm.__new(9 * 4, 1));
    new Float32Array(wasm.memory.buffer, matrixPtr, 9).set(this._matrix);

    const result = wasm.transformPoint(point.x, point.y, matrixPtr);
    const [x, y] = Array.from(result);

    return new Point(x, y);
  }

  getData(): Matrix {
    return this._matrix;
  }
}
