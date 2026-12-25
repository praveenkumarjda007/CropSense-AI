import { useMemo, useState } from "react";
import { CROPS, DEMO_BENCHMARKS, STATES } from "./data/cropBenchmarks.js";
import { calculateYieldEstimate } from "./lib/yieldEstimate.js";

const INITIAL_FORM = {
  area: "",
  unit: "acres",
  crop: "",
  state: "",
  district: "",
};

const numberFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

function formatNumber(value) {
  return numberFormat.format(value);
}

function getCropName(id) {
  return CROPS.find((crop) => crop.id === id)?.name ?? id;
}

function getStateName(id) {
  return STATES.find((state) => state.id === id)?.name ?? id;
}

function LeafMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="brand-mark">
      <rect width="40" height="40" rx="13" fill="currentColor" />
      <path
        d="M28.7 10.5c-8.1.4-13.2 2.8-15.1 7.2-1.5 3.5.5 6.9 4.1 6.6 4.9-.4 8.9-6.7 11-13.8Z"
        fill="none"
        stroke="#f7f5ed"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.8 29.5c2-5 6-8.6 12-11.6" fill="none" stroke="#f7f5ed" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function FieldIllustration() {
  return (
    <svg aria-hidden="true" viewBox="0 0 390 220" className="field-illustration">
      <path d="M0 161c64-24 124-25 185-7 74 22 133 18 205-9v75H0Z" fill="#e8eddf" />
      <path d="M0 184c79-36 141-35 211-9 63 24 116 21 179-3" fill="none" stroke="#bac9ac" strokeWidth="2" />
      <path d="M0 204c72-32 143-30 211-7 64 22 118 19 179-4" fill="none" stroke="#bac9ac" strokeWidth="2" />
      <path d="M281 143c0-25 11-41 33-48" fill="none" stroke="#6f8b66" strokeWidth="3" strokeLinecap="round" />
      <path d="M302 107c-14-2-23-8-26-19 13-2 23 4 26 19Z" fill="#819b72" />
      <path d="M309 101c1-15 9-25 21-29 2 13-5 23-21 29Z" fill="#9caf83" />
      <path d="M316 93c-3-14 1-24 11-32 6 11 2 22-11 32Z" fill="#718d68" />
      <circle cx="81" cy="85" r="28" fill="#f4ead4" />
      <path d="M73 87h16M81 79v16" stroke="#d1b478" strokeWidth="2" strokeLinecap="round" />
      <path d="M110 149v-34m-9 18 9-10 9 10m-9-1 9-10" fill="none" stroke="#809975" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M134 157v-29m-8 13 8-9 8 9m-8-1 8-9" fill="none" stroke="#9aad84" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const cropOptions = useMemo(() => {
    if (!form.state) return CROPS;

    const cropIds = new Set(
      DEMO_BENCHMARKS.filter((row) => row.state === form.state).map((row) => row.crop),
    );
    return CROPS.filter((crop) => cropIds.has(crop.id));
  }, [form.state]);

  const districtOptions = useMemo(() => {
    if (!form.state || !form.crop) return [];

    return [
      ...new Set(
        DEMO_BENCHMARKS.filter(
          (row) => row.state === form.state && row.crop === form.crop,
        ).map((row) => row.district),
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [form.crop, form.state]);

  function updateForm(updates) {
    setForm((current) => ({ ...current, ...updates }));
    setErrors({});
    setResult(null);
  }

  function handleStateChange(event) {
    const nextState = event.target.value;
    const cropStillAvailable = DEMO_BENCHMARKS.some(
      (row) => row.state === nextState && row.crop === form.crop,
    );

    updateForm({
      state: nextState,
      crop: form.crop && !cropStillAvailable ? "" : form.crop,
      district: "",
    });
  }

  function handleCropChange(event) {
    const nextCrop = event.target.value;
    const districtStillAvailable = DEMO_BENCHMARKS.some(
      (row) =>
        row.state === form.state &&
        row.crop === nextCrop &&
        row.district === form.district,
    );

    updateForm({
      crop: nextCrop,
      district: districtStillAvailable ? form.district : "",
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const area = Number(form.area);
    if (!form.area.trim()) {
      nextErrors.area = "Enter your farm area.";
    } else if (!Number.isFinite(area) || area <= 0) {
      nextErrors.area = "Enter a number greater than zero.";
    }
    if (!form.crop) nextErrors.crop = "Choose a crop.";
    if (!form.state) nextErrors.state = "Choose a state.";
    if (!form.district) nextErrors.district = "Choose a district.";

    const benchmark = DEMO_BENCHMARKS.find(
      (row) =>
        row.crop === form.crop &&
        row.state === form.state &&
        row.district === form.district,
    );
    if (!Object.keys(nextErrors).length && !benchmark) {
      nextErrors.combination = "That crop and location are not in the local demo dataset. Choose another combination.";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setResult(null);
      return;
    }

    let estimate;
    try {
      estimate = calculateYieldEstimate(area, form.unit, benchmark.baselineYieldKgPerAcre);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      setErrors({ area: "That area is too large to calculate. Enter a smaller value." });
      setResult(null);
      return;
    }

    setErrors({});
    setResult({
      ...estimate,
      area,
      unit: form.unit,
      crop: form.crop,
      state: form.state,
      district: form.district,
      baselineYieldKgPerAcre: benchmark.baselineYieldKgPerAcre,
    });
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setErrors({});
    setResult(null);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="CropSense AI home">
          <LeafMark />
          <span>CropSense AI</span>
        </a>
        <div className="topbar-note">
          <span className="status-dot" />
          LOCAL DEMO · NO ACCOUNT NEEDED
        </div>
      </header>

      <main id="top" className="page-content">
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="eyebrow"><span /> A clearer view of your harvest</p>
            <h1 id="page-title">Crop Yield<br className="mobile-break" /> Estimator</h1>
            <p className="intro-description">
              Get a simple, illustrative yield estimate for your farm. It is a
              demonstration benchmark—not a promise of what your harvest will be.
            </p>
            <div className="trust-note">
              <span className="trust-icon" aria-hidden="true">i</span>
              <p>Estimates are for learning and planning only, not a precise forecast.</p>
            </div>
          </div>
          <div className="intro-art" aria-hidden="true">
            <span className="art-caption">GROW WITH CONTEXT</span>
            <FieldIllustration />
            <span className="art-coordinate">FIELD NOTES / INDIA</span>
          </div>
        </section>

        <section className="estimator-layout" aria-label="Yield estimate">
          <div className="form-card">
            <div className="card-heading">
              <div>
                <p className="section-kicker">YOUR FARM DETAILS</p>
                <h2>Set up your estimate</h2>
              </div>
              <span className="step-label"><span>01</span> OF 01</span>
            </div>
            <p className="form-intro">Choose a crop and location from the local demo data.</p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="area-row">
                <div className="field-group">
                  <label htmlFor="area">Farm area <span className="required-mark">*</span></label>
                  <div className={`input-with-unit${errors.area ? " has-error" : ""}`}>
                    <input
                      id="area"
                      name="area"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      placeholder="e.g. 2.5"
                      value={form.area}
                      onChange={(event) => updateForm({ area: event.target.value })}
                      aria-invalid={Boolean(errors.area)}
                      aria-describedby={errors.area ? "area-error" : "area-help"}
                      required
                    />
                    <label className="visually-hidden" htmlFor="unit">Area unit</label>
                    <select
                      id="unit"
                      name="unit"
                      value={form.unit}
                      onChange={(event) => updateForm({ unit: event.target.value })}
                      aria-label="Area unit"
                    >
                      <option value="acres">Acres</option>
                      <option value="hectares">Hectares</option>
                    </select>
                  </div>
                  {errors.area ? (
                    <p className="field-error" id="area-error">{errors.area}</p>
                  ) : (
                    <p className="field-help" id="area-help">Enter a value greater than zero.</p>
                  )}
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="crop">Crop <span className="required-mark">*</span></label>
                <div className="select-wrap">
                  <select
                    id="crop"
                    name="crop"
                    value={form.crop}
                    onChange={handleCropChange}
                    aria-invalid={Boolean(errors.crop)}
                    aria-describedby={errors.crop ? "crop-error" : "crop-help"}
                    required
                  >
                    <option value="">Select a crop</option>
                    {cropOptions.map((crop) => (
                      <option value={crop.id} key={crop.id}>{crop.name}</option>
                    ))}
                  </select>
                  <span className="select-chevron" aria-hidden="true" />
                </div>
                {errors.crop ? (
                  <p className="field-error" id="crop-error">{errors.crop}</p>
                ) : (
                  <p className="field-help" id="crop-help">
                    {form.state ? "Options are limited to this state's demo data." : "Choose a state to narrow the crop list."}
                  </p>
                )}
              </div>

              <div className="location-row">
                <div className="field-group">
                  <label htmlFor="state">State <span className="required-mark">*</span></label>
                  <div className="select-wrap">
                    <select
                      id="state"
                      name="state"
                      value={form.state}
                      onChange={handleStateChange}
                      aria-invalid={Boolean(errors.state)}
                      aria-describedby={errors.state ? "state-error" : undefined}
                      required
                    >
                      <option value="">Select a state</option>
                      {STATES.map((state) => (
                        <option value={state.id} key={state.id}>{state.name}</option>
                      ))}
                    </select>
                    <span className="select-chevron" aria-hidden="true" />
                  </div>
                  {errors.state && <p className="field-error" id="state-error">{errors.state}</p>}
                </div>
                <div className="field-group">
                  <label htmlFor="district">District <span className="required-mark">*</span></label>
                  <div className="select-wrap">
                    <select
                      id="district"
                      name="district"
                      value={form.district}
                      onChange={(event) => updateForm({ district: event.target.value })}
                      disabled={!form.crop || !form.state}
                      aria-invalid={Boolean(errors.district)}
                      aria-describedby={errors.district ? "district-error" : "district-help"}
                      required
                    >
                      <option value="">
                        {form.crop && form.state ? "Select a district" : "Choose crop & state first"}
                      </option>
                      {districtOptions.map((district) => (
                        <option value={district} key={district}>{district}</option>
                      ))}
                    </select>
                    <span className="select-chevron" aria-hidden="true" />
                  </div>
                  {errors.district ? (
                    <p className="field-error" id="district-error">{errors.district}</p>
                  ) : (
                    <p className="field-help" id="district-help">Districts match the selected crop.</p>
                  )}
                </div>
              </div>

              {errors.combination && (
                <p className="combination-error" role="alert">{errors.combination}</p>
              )}

              <div className="form-actions">
                <button className="button-primary" type="submit">
                  Estimate yield
                  <span aria-hidden="true">→</span>
                </button>
                <button className="button-reset" type="button" onClick={handleReset}>
                  Reset fields
                </button>
              </div>
            </form>
          </div>

          <aside className="context-card">
            <span className="context-icon" aria-hidden="true">✳</span>
            <p className="section-kicker">A NOTE FROM CROPSENSE AI</p>
            <h2>Every field is different.</h2>
            <p>
              This small sample uses the same demonstration baseline for a
              selected crop and district. Your actual harvest depends on much more.
            </p>
            <div className="context-divider" />
            <p className="context-foot">Weather · Soil · Seed · Irrigation · Farm practices</p>
          </aside>
        </section>

        {result && (
          <section className="result-card" aria-labelledby="result-heading" aria-live="polite">
            <div className="result-topline">
              <div>
                <p className="section-kicker">YOUR ILLUSTRATIVE DEMO ESTIMATE</p>
                <h2 id="result-heading">{getCropName(result.crop)} <span>·</span> {result.district}, {getStateName(result.state)}</h2>
              </div>
              <span className="demo-badge"><span /> DEMONSTRATION ONLY</span>
            </div>

            <div className="yield-highlight">
              <div>
                <p className="yield-label">Estimated total yield</p>
                <p className="yield-value">{formatNumber(result.totalKg)} <span>kg</span></p>
              </div>
              <div className="tonnes-value">
                <span className="tonnes-icon" aria-hidden="true">↗</span>
                <p>{formatNumber(result.totalTonnes)} <span>metric tonnes</span></p>
              </div>
            </div>

            <div className="result-details">
              <div className="result-detail">
                <span>Area entered</span>
                <strong>{formatNumber(result.area)} {result.unit}</strong>
                <small>{formatNumber(result.areaInAcres)} acres used in calculation</small>
              </div>
              <div className="result-detail">
                <span>Baseline used</span>
                <strong>{formatNumber(result.baselineYieldKgPerAcre)} kg / acre</strong>
                <small>Illustrative demonstration benchmark</small>
              </div>
              <div className="result-detail">
                <span>Calculation</span>
                <strong>{formatNumber(result.areaInAcres)} × {formatNumber(result.baselineYieldKgPerAcre)}</strong>
                <small>Area in acres × baseline kg per acre</small>
              </div>
            </div>
            <p className="result-disclaimer">
              Demonstration estimate only. Actual results vary with weather, soil,
              seed, irrigation, and farm practices.
            </p>
            <button className="result-reset" type="button" onClick={handleReset}>Start a new estimate <span aria-hidden="true">↗</span></button>
          </section>
        )}

        <section className="how-section" aria-labelledby="how-heading">
          <div className="how-heading">
            <p className="section-kicker">SIMPLE BY DESIGN</p>
            <h2 id="how-heading">How this estimate works</h2>
            <p>Transparent inputs. A straightforward calculation. No hidden prediction model.</p>
          </div>
          <div className="how-steps">
            <article className="how-step">
              <span className="step-number">01</span>
              <h3>Choose your field</h3>
              <p>Enter area, crop, state, and a supported district.</p>
            </article>
            <article className="how-step">
              <span className="step-number">02</span>
              <h3>Convert the area</h3>
              <p>Hectares are converted at 1 ha = 2.47105 acres.</p>
            </article>
            <article className="how-step">
              <span className="step-number">03</span>
              <h3>See the estimate</h3>
              <p>Area in acres × the local demo baseline gives estimated kg.</p>
            </article>
          </div>
        </section>

        <footer className="page-footer">
          <div className="footer-brand"><LeafMark /><span>CropSense AI</span></div>
          <p>Local demonstration data · Not an official agricultural forecast</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
