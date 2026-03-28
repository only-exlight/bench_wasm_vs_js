import { createTestData } from "../utils";

export const testJsObjects = (count: number) => {
  const data = createTestData(count);

  const start = performance.now();
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    item.matrix.transformPoint(item.point);
  }
  const end = performance.now();
  console.warn(`Transform of objects finished. Time: ${end - start}ms`);
};
