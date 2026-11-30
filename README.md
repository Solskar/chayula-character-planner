# Chayula Character Planner V11.0

**[▶ Open the interactive Chayula Character Planner](https://solskar.github.io/chayula-character-planner/)**

Runs directly in your browser, without installation.

Experimental, unofficial PoE2 build planner. The planner includes third-party game data and artwork. All third-party rights remain with their respective owners; no additional redistribution rights are implied.

## Run
Use the [online planner](https://solskar.github.io/chayula-character-planner/) or open `Chayula_Character_Planner_V11.0.html` locally in a modern browser. In the PoE2 Community Atlas, export **Developer graph**, then open **Atlas communautaire · audit V11** in this planner and select the JSON. The audit checks the reference 113-point V9.2 build or the currently allocated tree. It does not inject projected stats, modify allocations or establish that a path is valid in 1.0. Export the audit as JSON if needed.

## Build
`python3 scripts/build.py` regenerates the standalone HTML from the preserved V10.7 reference and the two V11 module sources. Python standard library only.

`node --check src/atlas-audit.js` checks new JS syntax. The optional browser test requires Python Playwright and Chromium (adjust executable path as necessary). It uses synthetic Atlas data, checks import and rejection, confirms the allocation is untouched, and checks export.

## Baseline and tests
The reference V10.7 file and its original results JSON are preserved unchanged. The V11.0 browser smoke test passed, and both historical and filtered V10.7 simulation outputs exactly matched the recorded reference results (four cases per mode). These are regression checks, not independent validation of combat mechanics. The original source contains many successive calculation overrides; full formula review is pending. The published Atlas snapshot has no confirmed edges, so a valid 1.0 allocation is not established by this version.

## Experimental route search

In the Atlas audit panel, enter a visually checked starting marker, choose a total point budget and a topology policy, and optionally enter a target marker. With no target, the search ranks accessible jewel sockets by additional points and then by unconfirmed links. Confirmed-only is the default. Historical projections and uncertain observations are opt-in. The starting marker is assumed free, existing disconnected allocations are reported, and reported total costs are conditional estimates, not complete build feasibility proofs. The search never modifies the allocation or feeds unrevealed stats into DPS. Run `node --test scripts/test_graph_pathfinder.cjs` for synthetic route tests.

## Next
Integrate graph evidence into a separate optimizer, distinguish confirmed versus projected topology and stats, then independently verify combat mechanics and compare feasible builds. Do not silently substitute historical node modifiers for unrevealed 1.0 values.
