import * as wasm from "../../../build/release";
import { createTestData } from "./utils";

export const testWasmWrapper2 = (count: number) => {
  const data = createTestData(count);
  const start = performance.now();
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    element.matrix.transformPoint(element.point);
  }
  const end = performance.now();
  console.warn(`Transform of objects use wasm wrapper 2 finished. Time: ${end - start}ms`);
};

export const testWasmWrapper3 = (count: number) => {
  const data = createTestData(count);
  const start = performance.now();
  const matrixPtrs: number[] = [];
  const pointPtrs: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    matrixPtrs.push(element.matrix.__address as number);
    pointPtrs.push(element.point.__address as number);
  }
  const results = wasm.transformPointsByMatrixes(matrixPtrs, pointPtrs);
  const end = performance.now();
  console.warn(`Transform of objects use wasm wrapper 3 finished. Time: ${end - start}ms`);
};

export const testWasmWrapper4 = (count: number) => {
  const data = createTestData(count);
  const start = performance.now();

  const results = wasm.transformAll();
  const end = performance.now();
  console.warn(`Transform of objects use wasm wrapper 4 finished. Time: ${end - start}ms`);
};
