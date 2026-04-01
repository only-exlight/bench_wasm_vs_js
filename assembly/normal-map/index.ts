@inline
function getLuma(data: usize, x: i32, y: i32, width: i32): f32 {
  const index = (y * width + x) * 4;
  // Берем Red канал и нормализуем в 0.0 - 1.0
  return f32(load<u8>(data + index)) / 255.0;
}

export function generateNormalMap(bitmap: usize, width: i32, height: i32, params: usize): usize {
  const normalBitmap = new Uint8Array(width * height * 4);
  const __normalBitmapAdr = changetype<usize>(normalBitmap);

  const invertR = load<f32>(params) != 0.0;
  const invertG = load<f32>(params + 4) != 0.0;
  const biasX = load<f32>(params + 8);
  const biasY = load<f32>(params + 12);
  const biasZ = load<f32>(params + 16);

  for (let y: i32 = 0; y < height; y++) {
    for (let x: i32 = 0; x < width; x++) {
      const index = (y * width + x) * 4;

      // Используем вынесенную функцию

      const lumaCenter = getLuma(bitmap, x, y, width);

      const left = x > 0 ? getLuma(bitmap, x - 1, y, width) : lumaCenter;
      const right = x < width - 1 ? getLuma(bitmap, x + 1, y, width) : lumaCenter;
      const up = y > 0 ? getLuma(bitmap, x, y - 1, width) : lumaCenter;
      const down = y < height - 1 ? getLuma(bitmap, x, y + 1, width) : lumaCenter;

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

      store<u8>(__normalBitmapAdr + index, ((invertR ? 1.0 - nX_f : nX_f) * 255.0) as u8);
      store<u8>(__normalBitmapAdr + index + 1, ((invertG ? 1.0 - nY_f : nY_f) * 255.0) as u8);
      store<u8>(__normalBitmapAdr + index + 2, (nZ_f * 255.0) as u8);
      store<u8>(__normalBitmapAdr + index + 3, 255 as u8);
    }
  }

  return __normalBitmapAdr;
}
