// The entry file of your WebAssembly module.
export { createPoint } from "./models/point";
export {
  createMatrix2d,
  transformPointByMatrix,
  scale,
  translate,
  transformPointsByMatrixes,
  transformAll,
  DEF_MATRIX,
} from "./models/matrix-2d";
export { generateNormalMap } from "./normal-map";

export function transformPoint(x: f32, y: f32, matrix: usize): StaticArray<f32> {
  const m00 = load<f32>(0);
  const m01 = load<f32>(matrix + 4);
  const m02 = load<f32>(matrix + 8);

  const m10 = load<f32>(matrix + 12);
  const m11 = load<f32>(matrix + 16);
  const m12 = load<f32>(matrix + 20);

  const m20 = load<f32>(matrix + 24);
  const m21 = load<f32>(matrix + 28);
  const m22 = load<f32>(matrix + 32);

  const w = m20 * x + m21 * y + m22;

  const nx = (m00 * x + m01 * y + m02) / w;
  const ny = (m10 * x + m11 * y + m12) / w;

  const res = new StaticArray<f32>(2);
  res[0] = nx;
  res[1] = ny;
  return res;
}

export function transformBatch(pointsPtr: usize, matrixPtr: usize, count: i32): void {
  for (let i: i32 = 0; i < count; i++) {
    const pOff = pointsPtr + (i << 3);
    const mOff = matrixPtr + i * 36;

    const x = load<f32>(pOff);
    const y = load<f32>(pOff + 4);

    const w = load<f32>(mOff + 24) * x + load<f32>(mOff + 28) * y + load<f32>(mOff + 32);

    const nx = (load<f32>(mOff) * x + load<f32>(mOff + 4) * y + load<f32>(mOff + 8)) / w;
    const ny = (load<f32>(mOff + 12) * x + load<f32>(mOff + 16) * y + load<f32>(mOff + 20)) / w;

    store<f32>(pOff, nx);
    store<f32>(pOff + 4, ny);
  }
}
