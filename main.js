/**
 * ============================================================================
 * WIRELESS CHARGING SIMULATOR - main.js
 * ============================================================================
 * 
 * This simulation models inductive wireless power transfer between two 
 * coaxial circular coils based on undergraduate electromagnetics principles.
 * 
 * PHYSICAL MODEL:
 * ---------------
 * - Transmitter coil (charging pad): N1 turns, radius a1, carries AC current I1(t) = I0*cos(ωt)
 * - Receiver coil (phone): N2 turns, radius a2, coaxial with transmitter
 * - Separation distance: z (along the shared axis)
 * 
 * KEY EQUATIONS:
 * --------------
 * 1. Magnetic field on axis: Bz(z) = μ0 * N1 * I1 * a1² / (2 * (a1² + z²)^(3/2))
 * 2. Receiver area: A2 = π * a2²
 * 3. Flux linkage: λ2 = N2 * Bz * A2
 * 4. Mutual inductance: M = λ2 / I1 (computed with I1 = 1 A)
 * 5. Induced voltage (RMS): V_rms = ω * M * I0 / √2
 * 
 * UNITS:
 * ------
 * - All internal calculations use SI units (meters, henrys, amperes, volts, hertz)
 * - UI displays: cm for lengths, kHz for frequency, µH for inductance, mT for field
 * 
 * ASSUMPTIONS:
 * ------------
 * - Perfect coaxial alignment
 * - Magnetic field uniform across receiver coil area (near-axis approximation)
 * - Air-core coils (no ferromagnetic materials)
 * - Quasi-static regime (wavelength >> system size)
 * - No resistive losses, no capacitive effects
 * 
 * @author Wireless Charging Simulator
 * @version 1.0.0
 */

'use strict';

// ============================================================================
// PHYSICAL CONSTANTS
// ============================================================================

/**
 * Vacuum permeability (magnetic constant)
 * μ0 = 4π × 10^-7 H/m
 */
const MU_0 = 4 * Math.PI * 1e-7; // H/m (henrys per meter)


// ============================================================================
// SIMULATION STATE
// ============================================================================

/**
 * Central state object holding all current parameter values in SI units.
 * Updated whenever user changes any input control.
 */
const state = {
  N1: 20,        // Transmitter turns (unitless)
  N2: 15,        // Receiver turns (unitless)
  a1: 0.025,     // Transmitter radius [m] (2.5 cm)
  a2: 0.020,     // Receiver radius [m] (2.0 cm)
  I0: 1.0,       // Current amplitude [A]
  f: 200000,     // Frequency [Hz] (200 kHz)
  z: 0.010       // Separation distance [m] (1.0 cm)
};


// ============================================================================
// PHYSICS FUNCTIONS
// ============================================================================

/**
 * Compute magnetic flux density Bz on the axis of a circular coil.
 * 
 * This is the standard expression for the axial magnetic field of a 
 * current-carrying circular loop, derived from the Biot-Savart law.
 * 
 * Equation: Bz(z) = μ0 * N1 * I1 * a1² / (2 * (a1² + z²)^(3/2))
 *
 * @param {number} N1 - Number of turns (unitless)
 * @param {number} a1 - Coil radius [m]
 * @param {number} I1 - Coil current [A]
 * @param {number} z  - Axial distance from coil center [m]
 * @returns {number} Bz - Magnetic flux density on axis [Tesla]
 */
function Bz_on_axis(N1, a1, I1, z) {
  // Validate inputs
  if (a1 <= 0) return 0;
  if (z < 0) z = Math.abs(z);
  
  const numerator = MU_0 * N1 * I1 * a1 * a1;
  const denominator = 2 * Math.pow(a1 * a1 + z * z, 1.5);
  
  return numerator / denominator;
}

/**
 * Compute the area of a circular receiver coil.
 * 
 * Equation: A = π * r²
 *
 * @param {number} a2 - Radius of the receiver coil [m]
 * @returns {number} Area [m²]
 */
function receiverArea(a2) {
  if (a2 <= 0) return 0;
  return Math.PI * a2 * a2;
}

