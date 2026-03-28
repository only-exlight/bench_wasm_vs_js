import { getBuffers } from "../../utils";
import { Point } from "../models/point";
import { createTestData } from "../utils";

export const testJsBatch = (count: number) => {
  const data = createTestData(count);

  const packStart = performance.now();
  const { matrix, points } = getBuffers(data);
  const packEnd = performance.now();
  console.warn(`Data pack: ${packEnd - packStart}ms`);

  const start = performance.now();
  for (let i = 0, j = 0; i <= points.length; i += 2, j += 8) {
    const x = points[i];
    const y = points[i + 1];

    const m00 = matrix[j];
    const m01 = matrix[j + 1];
    const m02 = matrix[j + 2];

    const m10 = matrix[j + 3];
    const m11 = matrix[j + 4];
    const m12 = matrix[j + 5];

    const m20 = matrix[j + 6];
    const m21 = matrix[j + 7];
    const m22 = matrix[j + 8];

    const w = m20 * x + m21 * y + m22;

    const nx = (m00 * x + m01 * y + m02) / w;
    const ny = (m10 * x + m11 * y + m12) / w;

    points[i] = nx;
    points[i + 1] = ny;
  }
  const end = performance.now();

  console.warn(`Batch js transform of objects finished. Time: ${end - start}ms`);

  const unpackstart = performance.now();
  for (let i = 0; i < data.length; i++) {
    new Point(points[i * 2], points[i * 2 + 1]);
  }
  const unpackstartend = performance.now();
  console.warn(`Unpack data: ${unpackstartend - unpackstart}ms`);
};
