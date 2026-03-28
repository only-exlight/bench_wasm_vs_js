import * as wasm from "../../../../build/release";

export class Point {
  private __pointer: number | null = null;

  get x() {
    const view = new Float32Array(wasm.memory.buffer);
    const index = this.__address / 4;
    return view[index];
  }

  get y() {
    const view = new Float32Array(wasm.memory.buffer);
    const index = this.__address / 4;
    return view[index];
  }

  get __address(): number {
    if (this.__pointer == null) {
      throw new Error("No address has been set!");
    } else {
      return this.__pointer;
    }
  }

  constructor(x?: number, y?: number) {
    if (x != null && y != null) {
      this.__pointer = wasm.createPoint(x as number, y as number);
      wasm.__pin(this.__pointer);
    }
  }

  static __fromAddress(__adr: number) {
    const point = new Point();
    point.__setAddress(__adr);
    return point;
  }

  __setAddress(__adr: number) {
    this.__pointer = __adr;
    wasm.__pin(this.__pointer);
  }

  __destroy() {
    if (this.__pointer != null) {
      wasm.__unpin(this.__pointer);
    }
  }
}
