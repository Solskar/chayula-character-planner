# Chayula Character Planner V11.0

Personal experimental PoE2 build planner. Keep this repository private; the original planner includes third-party game data and artwork. No rights to redistribute those assets are implied.

## Run
Open `Chayula_Character_Planner_V11.0.html` locally in a modern browser. In the PoE2 Community Atlas, export **Developer graph**, then open **Atlas communautaire · audit V11** in this planner and select the JSON. The audit checks the reference 113-point V9.2 build or the currently allocated tree. It does not inject projected stats, modify allocations or establish that a path is valid in 1.0. Export the audit as JSON if needed.

## Build
`python3 scripts/build.py` regenerates the standalone HTML from the preserved V10.7 reference and the two V11 module sources. Python standard library only.

`node --check src/atlas-audit.js` checks new JS syntax. The optional browser test requires Python Playwright and Chromium (adjust executable path as necessary). It uses synthetic Atlas data, checks import and rejection, confirms the allocation is untouched, and checks export.

## Baseline and tests
The reference V10.7 file and its original results JSON are preserved unchanged. The V11.0 browser smoke test passed, and both historical and filtered V10.7 simulation outputs exactly matched the recorded reference results (four cases per mode). These are regression checks, not independent validation of combat mechanics. The original source contains many successive calculation overrides; full formula review is pending. The published Atlas snapshot has no confirmed edges, so a valid 1.0 allocation is not established by this version.

## Next
Integrate graph evidence into a separate optimizer, distinguish confirmed versus projected topology and stats, then independently verify combat mechanics and compare feasible builds. Do not silently substitute historical node modifiers for unrevealed 1.0 values.
