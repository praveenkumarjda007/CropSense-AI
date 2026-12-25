export const CROPS = [
  { id: "rice", name: "Rice" },
  { id: "wheat", name: "Wheat" },
  { id: "maize", name: "Maize" },
  { id: "cotton", name: "Cotton" },
  { id: "soybean", name: "Soybean" },
];

export const STATES = [
  { id: "maharashtra", name: "Maharashtra" },
  { id: "punjab", name: "Punjab" },
  { id: "tamil-nadu", name: "Tamil Nadu" },
];

// These figures are illustrative examples only, not official or validated benchmarks.
export const DEMO_BENCHMARKS = [
  { crop: "soybean", state: "maharashtra", district: "Pune", baselineYieldKgPerAcre: 620 },
  { crop: "maize", state: "maharashtra", district: "Pune", baselineYieldKgPerAcre: 1680 },
  { crop: "cotton", state: "maharashtra", district: "Nashik", baselineYieldKgPerAcre: 580 },
  { crop: "maize", state: "maharashtra", district: "Nashik", baselineYieldKgPerAcre: 1540 },
  { crop: "wheat", state: "punjab", district: "Ludhiana", baselineYieldKgPerAcre: 1820 },
  { crop: "rice", state: "punjab", district: "Ludhiana", baselineYieldKgPerAcre: 2100 },
  { crop: "wheat", state: "punjab", district: "Patiala", baselineYieldKgPerAcre: 1760 },
  { crop: "rice", state: "punjab", district: "Patiala", baselineYieldKgPerAcre: 1980 },
  { crop: "cotton", state: "punjab", district: "Patiala", baselineYieldKgPerAcre: 640 },
  { crop: "rice", state: "tamil-nadu", district: "Thanjavur", baselineYieldKgPerAcre: 2300 },
  { crop: "maize", state: "tamil-nadu", district: "Thanjavur", baselineYieldKgPerAcre: 1720 },
  { crop: "cotton", state: "tamil-nadu", district: "Coimbatore", baselineYieldKgPerAcre: 690 },
  { crop: "maize", state: "tamil-nadu", district: "Coimbatore", baselineYieldKgPerAcre: 1830 },
];
