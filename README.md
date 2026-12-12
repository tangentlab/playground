# pagetest
Experiment in web based vibe coding


https://tangentlab.github.io/playground/


Use the Background menu on the front page to choose a scene. Your browser remembers the selection for your next visit.

## Front-page catalog

Edit [experiments.json](experiments.json) to add or update cards. Each entry has a title, description, URL, an `added` date in `YYYY-MM-DD` format, and a boolean `visible` setting. Set `visible` to `false` to hide a card. An optional `image` supplies the thumbnail source and alt text. Cards without a working image use the shared playground graphic. The page defaults to newest first and breaks date ties alphabetically.

To preview locally, run `python3 -m http.server 8000` from the repository root and open [the front page](http://localhost:8000/).

## Experiments

- [Aeon](exp/aeon/README.md) explores evolution from amoeba to godhood in six playable Three.js landscapes.

- [Quadrivium geometry](exp/quadrivium-geometry/README.md): An interactive notebook exploring circles, right triangles, and constant-area proportions.

- [Operation Wildwood](exp/jungle-hunt/README.md): A retro pixel-art jungle commando adventure with hostile patrols, mysterious transmitters, wildlife, upgrades, and a looping Guidewire soundtrack.

- [Ryan walk cycle](exp/ryan-walk-cycle/README.md): Blender scan rigging and an in-place walking animation.
- [Ryan, out for a walk](exp/ryan-roam/README.md): Playable 3D sculpture garden and neon After hours music courtyard using Ryan’s scanned character, walk cycle, and flip jump.
- [Guidewire Sound Atlas](exp/bandcamp-network/README.md): An interactive 3D spatial network of Guidewire’s public Bandcamp releases, connected by shared tags.
