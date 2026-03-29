import * as wasm from "../../../build/release.js";
import type { TTestResult } from "../../interfaces/index.js";
import { createTestData } from "../../js/utils.js";
import { getBuffers } from "../../utils.js";

class Point {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
}

export const testWasmBatch = (count: number): TTestResult => {
  const data = createTestData(count);

  const packStart = performance.now();
  const { matrix, points } = getBuffers(data);
  const COUNT = data.length;

  // 1. Выделяем память внутри WASM для точек и матриц
  // Нам нужно 100к * 2 (x,y) * 4 байта и 100к * 9 (3x3) * 4 байта
  const pointsPtr = wasm.__pin(wasm.__new(COUNT * 2 * 4, 1)); // 1 — это ID для Float32Array
  const matrixPtr = wasm.__pin(wasm.__new(COUNT * 9 * 4, 1));

  // 2. Создаем "окно" (view) в эту память, чтобы заполнить её из JS
  const f32Points = new Float32Array(wasm.memory.buffer, pointsPtr, COUNT * 2);
  const f32Matrixes = new Float32Array(wasm.memory.buffer, matrixPtr, COUNT * 9);
  f32Points.set(points);
  f32Matrixes.set(matrix);
  const packEnd = performance.now();

  const mathStart = performance.now();
  wasm.transformBatch(pointsPtr, matrixPtr, COUNT);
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
