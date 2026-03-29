import type { IPoint, TTestResult } from "../../interfaces";
import { createTestData } from "./utils";

export const testWasmWrapper = (count: number): TTestResult => {
  const data = createTestData(count);

  const results: IPoint[] = [];
  const mathStart = performance.now();
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    results.push(element.matrix.transformPoint(element.point));
  }
  const mathEnd = performance.now();

  const math = mathEnd - mathStart;
  const unpack = 0;
  const pack = 0;
  const summary = pack + math + unpack;

  return { math, unpack, pack, summary };
};
