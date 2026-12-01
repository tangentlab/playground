# Quadrivium geometry

A complete, self-contained static experiment: a geometry notebook inspired by the quadrivium's relationship between number and space. Three interactive SVG studies explore an inscribed polygon approaching a circle, the Pythagorean theorem, and rectangles with a constant area of 36 square units.

## Run

No dependencies, build step, or environment variables are required. Open `index.html` directly, or serve from the repository root with Python 3:

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

Visit http://127.0.0.1:8766/exp/quadrivium-geometry/.

Select a study, move its slider (or use keyboard arrow keys), and use **Reset study** to restore that study's initial value. Switching studies also restores the selected study's initial value. Everything runs locally with no external assets or network requests.

## Validation

From the repository root:

```sh
node --check exp/quadrivium-geometry/app.js
```

Verified in the browser at narrow and desktop sizes: study selection, slider updates, the 3–4–5 relationship, the maximum triangle size, rounded rectangle measurements, and reset behavior. No browser console errors were reported. JavaScript syntax and repository whitespace checks passed.

## Scope and limitations

This is an introductory exploration, not a historical reconstruction or a formal proof. Music and astronomy appear as context, rather than additional interactive studies. Measurements are in arbitrary units; displayed decimal values are rounded. No progress is saved. Physical touch devices and screen-reader speech output have not been tested. Ready for static hosting; not published by this task.
