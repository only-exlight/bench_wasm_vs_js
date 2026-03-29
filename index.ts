import type { TTestResult } from "./benchmarks/interfaces";
import { testJsBatch } from "./benchmarks/js/batch";
import { testJsObjects } from "./benchmarks/js/native";
import { jsNormalMap } from "./benchmarks/js/normal-map";
import { testWasmBatch } from "./benchmarks/wasm/batch";
import { wasmNormalMap } from "./benchmarks/wasm/normal-map";
import { testWasmWrapper } from "./benchmarks/wasm/wrap-calls";
import { testJsWrapOverWasmClasses, testPassToWasmObjectAddressesForHandling, testCallWasmForHandleAll } from "./benchmarks/wasm/wrap-js";
import { testWebGpu } from "./benchmarks/web-gpu/web-gpu";

const logResults = (name: string, res: TTestResult) =>
  console.info(
    `${name}
Pack data time: ${res.pack.toFixed(2)}ms.
Math time: ${res.math.toFixed(2)}ms.
Unpack data time: ${res.unpack.toFixed(2)}ms.
Summary time: ${res.summary.toFixed(2)}ms.`
  );

const TEST_DATA_LENGTH = 1000000;

const jsResults = testJsObjects(TEST_DATA_LENGTH);
logResults("JS Native. Apply matrix to points.", jsResults);

const jsBatchResult = testJsBatch(TEST_DATA_LENGTH);
logResults("JS Batch handling. Apply matrix to points.", jsBatchResult);

console.log("-----------------------------------------------------");

const wasmResults1 = testWasmBatch(TEST_DATA_LENGTH);
logResults("WASM Batch handling. Apply matrix to points.", wasmResults1);

const wasmResults2 = testWasmWrapper(TEST_DATA_LENGTH);
logResults("WASM-JS wrapper variant 1. Apply matrix to points.", wasmResults2);

const wasmResults3 = testJsWrapOverWasmClasses(TEST_DATA_LENGTH);
logResults("WASM-JS wrapper variant 2. Apply matrix to points.", wasmResults3);

const wasmResults4 = testPassToWasmObjectAddressesForHandling(TEST_DATA_LENGTH);
logResults("WASM-JS wrapper variant 3. Apply matrix to points.", wasmResults4);

const wasmResults5 = testCallWasmForHandleAll(TEST_DATA_LENGTH);
logResults("WASM-JS wrapper variant 4. Apply matrix to points.", wasmResults5);

const webGpuResult = await testWebGpu(TEST_DATA_LENGTH);
logResults("WebGPU handling. Apply matrix to points.", webGpuResult);

console.log("-----------------------------------------------------");

const wasmNormalMapResult = await wasmNormalMap();
logResults("WASM. Create image normal map.", wasmNormalMapResult);

const jsNormalMapResult = await jsNormalMap();
logResults("JS. Create image normal map.", jsNormalMapResult);
