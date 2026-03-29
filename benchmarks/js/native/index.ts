import type { TTestResult } from "../../interfaces";
import { createTestData } from "../utils";

export const testJsObjects = (count: number): TTestResult => {
  const data = createTestData(count);

  const mathStart = performance.now();
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    item.matrix.transformPoint(item.point);
  }
  const mathEnd = performance.now();

  return {
    math: mathEnd - mathStart,
    pack: 0,
    summary: mathEnd - mathStart,
    unpack: 0,
  };
};