/**
 * Compute the total magnetic flux linkage through the receiver coil.
 * 
 * Flux linkage is the product of the number of turns and the magnetic 
 * flux through each turn. This assumes uniform field across the coil area.
 * 
 * Equation: λ2 = N2 * Bz * A2
 *
 * @param {number} N2 - Number of turns in receiver coil (unitless)
 * @param {number} Bz - Magnetic flux density at receiver location [Tesla]
 * @param {number} A2 - Receiver coil area [m²]
 * @returns {number} Flux linkage λ2 [Weber-turns]
 */
function fluxLinkage(N2, Bz, A2) {
  return N2 * Bz * A2;
}

/**
 * Compute the mutual inductance between transmitter and receiver coils.
 * 
 * Mutual inductance M is defined by λ2 = M * I1, so M = λ2 / I1.
 * We compute this by calculating the flux linkage with unit current (I1 = 1 A).
 * 
 * This approximation assumes the magnetic field is uniform across the 
 * receiver coil, which is valid when a2 << sqrt(a1² + z²).
 *
 * @param {number} N1 - Transmitter turns (unitless)
 * @param {number} N2 - Receiver turns (unitless)
 * @param {number} a1 - Transmitter radius [m]
 * @param {number} a2 - Receiver radius [m]
 * @param {number} z  - Coil separation distance [m]
 * @returns {number} Mutual inductance M [Henrys]
 */
function mutualInductance(N1, N2, a1, a2, z) {
  // Compute Bz with unit current (I1 = 1 A)
  const Bz = Bz_on_axis(N1, a1, 1.0, z);
  
  // Compute receiver area
  const A2 = receiverArea(a2);
  
  // M = λ2 / I1 = N2 * Bz * A2 / 1 = N2 * Bz * A2
  return fluxLinkage(N2, Bz, A2);
}

/**
 * Compute the RMS induced voltage in the receiver coil.
 * 
 * By Faraday's law: v_ind(t) = -dλ2/dt
 * For sinusoidal current I1(t) = I0*cos(ωt), the flux linkage is:
 *   λ2(t) = M * I0 * cos(ωt)
 * So:
 *   v_ind(t) = M * I0 * ω * sin(ωt)
 * 
 * Peak voltage: V_peak = ω * M * I0
 * RMS voltage:  V_rms  = V_peak / √2 = ω * M * I0 / √2
 *
 * @param {number} M  - Mutual inductance [H]
 * @param {number} I0 - Current amplitude [A]
 * @param {number} f  - Frequency [Hz]
 * @returns {number} RMS induced voltage [Volts]
 */
function inducedVoltageRms(M, I0, f) {
  const omega = 2 * Math.PI * f;
  const V_peak = omega * M * I0;
  return V_peak / Math.SQRT2;
}

/**
 * Compute the peak induced voltage (for reference).
 *
 * @param {number} M  - Mutual inductance [H]
 * @param {number} I0 - Current amplitude [A]
 * @param {number} f  - Frequency [Hz]
 * @returns {number} Peak induced voltage [Volts]
 */
function inducedVoltagePeak(M, I0, f) {
  const omega = 2 * Math.PI * f;
  return omega * M * I0;
}


// ============================================================================
// UNIT CONVERSION UTILITIES
// ============================================================================

/**
 * Convert centimeters to meters.
 * @param {number} cm - Value in centimeters
 * @returns {number} Value in meters
 */
function cmToM(cm) {
  return cm / 100;
}

/**
 * Convert meters to centimeters.
 * @param {number} m - Value in meters
 * @returns {number} Value in centimeters
 */
function mToCm(m) {
  return m * 100;
}

/**
 * Convert kilohertz to hertz.
 * @param {number} kHz - Value in kilohertz
 * @returns {number} Value in hertz
 */
function kHzToHz(kHz) {
  return kHz * 1000;
}

/**
 * Convert henrys to microhenrys.
 * @param {number} H - Value in henrys
 * @returns {number} Value in microhenrys
 */
function HToMicroH(H) {
  return H * 1e6;
}

/**
 * Convert Tesla to milliTesla.
 * @param {number} T - Value in Tesla
 * @returns {number} Value in milliTesla
 */
