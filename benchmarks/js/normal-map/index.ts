import type { TTestResult } from "../../interfaces";
import { generateNormalMapJS, loadImage } from "./utils";

export const jsNormalMap = async (): Promise<TTestResult> => {
  const image = await loadImage("./assets/wall.jpg");
  const { width, height } = image;

  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  context.drawImage(image, 0, 0);
  const imageData = context.getImageData(0, 0, width, height);

  const start = performance.now();
  const resultPixels = generateNormalMapJS(imageData.data, width, height, {
    invertG: false,
    invertR: false,
    biasX: 0,
    biasY: 0,
    biasZ: 0.5,
  });
  const end = performance.now();

  const resultImageData = new ImageData(resultPixels, image.width, image.height);
  context.putImageData(resultImageData, 0, 0);
  const blob = await canvas.convertToBlob({ type: "image/png" });
  const url = URL.createObjectURL(blob);

  const img = document.createElement("img");
  img.src = url;

  document.body.appendChild(img);

  return { math: end - start, pack: 0, unpack: 0, summary: end - start };
};
