# Wireless Charging Simulator for EENG386 Final Project

An interactive simulation of inductive wireless power transfer between two coaxial circular coils.

![Wireless Charging Simulation](https://img.shields.io/badge/Status-Ready-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

## Overview

This simulation demonstrates the fundamental electro and magneto statics behind wireless smartphone charging.

### Physics Background

The simulation models a simplified wireless power transfer system consisting of:

- **Transmitter coil (charging pad):** A circular coil carrying alternating current
- **Receiver coil (smartphone):** A coaxial circular coil at some distance directly above the transmitter

The key electromagnetic principles demonstrated:

1. **Magnetic field generation:** A current-carrying coil produces a magnetic field (Biot-Savart law)
2. **Magnetic flux linkage:** The magnetic field threading through the receiver coil
3. **Mutual inductance:** The geometric coupling between the two coils
4. **Electromagnetic induction:** Time-varying flux induces a voltage (Faraday's law)

## Key Equations

### Magnetic Field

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
- voltage vs. distance plot
- coil geometry diagram

## Assumptions and Limitations

This simulation makes several simplifying assumptions for educational clarity:

| Assumption | Reality |
|------------|---------|
| Perfect coaxial alignment | Real systems may be misaligned |
| Uniform field over receiver | Field varies across the coil area |
| Air-core coils | Real chargers use ferrite cores |
| No resistive losses | Real coils have resistance |

These simplifications are appropriate for demonstrating fundamental principles but would need to taken into account for accurate engineering design.

### Exploration

1. **Distance dependency:** Note how voltage drops rapidly with distance (approximately as z⁻³ at large distances)
2. **Frequency scaling:** Observe linear relationship between voltage and frequency
3. **Turn ratio effects:** Compare different N₁/N₂ combinations
4. **Size matching:** Explore how receiver size affects coupling

## References

1. Ulaby and Ravaioli, *Fundamentals of Applied Electromagnetics*, 7th ed.

---

*This simulation was created for Dr. Sihua Shao's EENG386 final project in the context of wireless charging tech and how it applies to electromagnetics fundamentals.*

