export interface INormalMapParams {
  invertR: boolean;
  invertG: boolean;
  biasX?: number;
  biasY?: number;
  biasZ?: number;
}
export const loadImage = async (url: string) => {
  const img = document.createElement("img");
  img.src = url;
  await new Promise<void>((res) => img.addEventListener("load", () => res()));
  return img;
};

export const generateNormalMapJS = (image: HTMLImageElement, nmParams: INormalMapParams) => {
  const { biasZ = 0.5, biasX = 0, biasY = 0, invertG = false, invertR = false } = nmParams;
  const { width, height } = image;

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data; // Исходные пиксели (Uint8ClampedArray)

  const normalMap = ctx.createImageData(width, height);
  const normalData = normalMap.data; // Куда пишем результат

  const start = performance.now();

  // Выносим luma-функцию (в JS инлайнится движком автоматически)
  const getLuma = (px: number, py: number) => data[(py * width + px) * 4] / 255;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;

      // 1. Правильный расчет соседних пикселей (как в AS версии)
      const left = x > 0 ? getLuma(x - 1, y) : getLuma(x, y);
      const right = x < width - 1 ? getLuma(x + 1, y) : getLuma(x, y);
      const up = y > 0 ? getLuma(x, y - 1) : getLuma(x, y);
      const down = y < height - 1 ? getLuma(x, y + 1) : getLuma(x, y);

      const dx = right - left;
      const dy = up - down;

      // 2. Логика нормалей (dz должен быть сопоставим с dx/dy)
      const dz = 0.5 + biasZ;
      const nx = dx + biasX;
      const ny = dy + biasY;

      // 3. Нормализация вектора
      const len = Math.sqrt(nx * nx + ny * ny + dz * dz);
      const nX_n = nx / len;
      const nY_n = ny / len;
      const nZ_n = dz / len;

      // 4. Перевод в диапазон 0-255
      const finalX = (nX_n + 1) * 0.5;
      const finalY = (nY_n + 1) * 0.5;
      const finalZ = (nZ_n + 1) * 0.5;

      normalData[index] = (invertR ? 1 - finalX : finalX) * 255;
      normalData[index + 1] = (invertG ? 1 - finalY : finalY) * 255;
      normalData[index + 2] = finalZ * 255;
      normalData[index + 3] = 255; // Альфа-канал
    }
  }

  const end = performance.now();
  console.warn(`JS Normal map created: ${(end - start).toFixed(2)}ms`);

  return normalMap;
};
