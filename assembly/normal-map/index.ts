@inline
function getLuma(data: Uint8Array, x: i32, y: i32, width: i32): f32 {
  // Защита от выхода за границы (clamping координат)
  // x = max(0, min(width - 1, x));
  // y = max(0, min(height - 1, y));

  const index = (y * width + x) * 4;
  // Берем Red канал и нормализуем в 0.0 - 1.0
  return f32(unchecked(data[index])) / 255.0;
}

export function generateNormalMap(bitmap: usize, width: i32, height: i32, params: usize): usize {
  const paramsArray = Float32Array.wrap(changetype<ArrayBuffer>(params), 0, 5);
  const bitmapArray = Uint8Array.wrap(changetype<ArrayBuffer>(bitmap), 0, width * height * 4);
  const normalBitmap = new Uint8Array(width * height * 4);

  const invertR = paramsArray[0] != 0.0;
  const invertG = paramsArray[1] != 0.0;
  const biasX = paramsArray[2];
  const biasY = paramsArray[3];
  const biasZ = paramsArray[4];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;

      // Используем вынесенную функцию
      const left = x > 0 ? getLuma(bitmapArray, x - 1, y, width) : getLuma(bitmapArray, x, y, width);
      const right = x < width - 1 ? getLuma(bitmapArray, x + 1, y, width) : getLuma(bitmapArray, x, y, width);
      const up = y > 0 ? getLuma(bitmapArray, x, y - 1, width) : getLuma(bitmapArray, x, y, width);
      const down = y < height - 1 ? getLuma(bitmapArray, x, y + 1, width) : getLuma(bitmapArray, x, y, width);

      const dx = right - left;
      const dy = up - down;

      // Вычисления нормалей...
      let nx = f32(dx) + biasX;
      let ny = f32(dy) + biasY;
      let nz = 0.5 + biasZ;

      const len = f32(NativeMath.sqrt(nx * nx + ny * ny + nz * nz));
      nx /= len;
      ny /= len;
      nz /= len;

      let nX_f = (nx + 1.0) * 0.5;
      let nY_f = (ny + 1.0) * 0.5;
      let nZ_f = (nz + 1.0) * 0.5;

      unchecked((normalBitmap[index] = ((invertR ? 1.0 - nX_f : nX_f) * 255.0) as u8));
      unchecked((normalBitmap[index + 1] = ((invertG ? 1.0 - nY_f : nY_f) * 255.0) as u8));
      unchecked((normalBitmap[index + 2] = (nZ_f * 255.0) as u8));
      unchecked((normalBitmap[index + 3] = 255));
    }
  }

  return changetype<usize>(normalBitmap.buffer);
}
