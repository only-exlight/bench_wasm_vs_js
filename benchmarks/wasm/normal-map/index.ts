import * as wasm from "../../../build/release";
import type { TTestResult } from "../../interfaces";

export const loadImage = async (url: string) => {
  const img = document.createElement("img");
  img.src = url;
  await new Promise<void>((res) => img.addEventListener("load", () => res()));
  return img;
};

export const wasmNormalMap = async (): Promise<TTestResult> => {
  const image = await loadImage("./assets/wall.jpg");
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, image.width, image.height);

  const __bitmapAdr = wasm.__pin(wasm.__new(data.length, 1));

  // 2. Создаем View и копируем пиксели
  const wasmPixels = new Uint8Array(wasm.memory.buffer, __bitmapAdr, data.length);
  wasmPixels.set(data);

  const __paramsAdr = wasm.__pin(wasm.__new(5 * 4, 1));
  const nmParams = new Float32Array(wasm.memory.buffer, __paramsAdr, 5);
  nmParams.set([0, 0, 0, 0, 0.5]);

  const start = performance.now();

  const __resultAdr = wasm.generateNormalMap(__bitmapAdr, image.width, image.height, __paramsAdr);
  const end = performance.now();

  const resultPixels = new Uint8ClampedArray(wasm.memory.buffer, __resultAdr, data.length);
  const resultImageData = new ImageData(resultPixels, image.width, image.height);

  context.putImageData(resultImageData, 0, 0);
  const blob = await canvas.convertToBlob({ type: "image/png" });

  const url = URL.createObjectURL(blob);

  const img = document.createElement("img");
  img.src = url;

  document.body.appendChild(img);
  return { math: end - start, pack: 0, summary: end - start, unpack: 0 };
};
