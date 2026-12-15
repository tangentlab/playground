# Aeon

Playable Three.js prototype about growing from a single cell into a cosmic being. All six regions share one continuous world. You can explore them in any order, even as an amoeba. Gather gold sparks for one essence each or defeat a hunter for three and recover some health. Your body grows with every XP reward. Filling the counter changes your form in place.

## Run

From the repository root with Python 3 installed, run

```sh
python3 -m http.server 8769 --bind 127.0.0.1
```

Open [Aeon](http://127.0.0.1:8769/exp/aeon/) in a desktop browser with WebGL 2. No package install, build, external assets or environment variables are required. Three.js is bundled under its [MIT license](vendor/LICENSE).

## Growth

Roll over pearls, crystals, geodes, coral, moons and ring worlds. Objects up to 85% of your core radius stick to your rolling surface and grant 5–30 XP. Return for larger objects as you grow. At 3× size you can swallow hunters on contact. The camera pulls back and your movement speed, reach and pickup radius increase.

Size follows total XP earned this run, approaching 10× the starting scale. Spending XP, evolving or dying preserves growth. Reclaiming dropped XP restores the balance without counting it twice. A restart clears growth. Later epoch preview links start with the size earned from the preceding essence requirements.

## Play

- Earn 10 XP per spark, 30 per hunter and 40 for each newly discovered gate. XP buys player levels. Essence drives evolution independently.
- Press E at a gate to rest. Rest refills health and stamina and respawns hunters. Spend 40 XP for level 2, then 20 more per subsequent level. Each purchase adds 12 maximum health, 8 maximum stamina or 2 pulse damage, according to your choice.
- Press M or click Map to pause and view the entire world. North is up. The cyan arrow shows your heading. Click anywhere to set a waypoint, then close the map to follow the arrow and remaining distance.
- Approach a golden ring to discover its gate and set your respawn point. Select a discovered gate on the map and click Travel to return. The starting gate is already unlocked.
- Move with WASD. Drag horizontally or use the left and right arrows to turn.
- Click or press F to pulse. At starting power, three close hits defeat a hunter. Watch for its red flare and dodge with Space before it strikes. Both actions use the green stamina bar.
- Death drops your essence and unspent XP. Return to the cyan marker before dying again to recover both. Purchased levels survive death and evolution. Restarting or reloading clears progress.
- Escape pauses. As the God of Dawn, pulse to create stars or press R to restart.

## Preview and validation

Run `node --check exp/aeon/game.js`, `node --check exp/aeon/atlas.js` and `node --check exp/aeon/progression.js` from the repository root with Node 24. Run `node exp/aeon/growth.test.mjs` to check growth, spending, rolling and collection thresholds. For a browser smoke test, move forward to collect the first spark, check that the counter increases, then pulse, dodge and pause. To test travel without combat, start at First Light and head east to the Sea of Eternity gate. Press E, buy vitality, and confirm level 2 with 112 maximum health and a next cost of 60 XP. Verify the map shows two discovered gates and travel back to First Light. These links start fresh runs at later epochs.

- [Tidewalker at Mirror Lake](http://127.0.0.1:8769/exp/aeon/?epoch=2)
- [Forest Titan in Elderwood](http://127.0.0.1:8769/exp/aeon/?epoch=3)
- [World Serpent in the Outer Drift](http://127.0.0.1:8769/exp/aeon/?epoch=4)
- [Living Galaxy in the Sea of Eternity](http://127.0.0.1:8769/exp/aeon/?epoch=5)
- [God of Dawn at First Light](http://127.0.0.1:8769/exp/aeon/?epoch=6)

The world has a finite outer boundary. Cosmic distances are compressed to the same scale as terrestrial travel. Gate discoveries last for the current run. Movement follows the terrain or an orbital plane. Scenery has no collision and can clip through the camera. Art is procedural and stylized. There is one hunter type, no save system and no touch controls.
