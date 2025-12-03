## Wireless Charging Simulator – Physics Notes

These notes explain the physics behind the Wireless Charging Simulator using the same structure and formulas you see in an undergraduate electromagnetics course:

AC current in pad coil → magnetic field → magnetic flux through phone coil → flux linkage → mutual inductance → induced voltage (Faraday’s law)

step by step:

---

1. GEOMETRY AND PARAMETERS

---

We model two coaxial circular coils:

Transmitter coil (charging pad):

* Number of turns: N1
* Radius: a1 (meters)
* Current: I1(t)

Receiver coil (phone):

* Number of turns: N2
* Radius: a2 (meters)
* Located a distance z above the pad along the common axis

Parameters:

N1  = transmitter turns (dimensionless)
N2  = receiver turns (dimensionless)
a1  = transmitter radius (m)
a2  = receiver radius (m)
z   = axial separation between coils (m)
I1(t) = transmitter current (A)
I0  = current amplitude (A)
f   = frequency (Hz)
ω   = angular frequency, ω = 2π f (rad/s)

Current in the pad coil:

The pad coil carries a sinusoidal current:
I1(t) = I0 cos(ω t)

This time-varying current creates a time-varying magnetic field, which is what allows us to induce a voltage in the phone coil.

---

1. MAGNETIC FIELD ON THE AXIS OF A CIRCULAR COIL

---

From the Biot–Savart law for a circular loop of radius a carrying current I, the magnetic field on the axis at distance z from the center is:

Hz(z) = I a^2 / [ 2 (a^2 + z^2)^(3/2) ]
from example 5-3 in the lecture slides

B = μ0 H
Bz(z) = μ0 I a^2 / [ 2 (a^2 + z^2)^(3/2) ]

For a multi-turn coil with N1 turns:

Bz(z) = μ0 N1 I1 a1^2 / [ 2 (a1^2 + z^2)^(3/2) ]

where

μ0 = 4π × 10^(-7) H/m is the magnetic constant
Bz is in tesla (T)

Code implementation:

function Bz_on_axis(N1, a1, I1, z) {
  const MU_0 = 4 * Math.PI * 1e-7;
  const numerator = MU_0 * N1 * I1 * a1 * a1;
  const denominator = 2 * Math.pow(a1 * a1 + z * z, 1.5);
  return numerator / denominator;
}

---

3. MAGNETIC FLUX AND FLUX LINKAGE

---

3.1 Magnetic flux

magnetic flux through a surface S is:

Φ = ∬_S B · dS

For the receiver coil, the relevant surface is the circular area of the coil.

The area of the receiver coil is:

A2 = π a2^2

3.2 Uniform field approximation

We use a uniform field approximation:

* Assume the magnetic field over the receiver coil area is approximately equal to its value on the axis at the center: Bz(z).
* Then the flux through one turn of the receiver coil is approximated by:

Φ2 ≈ Bz(z) A2

3.3 Flux linkage

For a multi-turn coil, flux linkage is defined as:

λ = N Φ

For the receiver coil:

Flux per turn: Φ2 ≈ Bz(z) A2
Number of turns: N2

So the flux linkage is:

λ2 = N2 Φ2 ≈ N2 Bz(z) A2

Units of λ2: Weber-turns (Wb·turns).

Code implementation:

function receiverArea(a2) {
  return Math.PI * a2 * a2;
}

function fluxLinkage(N2, Bz, A2) {
  return N2 * Bz * A2;
}

---

1. MUTUAL INDUCTANCE M

---

4.1 Definition

For two coupled circuits:

* Coil 1 carries current I1.
* Coil 2 experiences flux linkage λ2.

Mutual inductance M is defined by:

λ2 = M I1

So:

M = λ2 / I1

4.2 How the simulator computes M

The simulator uses this exact definition:

Step 1: Compute Bz due to coil 1 with unit current I1 = 1 A:

Bz(z; I1 = 1) = μ0 N1 a1^2 / [ 2 (a1^2 + z^2)^(3/2) ]

Step 2: Compute the receiver area:

A2 = π a2^2

Step 3: Compute the flux linkage for coil 2 under that field:

λ2(I1 = 1) = N2 Bz(z; I1 = 1) A2

Step 4: Use the definition M = λ2 / I1. Since I1 = 1 A:

M = λ2(I1 = 1)

Putting this together:

M(z) = N2 [ μ0 N1 a1^2 / ( 2 (a1^2 + z^2)^(3/2) ) ] A2

So explicitly:

M(z) = μ0 π N1 N2 a1^2 a2^2 / [ 2 (a1^2 + z^2)^(3/2) ]

Code implementation:

function mutualInductance(N1, N2, a1, a2, z) {
  const Bz = Bz_on_axis(N1, a1, 1.0, z);  // I1 = 1 A
  const A2 = receiverArea(a2);
  return N2 * Bz * A2;  // M = λ2 / I1 = λ2 when I1 = 1
}

Key points:

* M depends on coil geometry and separation z.
* M does not depend on the actual current amplitude I0 since we use a unit current I1 = 1 A.

---

1. FARADAY’S LAW AND INDUCED VOLTAGE

---

5.1 Faraday’s law in terms of flux linkage

Faraday’s law for a coil is:

v_ind(t) = − dλ2/dt

where λ2(t) is the flux linkage of the receiver coil.

5.2 Use the sinusoidal current

The transmitter current is:

I1(t) = I0 cos(ω t)

Mutual inductance gives:

λ2(t) = M I1(t) = M I0 cos(ω t)

Differentiate:

dλ2/dt = − M I0 ω sin(ω t)

Apply Faraday’s law:

v_ind(t) = − dλ2/dt = M I0 ω sin(ω t)

So the induced voltage is sinusoidal, with amplitude:

V_peak = ω M I0

and root-mean-square value:

V_rms = V_peak / √2 = (ω M I0) / √2

Code implementation:

function inducedVoltageRms(M, I0, f) {
  const omega = 2 * Math.PI * f;
  const V_peak = omega * M * I0;
  return V_peak / Math.SQRT2;
}

This is the numerical result for a sinusoidal induced voltage.