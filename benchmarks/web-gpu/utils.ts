export const getGPUDevice = async (): Promise<GPUDevice> => {
  if (!navigator.gpu) {
    throw new Error("WebGPU is not supported on this device");
  }

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    throw new Error("Failed to get GPU adapter");
  }
  return await adapter.requestDevice();
};

export const getPipeline = (device: GPUDevice) => {
  const computeShaderModule = device.createShaderModule({
    code: `
          @group(0) @binding(0) var<storage, read> points : array<f32>;
          @group(0) @binding(1) var<storage, read> matrices : array<f32>;

          @group(0) @binding(2) var<storage, read_write> resultPoints : array<f32>;
          @compute @workgroup_size(256)
          fn main(@builtin(global_invocation_id) id : vec3<u32>) {
              let pointIdx = id.x;

              // Допустим, мы передаем 1 000 000 точек.
              // Нужно убедиться, что лишние потоки (из последней группы) ничего не делают.
              if (pointIdx >= 1000000u) { return; }

              let pOffset = pointIdx * 2u;
              let mOffset = pointIdx * 9u;

              let x = points[pOffset];
              let y = points[pOffset + 1u];

              let a = matrices[mOffset + 0u];
              let b = matrices[mOffset + 1u];
              let c = matrices[mOffset + 2u];
              let d = matrices[mOffset + 3u];
              let e = matrices[mOffset + 4u];
              let f = matrices[mOffset + 5u];

              resultPoints[pOffset] = a * x + b * y + c;
              resultPoints[pOffset + 1u] = d * x + e * y + f;
          }
        `,
  });

  return device.createComputePipeline({
    layout: "auto",
    compute: {
      module: computeShaderModule,
      entryPoint: "main",
    },
  });
};

export const createGpuBuffer = (data: Float32Array, device: GPUDevice) => {
  const buffer = device.createBuffer({
    size: data.length * 4, // 4 bytes per float32
    usage: GPUBufferUsage.STORAGE,
    mappedAtCreation: true,
  });
  new Float32Array(buffer.getMappedRange()).set(data);
  buffer.unmap();

  return buffer;
};
