import { Matrix2D } from "./matrix-2d";

export const degToRad = (deg: number) => (deg * Math.PI) / 180;
export const radToDeg = (radians: number) => radians * (180 / Math.PI);

export interface ITransform {
  scaleX: number;
  scaleY: number;

  translateY: number;
  translateX: number;

  skewY: number;
  skewX: number;

  rotate: number;
}

export class Transform {
  scaleX = 1;
  scaleY = 1;

  translateY = 0;
  translateX = 0;

  skewY = 0;
  skewX = 0;

  rotate = 0;

  constructor(transform?: Partial<ITransform>) {
    this.scaleX = transform?.scaleX ?? 1;
    this.scaleY = transform?.scaleY ?? 1;
    this.translateX = transform?.translateX ?? 0;
    this.translateY = transform?.translateY ?? 0;
    this.skewY = transform?.scaleY ?? 0;
    this.skewX = transform?.scaleX ?? 0;
    this.rotate = transform?.rotate ?? 0;
  }

  toMatrix2D(): Matrix2D {
    const matrix = new Matrix2D();
    matrix.translate(this.translateX, this.translateY).rotate(degToRad(this.rotate)).scale(this.scaleX, this.scaleY);
    return matrix;
  }

  static fromMatrix2D(matrix: Matrix2D): Transform {
    const scaleX = Math.sqrt(matrix.m00 * matrix.m00 + matrix.m01 * matrix.m01);
    const scaleY = Math.sqrt(matrix.m10 * matrix.m10 + matrix.m11 * matrix.m11);

    const rotate = radToDeg(Math.atan2(matrix.m01, matrix.m00));

    const translateX = matrix.m02;
    const translateY = matrix.m12;

    return new Transform({
      scaleX,
      scaleY,
      rotate,
      translateX,
      translateY,
    });
  }
}
