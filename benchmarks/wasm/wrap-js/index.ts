import * as wasm from "../../../build/release";
import type { IPoint, TTestResult } from "../../interfaces";
import { Point } from "./models/point";
import { createTestData } from "./utils";

/**
 * The test is based on classes storing their data inside a web assembly.
 * Such classes are a thin wrapper over web assembler classes.
 */
export const testJsWrapOverWasmClasses = (count: number): TTestResult => {
  const data = createTestData(count);

  const results: IPoint[] = [];
  const mathStart = performance.now();
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    results.push(element.matrix.transformPoint(element.point));
  }
  const mathEnd = performance.now();

  const math = mathEnd - mathStart;
  const unpack = 0;
  const pack = 0;
  const summary = pack + math + unpack;

  return { math, unpack, pack, summary };
};

/**
 * The test is based on classes storing their data inside a web assembly.
 * Such classes are a thin wrapper over web assembler classes.
 * Into WASM pass addresses array for handling.
 */
export const testPassToWasmObjectAddressesForHandling = (count: number): TTestResult => {
  const data = createTestData(count);

  const packStart = performance.now();
  const matrixPtrs: number[] = [];
  const pointPtrs: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const element = data[i];
    matrixPtrs.push(element.matrix.__address as number);
    pointPtrs.push(element.point.__address as number);
  }
  const packEnd = performance.now();
  const mathStart = performance.now();
  const results = wasm.transformPointsByMatrixes(matrixPtrs, pointPtrs);
  const mathEnd = performance.now();

  const unpackStart = performance.now();
  const resultPoints: Point[] = [];
  for (let i = 0; i < results.length; i++) {
    const element = results[i];
    resultPoints.push(Point.__fromAddress(element));
  }
  const unpackEnd = performance.now();

  const math = mathEnd - mathStart;
  const unpack = unpackEnd - unpackStart;
  const pack = packEnd - packStart;
  const summary = pack + math + unpack;

  return { math, unpack, pack, summary };
};

/**
 * This test simply tells the web assembler to process everything there is. There is no data transfer at all.
 */
export const testCallWasmForHandleAll = (count: number): TTestResult => {
  const data = createTestData(count);

  const mathStart = performance.now();
  const results = wasm.transformAll();
  const mathEnd = performance.now();

  const unpackStart = performance.now();
  const resultPoints: Point[] = [];
  for (let i = 0; i < results.length; i++) {
    const element = results[i];
    resultPoints.push(Point.__fromAddress(element));
  }
  const unpackEnd = performance.now();

  const math = mathEnd - mathStart;
  const unpack = unpackEnd - unpackStart;
  const pack = 0;
  const summary = pack + math + unpack;

  return { math, unpack, pack, summary };
};
