import * as wasm from "../../../../build/release";
import { Point } from "./point";

export class Matrix2D {
  private __pointer: number;

  get __address(): number {
    if (this.__pointer == null) {
      throw new Error("No address has been set!");
    } else {
      return this.__pointer;
    }
  }

  constructor() {
    this.__pointer = wasm.createMatrix2d([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    wasm.__pin(this.__pointer);
  }

  transformPoint(point: Point) {
    const pointPtr = wasm.transformPointByMatrix(this.__pointer, point.__address);
    return Point.__fromAddress(pointPtr);
  }

  translate(x: number, y: number) {
    wasm.translate(this.__pointer, x, y);
    return this;
  }

  scale(sx: number, sy: number) {
    wasm.scale(this.__pointer, sx, sy);
    return this;
  }

  __destroy() {
    if (this.__pointer != null) {
      wasm.__unpin(this.__pointer);
    }
  }

  getData() {
    return [];
  }
}
