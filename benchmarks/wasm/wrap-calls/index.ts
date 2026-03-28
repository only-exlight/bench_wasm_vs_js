import { createTestData } from "./utils";

export const testWasmWrapper = (count: number) => {
  const data = createTestData(count);
  const start = performance.now();
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    element.matrix.transformPoint(element.point);
  }
  const end = performance.now();
  console.warn(
    `Transform of objects use wasm wrapper finished. Time: ${end - start}ms`
  );
};