function TToMilliT(T) {
  return T * 1000;
}

/**
 * Convert Weber-turns to micro Weber-turns.
 * @param {number} Wb - Value in Weber-turns
 * @returns {number} Value in micro Weber-turns
 */
function WbToMicroWb(Wb) {
  return Wb * 1e6;
}


// ============================================================================
// DOM REFERENCES
// ============================================================================

// Input elements (sliders and number inputs)
const inputs = {
  n1Slider: null,
  n1Input: null,
  n2Slider: null,
  n2Input: null,
  a1Slider: null,
  a1Input: null,
  a2Slider: null,
  a2Input: null,
  i0Slider: null,
  i0Input: null,
  fSlider: null,
  fInput: null,
  zSlider: null,
  zInput: null
};

// Output display elements
const outputs = {
  voltage: null,
  inductance: null,
  bfield: null,
  flux: null
};

// Canvas elements
let voltageChart = null;
let geometryCanvas = null;
let geometryCtx = null;


// ============================================================================
// CHART CONFIGURATION AND INITIALIZATION
// ============================================================================

/**
 * Chart.js configuration for the voltage vs. distance plot.
 */
const chartConfig = {
  type: 'line',
  data: {
    labels: [],
    datasets: [{
      label: 'V_ind (RMS)',
      data: [],
      borderColor: '#f4a623',
      backgroundColor: 'rgba(244, 166, 35, 0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointHoverBackgroundColor: '#f4a623',
      pointHoverBorderColor: '#fff',
      pointHoverBorderWidth: 2
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 2,
    interaction: {
      intersect: false,
      mode: 'index'
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(22, 22, 31, 0.95)',
        titleColor: '#78dcca',
        bodyColor: '#e8e6e3',
        borderColor: '#2a2a38',
        borderWidth: 1,
        padding: 12,
        titleFont: {
          family: "'JetBrains Mono', monospace",
          size: 11
        },
        bodyFont: {
          family: "'JetBrains Mono', monospace",
          size: 12
        },
        callbacks: {
          title: function(context) {
            return `Distance: ${context[0].label} cm`;
          },
          label: function(context) {
            return `V_rms: ${context.parsed.y.toFixed(3)} V`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Separation Distance z (cm)',
          color: '#9a9890',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 11
          }
        },
        grid: {
          color: 'rgba(42, 42, 56, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#9a9890',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        }
      },
      y: {
        title: {
          display: true,
          text: 'Induced Voltage V_rms (V)',
          color: '#9a9890',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 11
          }
        },
        grid: {
          color: 'rgba(42, 42, 56, 0.5)',
          drawBorder: false
        },
        ticks: {
          color: '#9a9890',
          font: {
            family: "'JetBrains Mono', monospace",
            size: 10
          }
        },
        beginAtZero: true
      }
    }
  }
};

/**
 * Initialize the Chart.js line chart.
 */
function initChart() {
  const ctx = document.getElementById('voltage-chart');
  if (!ctx) {
    console.error('Chart canvas element not found');
    return;
  }
  voltageChart = new Chart(ctx, chartConfig);
}


// ============================================================================
// GEOMETRY DIAGRAM
// ============================================================================

/**
 * Draw a visual diagram of the two coaxial coils.
 * Shows transmitter and receiver coils with current parameters.
 */
