import type { TTestData } from "./interfaces";

export const getBuffers = (data: TTestData[]) => {
  const count = data.length;
  const f32Points = new Float32Array(count * 2);
  const f32Matrixes = new Float32Array(count * 9);

  for (let i = 0; i < count; i++) {
    const item = data[i];
    const pIdx = i * 2;
    const mIdx = i * 9;

    f32Points[pIdx] = item.point.x;
    f32Points[pIdx + 1] = item.point.y;

    const m = item.matrix.getData();

    f32Matrixes[mIdx] = m[0];
    f32Matrixes[mIdx + 1] = m[1];
    f32Matrixes[mIdx + 2] = m[2];

    f32Matrixes[mIdx + 3] = m[3];
    f32Matrixes[mIdx + 4] = m[4];
    f32Matrixes[mIdx + 5] = m[5];

    f32Matrixes[mIdx + 6] = m[6];
    f32Matrixes[mIdx + 7] = m[7];
    f32Matrixes[mIdx + 8] = m[8];
  }

  return {
    matrix: f32Matrixes,
    points: f32Points,
  };
};

export const rand100 = () => Math.floor(Math.random() * 101);
