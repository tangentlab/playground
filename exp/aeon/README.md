# Aeon

Playable Three.js prototype about growing from a single cell into a cosmic being. Explore each epoch freely. Gather gold sparks for one essence each or defeat a hunter for three and recover some health. Your body grows as you collect essence. Filling the counter changes your form and generates the next landscape.

## Run

From the repository root with Python 3 installed, run

```sh
python3 -m http.server 8769 --bind 127.0.0.1
```

Open [Aeon](http://127.0.0.1:8769/exp/aeon/) in a desktop browser with WebGL 2. No package install, build, external assets or environment variables are required. Three.js is bundled under its [MIT license](vendor/LICENSE).

## Play

- Move with WASD. Drag horizontally or use the left and right arrows to turn.
- Click or press F to pulse. Three close hits defeat a hunter. Watch for its red flare and dodge with Space before it strikes. Both actions use the green stamina bar.
- Death drops your essence. Return to the spot before dying again to recover it.
- Escape pauses. As the God of Dawn, pulse to create stars or press R to restart.

## Preview and validation

Run `node --check exp/aeon/game.js` from the repository root with Node 24. For a browser smoke test, move forward to collect the first spark, check that the counter increases, then pulse, dodge and pause. These links start fresh runs at later epochs.

- [Tidewalker at Mirror Lake](http://127.0.0.1:8769/exp/aeon/?epoch=2)
- [Forest Titan in Elderwood](http://127.0.0.1:8769/exp/aeon/?epoch=3)
- [World Serpent in the Outer Drift](http://127.0.0.1:8769/exp/aeon/?epoch=4)
- [Living Galaxy in the Sea of Eternity](http://127.0.0.1:8769/exp/aeon/?epoch=5)
- [God of Dawn at First Light](http://127.0.0.1:8769/exp/aeon/?epoch=6)

The six bounded regions represent changes of scale through staged transitions. Movement follows the terrain or an orbital plane. Scenery has no collision and can clip through the camera. Art is procedural and stylized. There is one hunter type, no save system and no touch controls.
