import { testJsBatch } from "./benchmarks/js/batch";
import { testJsObjects } from "./benchmarks/js/native";
import { jsNormalMap } from "./benchmarks/js/normal-map";
import { testWasmBatch } from "./benchmarks/wasm/batch";
import { wasmNormalMap } from "./benchmarks/wasm/normal-map";
import { testWasmWrapper } from "./benchmarks/wasm/wrap-calls";
import { testWasmWrapper2, testWasmWrapper3, testWasmWrapper4 } from "./benchmarks/wasm/wrap-js";
import { testWebGpu } from "./benchmarks/web-gpu/web-gpu";

const TEST_DATA_LENGTH = 1000000;

testJsObjects(TEST_DATA_LENGTH);

testJsBatch(TEST_DATA_LENGTH);

testWasmBatch(TEST_DATA_LENGTH);

testWasmWrapper(TEST_DATA_LENGTH);

testWasmWrapper2(TEST_DATA_LENGTH);

testWasmWrapper3(TEST_DATA_LENGTH);

testWasmWrapper4(TEST_DATA_LENGTH);

await testWebGpu(TEST_DATA_LENGTH);

wasmNormalMap();

jsNormalMap();
