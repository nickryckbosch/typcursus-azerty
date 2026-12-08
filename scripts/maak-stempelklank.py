#!/usr/bin/env python3
"""Maak de stempelklank van het slotscherm: src/geluid/stempel.wav.

Een korte, doffe "tok" van een stempel op papier (docs/beslissingen.md, punt 63;
Nick, 8 december 2026: "met een zacht geluidje"). De klank is hier berekend, niet
opgenomen: er zit geen geluid van iemand anders in, en ze valt onder de licentie
van deze repository. Wie een andere klank wil, past de getallen hieronder aan en
voert het script opnieuw uit:

    python3 scripts/maak-stempelklank.py

Nodig: Python 3 met NumPy.

Hoe ze gemaakt is:
- een lage toon die in 20 ms zakt van ongeveer 320 Hz naar 170 Hz en in een
  twintigste van een seconde uitsterft (het doffe van de stempel);
- een heel kort, gedempt ruisje in de eerste honderdste van een seconde (het
  tikje van hout op papier);
- samen 0,18 seconde, mono, 22 050 Hz, 16 bit, met de piek op 60 % van het
  maximum. De app speelt ze daarbovenop op halve sterkte (src/weergave/klank.ts).

Een laptop heeft kleine luidsprekers: lager dan 150 Hz hoor je daar niet. Daarom
ligt de toon rond 200 Hz en niet lager.
"""

import wave
from pathlib import Path

import numpy as np

RATE = 22050
DUUR = 0.18  # seconden: hoogstens 0,2
UIT = Path(__file__).resolve().parent.parent / "src" / "geluid" / "stempel.wav"


def maak() -> np.ndarray:
    t = np.arange(int(RATE * DUUR)) / RATE
    # De doffe toon: de hoogte zakt snel, de sterkte sterft uit.
    hoogte = 170 + 150 * np.exp(-t / 0.020)
    fase = 2 * np.pi * np.cumsum(hoogte) / RATE
    aanzet = np.minimum(t / 0.003, 1.0)
    toon = np.sin(fase) * np.exp(-t / 0.045) * aanzet
    # Het tikje: ruis met een vaste beginwaarde (elke keer hetzelfde bestand), gedempt en heel kort.
    ruis = np.random.default_rng(8122026).standard_normal(t.size)
    gedempt = np.zeros_like(ruis)
    a = np.exp(-2 * np.pi * 1200 / RATE)
    for i in range(1, ruis.size):
        gedempt[i] = a * gedempt[i - 1] + (1 - a) * ruis[i]
    tik = gedempt * np.exp(-t / 0.008)
    tik /= np.max(np.abs(tik))
    klank = 0.8 * toon + 0.22 * tik
    # Zacht uitlopen: de laatste 25 ms naar nul, zodat er geen klik op het einde zit.
    staart = int(RATE * 0.025)
    klank[-staart:] *= np.linspace(1.0, 0.0, staart)
    return 0.6 * klank / np.max(np.abs(klank))


def main() -> None:
    klank = maak()
    UIT.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(UIT), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((klank * 32767).astype("<i2").tobytes())
    rms = float(np.sqrt(np.mean(klank**2)))
    print(f"{UIT.name}: {UIT.stat().st_size} bytes, {klank.size / RATE:.2f} s, piek {np.max(np.abs(klank)):.2f}, gemiddeld (RMS) {rms:.3f}")


if __name__ == "__main__":
    main()
