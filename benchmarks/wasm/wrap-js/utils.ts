import type { TTestData } from "../../interfaces";
import { rand100 } from "../../utils";
import { Matrix2D } from "./models/matrix-2d";
import { Point } from "./models/point";

export const createTestData = (count: number): TTestData[] => {
  const data: TTestData[] = [];

  for (let i = 0; i <= count; i++) {
    const matrix = new Matrix2D().translate(rand100(), rand100()).scale(Math.random(), Math.random());
    data.push({
      point: new Point(rand100(), rand100()),
      matrix,
    });
  }
  return data;
};
