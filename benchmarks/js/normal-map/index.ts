import { generateNormalMapJS, loadImage } from "./utils";

export const jsNormalMap = async () => {
  const image = await loadImage("./assets/wall.jpg");
  const resultImageData = generateNormalMapJS(image, { invertG: false, invertR: false, biasX: 0, biasY: 0, biasZ: 0.5 });

  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;

  context.putImageData(resultImageData, 0, 0);
  const blob = await canvas.convertToBlob({ type: "image/png" });
  const url = URL.createObjectURL(blob);

  const img = document.createElement("img");
  img.src = url;

  document.body.appendChild(img);
};
