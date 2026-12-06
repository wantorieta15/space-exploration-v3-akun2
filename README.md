# SEEDSHIP — Make the best space exploration game (Akun 2, v3)

Carry 300 seed vaults to barren worlds and terraform them: a planted
vault Sprouts in 15s, Gardens in 40s, Blooms in 90s. Tend grown worlds
for biomass, sell it at an ark station, buy fresh vaults there. 15 void
leviathans hunt the ship — three cannon hits slay one, and a slain
leviathan drops a vault. Contracts pay for plantings, tendings, slayings,
sales and Blooms. 7 modes, 300 seed medals, one deterministic simulation:
seeded RNG, fixed 1/60 steps, no clock or unseeded random in the sim path.

Play: W thrust, A/D turn, S brake, E plant a vault, T tend a world,
Space fire the cannon, U dock at an ark, M atlas, C cycle mode,
R restart after the run ends.

Run locally: `node serve.ts` then open http://localhost:8080/ — or take
the four screenshots with `node shots.mjs` (headless Chromium). Hand in
with `MAKEFUN_OUTPUT_DIR=out node main.ts` and check `out/dossier.json`.
