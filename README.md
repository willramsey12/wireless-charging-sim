# ⚡ Wireless Charging Simulator

An interactive web-based simulation of inductive wireless power transfer between two coaxial circular coils. Built using vanilla HTML, CSS, and JavaScript with no build step required.

![Wireless Charging Simulation](https://img.shields.io/badge/Status-Ready-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

## Overview

This educational simulation demonstrates the fundamental physics behind wireless smartphone charging using electromagnetic induction. Users can adjust physical parameters of a two-coil system and observe how the induced voltage changes in real-time.

### Physics Background

The simulation models a simplified wireless power transfer system consisting of:

- **Transmitter coil (charging pad):** A circular coil carrying alternating current
- **Receiver coil (smartphone):** A coaxial circular coil at some distance above the transmitter

The key electromagnetic principles demonstrated:

1. **Magnetic field generation:** A current-carrying coil produces a magnetic field (Biot-Savart law)
2. **Magnetic flux linkage:** The magnetic field threading through the receiver coil
3. **Mutual inductance:** The geometric coupling between the two coils
4. **Electromagnetic induction:** Time-varying flux induces a voltage (Faraday's law)

## Key Equations

### Axial Magnetic Field

The magnetic flux density on the axis of a circular coil with N₁ turns, radius a₁, carrying current I₁:

```
Bz(z) = μ₀ · N₁ · I₁ · a₁² / (2 · (a₁² + z²)^(3/2))
```

where μ₀ = 4π × 10⁻⁷ H/m is the vacuum permeability.

### Flux Linkage

Total magnetic flux linked by the receiver coil with N₂ turns and area A₂ = πa₂²:

```
λ₂ = N₂ · Bz · A₂
```

### Mutual Inductance

Defined by λ₂ = M · I₁:

```
M = N₂ · Bz(I₁=1) · A₂
```

### Induced Voltage

For sinusoidal current I₁(t) = I₀·cos(ωt), Faraday's law gives:

```
V_ind,peak = ω · M · I₀
V_ind,rms = ω · M · I₀ / √2
```

where ω = 2πf is the angular frequency.

## Features

### Interactive Controls

- **Coil separation distance (z):** 0.1 cm to 5 cm
- **Operating frequency (f):** 50 kHz to 500 kHz
- **Transmitter current amplitude (I₀):** 0.1 A to 3 A
- **Number of turns (N₁, N₂):** 5 to 50 turns
- **Coil radii (a₁, a₂):** 0.5 cm to 5 cm

### Real-time Outputs

- Induced RMS voltage
- Mutual inductance (in µH)
- Magnetic field strength at receiver (in mT)
- Flux linkage (in µWb·turns)
- Interactive voltage vs. distance plot
- Dynamic coil geometry diagram

## How to Run

### Option 1: Open Directly

Simply open `index.html` in a modern web browser. No server required.

```bash
# macOS
open index.html

# Linux
xdg-open index.html

# Windows
start index.html
```

### Option 2: Local Development Server

For a more robust development experience:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (npx)
npx serve .
```

Then navigate to `http://localhost:8000` in your browser.

### Option 3: GitHub Pages

1. Push this repository to GitHub
2. Go to Settings → Pages
3. Select "Deploy from a branch" and choose `main` (or `master`)
4. Your simulation will be available at `https://<username>.github.io/<repo-name>/`

## Project Structure

```
WirelessChargingSim/
├── index.html          # Main HTML page
├── style.css           # Styling (dark theme, responsive)
├── main.js             # Simulation logic and physics
├── README.md           # This file
└── docs/
    └── physics-notes.md  # Detailed physics derivations
```

## Assumptions and Limitations

This simulation makes several simplifying assumptions for educational clarity:

| Assumption | Reality |
|------------|---------|
| Perfect coaxial alignment | Real systems may be misaligned |
| Uniform field over receiver | Field varies across the coil area |
| Air-core coils | Real chargers use ferrite cores |
| No resistive losses | Real coils have resistance |
| No capacitive tuning | Real systems use resonant circuits |
| Quasi-static approximation | Valid at typical Qi frequencies |

These simplifications are appropriate for demonstrating fundamental principles but would need to be relaxed for accurate engineering design.

## Educational Use

This simulation is designed for:

- Undergraduate electromagnetics courses
- Introduction to wireless power transfer
- Demonstrating Faraday's law and mutual inductance
- Understanding parameter trade-offs in inductive systems

### Suggested Explorations

1. **Distance dependency:** Note how voltage drops rapidly with distance (approximately as z⁻³ at large distances)
2. **Frequency scaling:** Observe linear relationship between voltage and frequency
3. **Turn ratio effects:** Compare different N₁/N₂ combinations
4. **Size matching:** Explore how receiver size affects coupling

## Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires JavaScript enabled and support for ES6+ features.

## Dependencies

- [Chart.js](https://www.chartjs.org/) (loaded via CDN) - for plotting
- [Google Fonts](https://fonts.google.com/) (loaded via CDN) - JetBrains Mono, IBM Plex Sans

No npm packages or build steps required.

## License

MIT License - Feel free to use, modify, and distribute for educational purposes.

## References

1. Griffiths, D.J., *Introduction to Electrodynamics*, 4th ed.
2. Sadiku, M.N.O., *Elements of Electromagnetics*, 7th ed.
3. Wireless Power Consortium, [Qi Specification](https://www.wirelesspowerconsortium.com/)

---

*This simulation was created as an educational tool to illustrate electromagnetic induction principles in the context of wireless charging technology.*

