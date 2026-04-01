import * as wasm from "../../../build/release.js";
import type { TTestData, TTestResult } from "../../interfaces/index.js";
import { createTestData } from "../../js/utils.js";

class Point {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
}

export const getBuffers = (data: TTestData[]) => {
  const count = data.length;

  const pointsPtr = wasm.__pin(wasm.__new(count * 2 * 4, 1)); // 1 — это ID для Float32Array
  const matrixPtr = wasm.__pin(wasm.__new(count * 9 * 4, 1));

  const f32Points = new Float32Array(wasm.memory.buffer, pointsPtr, count * 2);
  const f32Matrixes = new Float32Array(wasm.memory.buffer, matrixPtr, count * 9);

  for (let i = 0; i < count; i++) {
    const item = data[i];
    const pIdx = i * 2;
    const mIdx = i * 9;

    f32Points[pIdx] = item.point.x;
    f32Points[pIdx + 1] = item.point.y;

    const m = item.matrix.getData();

    f32Matrixes[mIdx] = m[0];
    f32Matrixes[mIdx + 1] = m[1];
    f32Matrixes[mIdx + 2] = m[2];

    f32Matrixes[mIdx + 3] = m[3];
    f32Matrixes[mIdx + 4] = m[4];
    f32Matrixes[mIdx + 5] = m[5];

    f32Matrixes[mIdx + 6] = m[6];
    f32Matrixes[mIdx + 7] = m[7];
    f32Matrixes[mIdx + 8] = m[8];
  }

  return {
    __matrixAdr: matrixPtr,
    __pointsAdr: pointsPtr,
    points: f32Points
  };
};


export const testWasmBatch = (count: number): TTestResult => {
  const data = createTestData(count);

  const packStart = performance.now();
  const { __matrixAdr, __pointsAdr, points } = getBuffers(data);
  const COUNT = data.length;
  const packEnd = performance.now();

  const mathStart = performance.now();
  wasm.transformBatch(__pointsAdr, __matrixAdr, COUNT);
  const mathEnd = performance.now();

  const unpackStart = performance.now();
  for (let i = 0; i < data.length; i++) {
    new Point(points[i * 2], points[i * 2 + 1]);
  }
  const unpackEnd = performance.now();

  const math = mathEnd - mathStart;
  const unpack = unpackEnd - unpackStart;
  const pack = packEnd - packStart;

  return {
    math,
    unpack,
    pack,
    summary: pack + math + unpack,
  };
};
