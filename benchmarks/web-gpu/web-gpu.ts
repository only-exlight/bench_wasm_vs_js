import { createTestData } from "../js/utils";
import { getBuffers } from "../utils";
import { createBuffer, getGPUDevice, getPipeline } from "./utils";

export const testWebGpu = async (count: number) => {
  const data = createTestData(count);
  const device = await getGPUDevice();
  const { matrix, points } = getBuffers(data);

  const start = performance.now();
  // 1. Создаем рабочие буферы
  const pointBuffer = createBuffer(points, device);
  const matrixBuffer = createBuffer(matrix, device);

  // 2. РЕЗУЛЬТИРУЮЩИЙ БУФЕР (GPU Side)
  // Добавляем COPY_SRC, чтобы данные можно было скопировать отсюда
  const resultBuffer = device.createBuffer({
    size: points.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
  });

  // 3. STAGING БУФЕР (CPU Side)
  // Этот буфер "мост" — он примет данные для JS
  const stagingBuffer = device.createBuffer({
    size: points.byteLength,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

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

  // Отправляем команды в очередь
  device.queue.submit([commandEncoder.finish()]);

  // 4. Читаем результат из stagingBuffer
  await stagingBuffer.mapAsync(GPUMapMode.READ);
  // Делаем копию данных (.slice), чтобы можно было сразу сделать unmap()
  const resultData = new Float32Array(stagingBuffer.getMappedRange().slice(0));
  stagingBuffer.unmap();
  const end = performance.now();

  console.warn(`WebGPU transform finished: ${end - start} ms`)

  console.log("Transformed Points:", resultData);
};
