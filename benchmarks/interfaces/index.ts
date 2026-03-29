export type TTestData = {
  point: IPoint;
  matrix: IMatrix2D;
};

export interface IPoint {
  __address?: number;
  x: number;
  y: number;
}

export interface IMatrix2D {
  __address?: number;
  transformPoint(point: IPoint): IPoint;
  getData(): number[];
}

export type TTestResult = {
  pack: number;
  unpack: number;
  math: number;
  summary: number;
}