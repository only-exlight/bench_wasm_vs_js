import type { TTestResult } from "../interfaces";
import { Point } from "../js/models/point";
import { createTestData } from "../js/utils";
import { getBuffers } from "../utils";
import { createGpuBuffer, getGPUDevice, getPipeline } from "./utils";

export const testWebGpu = async (count: number): Promise<TTestResult> => {
  const data = createTestData(count);
  const device = await getGPUDevice();

  const packStart = performance.now();
  const { matrix, points } = getBuffers(data);
  const pointBuffer = createGpuBuffer(points, device);
  const matrixBuffer = createGpuBuffer(matrix, device);

  const resultBuffer = device.createBuffer({
    size: points.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
  });

  const stagingBuffer = device.createBuffer({
    size: points.byteLength,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  const packEnd = performance.now();

  const mathStart = performance.now();
  const computePipeline = getPipeline(device);
  const bindGroup = device.createBindGroup({
    layout: computePipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: pointBuffer } },
      { binding: 1, resource: { buffer: matrixBuffer } },
      { binding: 2, resource: { buffer: resultBuffer } },
    ],
  });

  const commandEncoder = device.createCommandEncoder();
  const passEncoder = commandEncoder.beginComputePass();
  passEncoder.setPipeline(computePipeline);
  passEncoder.setBindGroup(0, bindGroup);

  // Делим общее кол-во точек на размер группы (256)
  const workgroupCount = Math.ceil(count / 256);
  passEncoder.dispatchWorkgroups(workgroupCount);
  passEncoder.end();

  // КЛЮЧЕВОЙ МОМЕНТ: Копируем результат в staging буфер
  commandEncoder.copyBufferToBuffer(resultBuffer, 0, stagingBuffer, 0, points.byteLength);

  device.queue.submit([commandEncoder.finish()]);

  // Читаем результат из stagingBuffer
  await stagingBuffer.mapAsync(GPUMapMode.READ);
  // Делаем копию данных (.slice), чтобы можно было сразу сделать unmap()
  const resultData = new Float32Array(stagingBuffer.getMappedRange().slice(0));
  stagingBuffer.unmap();
  const mathEnd = performance.now();

  const unpackStart = performance.now();
  for (let i = 0; i < resultData.length; i++) {
    new Point(points[i * 2], points[i * 2 + 1]);
  }
  const unpackEnd = performance.now();

  const pack = packEnd - packStart;
  const math = mathEnd - mathStart;
  const unpack = unpackEnd - unpackStart;

  return { pack, math, unpack, summary: pack + math + unpack };
};