function drawGeometryDiagram() {
  if (!geometryCtx) return;
  
  const canvas = geometryCanvas;
  const ctx = geometryCtx;
  const W = canvas.width;
  const H = canvas.height;
  
  // Clear canvas
  ctx.fillStyle = '#12121a';
  ctx.fillRect(0, 0, W, H);
  
  // Center point
  const centerX = W / 2;
  const baseY = H - 60;
  
  // Scale factors for visualization
  const maxRadius = Math.max(state.a1, state.a2);
  const radiusScale = 60 / maxRadius; // Scale to fit nicely
  const distanceScale = 25 / 0.01; // 1 cm = 25 pixels
  
  // Calculate visual dimensions
  const r1Visual = state.a1 * radiusScale;
  const r2Visual = state.a2 * radiusScale;
  const zVisual = state.z * distanceScale;
  
  // Clamp zVisual for display purposes
  const zDisplay = Math.min(zVisual, 120);
  
  // Draw axis line
  ctx.strokeStyle = '#2a2a38';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(centerX, baseY + 20);
  ctx.lineTo(centerX, 20);
  ctx.stroke();
  ctx.setLineDash([]);
  
  // Draw transmitter coil (bottom)
  ctx.strokeStyle = '#78dcca';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(centerX, baseY, r1Visual, r1Visual * 0.3, 0, 0, 2 * Math.PI);
  ctx.stroke();
  
  // Transmitter label
  ctx.fillStyle = '#78dcca';
  ctx.font = '11px JetBrains Mono';
  ctx.textAlign = 'center';
  ctx.fillText('TX Coil', centerX, baseY + 25);
  ctx.fillStyle = '#9a9890';
  ctx.font = '10px JetBrains Mono';
  ctx.fillText(`N₁=${state.N1}, a₁=${mToCm(state.a1).toFixed(1)}cm`, centerX, baseY + 38);
  
  // Draw receiver coil (top)
  const receiverY = baseY - zDisplay;
  ctx.strokeStyle = '#f4a623';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(centerX, receiverY, r2Visual, r2Visual * 0.3, 0, 0, 2 * Math.PI);
  ctx.stroke();
  
  // Receiver label
  ctx.fillStyle = '#f4a623';
  ctx.font = '11px JetBrains Mono';
  ctx.fillText('RX Coil', centerX, receiverY - 20);
  ctx.fillStyle = '#9a9890';
  ctx.font = '10px JetBrains Mono';
  ctx.fillText(`N₂=${state.N2}, a₂=${mToCm(state.a2).toFixed(1)}cm`, centerX, receiverY - 7);
  
  // Draw separation distance indicator
  ctx.strokeStyle = '#e05252';
  ctx.lineWidth = 1;
  const arrowX = centerX + Math.max(r1Visual, r2Visual) + 20;
  
  // Distance line
  ctx.beginPath();
  ctx.moveTo(arrowX, baseY);
  ctx.lineTo(arrowX, receiverY);
  ctx.stroke();
  
  // Arrow heads
  ctx.beginPath();
  ctx.moveTo(arrowX - 5, baseY - 8);
  ctx.lineTo(arrowX, baseY);
  ctx.lineTo(arrowX + 5, baseY - 8);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(arrowX - 5, receiverY + 8);
  ctx.lineTo(arrowX, receiverY);
  ctx.lineTo(arrowX + 5, receiverY + 8);
  ctx.stroke();
  
  // Distance label
  ctx.fillStyle = '#e05252';
  ctx.font = '11px JetBrains Mono';
  ctx.textAlign = 'left';
  ctx.fillText(`z = ${mToCm(state.z).toFixed(1)} cm`, arrowX + 8, (baseY + receiverY) / 2 + 4);
  
  // Draw magnetic field lines (simplified)
  ctx.strokeStyle = 'rgba(120, 220, 202, 0.3)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const offset = i * 15;
    ctx.beginPath();
    ctx.moveTo(centerX + offset, baseY);
    ctx.quadraticCurveTo(
      centerX + offset * 2.5,
      (baseY + receiverY) / 2,
      centerX + offset,
      receiverY
    );
    ctx.stroke();
  }
  
  // Draw current direction indicator on TX coil
  ctx.fillStyle = '#78dcca';
  ctx.font = '10px JetBrains Mono';
  ctx.textAlign = 'left';
  ctx.fillText(`I₀ = ${state.I0.toFixed(1)} A`, 15, 20);
  ctx.fillText(`f = ${(state.f / 1000).toFixed(0)} kHz`, 15, 35);
}


// ============================================================================
// MAIN COMPUTATION AND RENDERING
// ============================================================================

/**
 * Recompute all derived quantities and update the display.
 * Called whenever any input parameter changes.
 */
