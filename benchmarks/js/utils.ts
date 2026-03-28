import type { TTestData } from "../interfaces";
import { rand100 } from "../utils";
import { Point } from "./models/point";
import { Transform } from "./models/transform";

export const createTestData = (count: number): TTestData[] => {
  const data: TTestData[] = [];

  for (let i = 0; i <= count; i++) {
    data.push({
      point: new Point(rand100(), rand100()),
      matrix: new Transform({
        translateX: rand100(),
        translateY: rand100(),
        scaleX: Math.random(),
        scaleY: Math.random(),
      }).toMatrix2D(),
    });
  }
  return data;
};
