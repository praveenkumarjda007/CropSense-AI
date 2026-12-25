export const HECTARES_TO_ACRES = 2.47105;

export function calculateYieldEstimate(area, unit, baselineYieldKgPerAcre) {
  if (!Number.isFinite(area) || area <= 0) {
    throw new RangeError("Area must be a finite number greater than zero.");
  }

  if (unit !== "acres" && unit !== "hectares") {
    throw new RangeError("Area unit must be acres or hectares.");
  }

  if (!Number.isFinite(baselineYieldKgPerAcre) || baselineYieldKgPerAcre <= 0) {
    throw new RangeError("Baseline yield must be a finite number greater than zero.");
  }

  const areaInAcres = unit === "hectares" ? area * HECTARES_TO_ACRES : area;
  const totalKg = areaInAcres * baselineYieldKgPerAcre;
  if (!Number.isFinite(areaInAcres) || !Number.isFinite(totalKg)) {
    throw new RangeError("Calculated yield exceeds the supported number range.");
  }

  return {
    areaInAcres,
    totalKg,
    totalTonnes: totalKg / 1000,
  };
}