function recomputeAndRender() {
  // Compute derived quantities at current separation distance
  const M = mutualInductance(state.N1, state.N2, state.a1, state.a2, state.z);
  const V_rms = inducedVoltageRms(M, state.I0, state.f);
  const Bz = Bz_on_axis(state.N1, state.a1, state.I0, state.z);
  const A2 = receiverArea(state.a2);
  const lambda = fluxLinkage(state.N2, Bz, A2);
  
  // Update numeric displays
  if (outputs.voltage) {
    outputs.voltage.textContent = V_rms.toFixed(3);
  }
  if (outputs.inductance) {
    outputs.inductance.textContent = HToMicroH(M).toFixed(3);
  }
  if (outputs.bfield) {
    outputs.bfield.textContent = TToMilliT(Bz).toFixed(4);
  }
  if (outputs.flux) {
    outputs.flux.textContent = WbToMicroWb(lambda).toFixed(4);
  }
  
  // Update chart data
  updateChartData();
  
  // Update geometry diagram
  drawGeometryDiagram();
}

/**
 * Generate chart data for voltage vs. distance curve.
 * Uses current values of all parameters except z.
 */
function updateChartData() {
  if (!voltageChart) return;
  
  // Generate distance array: 0.1 cm to 5 cm, step 0.1 cm
  const distances_cm = [];
  const voltages = [];
  
  for (let z_cm = 0.1; z_cm <= 5.0; z_cm += 0.1) {
    const z_m = cmToM(z_cm);
    const M = mutualInductance(state.N1, state.N2, state.a1, state.a2, z_m);
    const V_rms = inducedVoltageRms(M, state.I0, state.f);
    
    distances_cm.push(z_cm.toFixed(1));
    voltages.push(V_rms);
  }
  
  // Update chart
  voltageChart.data.labels = distances_cm;
  voltageChart.data.datasets[0].data = voltages;
  voltageChart.update('none'); // 'none' for no animation on frequent updates
}


// ============================================================================
// INPUT HANDLERS
// ============================================================================

/**
 * Sync slider and number input values.
 * @param {HTMLInputElement} slider - Range input element
 * @param {HTMLInputElement} numberInput - Number input element
 */
function syncInputs(slider, numberInput) {
  // Slider -> Number
  slider.addEventListener('input', () => {
    numberInput.value = slider.value;
  });
  
  // Number -> Slider
  numberInput.addEventListener('input', () => {
    // Clamp value to slider range
    let val = parseFloat(numberInput.value);
    const min = parseFloat(slider.min);
    const max = parseFloat(slider.max);
    
    if (isNaN(val)) return;
    val = Math.max(min, Math.min(max, val));
    slider.value = val;
  });
}

/**
 * Set up event listeners for all input controls.
 */
function setupInputHandlers() {
  // N1 (transmitter turns)
  syncInputs(inputs.n1Slider, inputs.n1Input);
  const updateN1 = () => {
    state.N1 = parseInt(inputs.n1Slider.value, 10);
    recomputeAndRender();
  };
  inputs.n1Slider.addEventListener('input', updateN1);
  inputs.n1Input.addEventListener('change', () => {
    inputs.n1Slider.value = inputs.n1Input.value;
    updateN1();
  });
  
  // N2 (receiver turns)
  syncInputs(inputs.n2Slider, inputs.n2Input);
  const updateN2 = () => {
    state.N2 = parseInt(inputs.n2Slider.value, 10);
    recomputeAndRender();
  };
  inputs.n2Slider.addEventListener('input', updateN2);
  inputs.n2Input.addEventListener('change', () => {
    inputs.n2Slider.value = inputs.n2Input.value;
    updateN2();
  });
  
  // a1 (transmitter radius, cm -> m)
  syncInputs(inputs.a1Slider, inputs.a1Input);
  const updateA1 = () => {
    state.a1 = cmToM(parseFloat(inputs.a1Slider.value));
    recomputeAndRender();
  };
  inputs.a1Slider.addEventListener('input', updateA1);
  inputs.a1Input.addEventListener('change', () => {
    inputs.a1Slider.value = inputs.a1Input.value;
    updateA1();
  });
  
  // a2 (receiver radius, cm -> m)
  syncInputs(inputs.a2Slider, inputs.a2Input);
  const updateA2 = () => {
    state.a2 = cmToM(parseFloat(inputs.a2Slider.value));
    recomputeAndRender();
  };
  inputs.a2Slider.addEventListener('input', updateA2);
  inputs.a2Input.addEventListener('change', () => {
    inputs.a2Slider.value = inputs.a2Input.value;
    updateA2();
  });
  
  // I0 (current amplitude)
  syncInputs(inputs.i0Slider, inputs.i0Input);
  const updateI0 = () => {
    state.I0 = parseFloat(inputs.i0Slider.value);
    recomputeAndRender();
  };
  inputs.i0Slider.addEventListener('input', updateI0);
  inputs.i0Input.addEventListener('change', () => {
    inputs.i0Slider.value = inputs.i0Input.value;
    updateI0();
  });
  
  // f (frequency, kHz -> Hz)
  syncInputs(inputs.fSlider, inputs.fInput);
  const updateF = () => {
    state.f = kHzToHz(parseFloat(inputs.fSlider.value));
    recomputeAndRender();
  };
  inputs.fSlider.addEventListener('input', updateF);
  inputs.fInput.addEventListener('change', () => {
    inputs.fSlider.value = inputs.fInput.value;
    updateF();
  });
  
  // z (separation distance, cm -> m)
  syncInputs(inputs.zSlider, inputs.zInput);
  const updateZ = () => {
    state.z = cmToM(parseFloat(inputs.zSlider.value));
    recomputeAndRender();
  };
  inputs.zSlider.addEventListener('input', updateZ);
  inputs.zInput.addEventListener('change', () => {
    inputs.zSlider.value = inputs.zInput.value;
    updateZ();
  });
}


// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize the simulation after DOM is ready.
 */
function init() {
  // Get input element references
  inputs.n1Slider = document.getElementById('n1-slider');
  inputs.n1Input = document.getElementById('n1-input');
  inputs.n2Slider = document.getElementById('n2-slider');
  inputs.n2Input = document.getElementById('n2-input');
  inputs.a1Slider = document.getElementById('a1-slider');
  inputs.a1Input = document.getElementById('a1-input');
  inputs.a2Slider = document.getElementById('a2-slider');
  inputs.a2Input = document.getElementById('a2-input');
  inputs.i0Slider = document.getElementById('i0-slider');
  inputs.i0Input = document.getElementById('i0-input');
  inputs.fSlider = document.getElementById('f-slider');
  inputs.fInput = document.getElementById('f-input');
  inputs.zSlider = document.getElementById('z-slider');
  inputs.zInput = document.getElementById('z-input');
  
  // Get output element references
  outputs.voltage = document.getElementById('voltage-output');
  outputs.inductance = document.getElementById('inductance-output');
  outputs.bfield = document.getElementById('bfield-output');
  outputs.flux = document.getElementById('flux-output');
  
  // Get geometry canvas
  geometryCanvas = document.getElementById('geometry-canvas');
  if (geometryCanvas) {
    geometryCtx = geometryCanvas.getContext('2d');
  }
  
  // Validate that we found all required elements
  const allInputs = Object.values(inputs);
  const missingInputs = allInputs.filter(el => el === null);
  if (missingInputs.length > 0) {
    console.error('Some input elements not found in DOM');
  }
  
  // Initialize state from current input values
  if (inputs.n1Slider) state.N1 = parseInt(inputs.n1Slider.value, 10);
  if (inputs.n2Slider) state.N2 = parseInt(inputs.n2Slider.value, 10);
  if (inputs.a1Slider) state.a1 = cmToM(parseFloat(inputs.a1Slider.value));
  if (inputs.a2Slider) state.a2 = cmToM(parseFloat(inputs.a2Slider.value));
  if (inputs.i0Slider) state.I0 = parseFloat(inputs.i0Slider.value);
  if (inputs.fSlider) state.f = kHzToHz(parseFloat(inputs.fSlider.value));
  if (inputs.zSlider) state.z = cmToM(parseFloat(inputs.zSlider.value));
  
  // Set up input handlers
  setupInputHandlers();
  
  // Initialize chart
  initChart();
  
  // Initial computation and render
  recomputeAndRender();
  
  console.log('Wireless Charging Simulator initialized');
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', init);

