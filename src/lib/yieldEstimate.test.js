import assert from "node:assert/strict";
import test from "node:test";
import { calculateYieldEstimate } from "./yieldEstimate.js";

test("converts hectares to acres before calculating total yield", () => {
  const estimate = calculateYieldEstimate(2.5, "hectares", 1800);

  assert.ok(Math.abs(estimate.areaInAcres - 6.177625) < 1e-10);
  assert.ok(Math.abs(estimate.totalKg - 11119.725) < 1e-8);
  assert.ok(Math.abs(estimate.totalTonnes - 11.119725) < 1e-10);
});

test("uses acres without conversion and rejects invalid area", () => {
  const estimate = calculateYieldEstimate(2, "acres", 1250);

  assert.equal(estimate.areaInAcres, 2);
  assert.equal(estimate.totalKg, 2500);
  assert.equal(estimate.totalTonnes, 2.5);
  assert.throws(() => calculateYieldEstimate(0, "acres", 1250), RangeError);
  assert.throws(
    () => calculateYieldEstimate(Number.MAX_VALUE, "acres", 1250),
    RangeError,
  );
});
