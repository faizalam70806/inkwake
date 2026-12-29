# INKWAKE — build and verification report

[Play the public build on GitHub Pages](https://faizalam70806.github.io/inkwake/). The self-contained HTML also works offline. A scripted pilot completed all six campaign regions in sequence, then finished all five competitive modes. Free Flight was checked separately, including its manual finish option.

## Campaign and endurance

The endurance run uses a fresh browser profile, a fixed random seed, Haku and normal flight controls. It buys upgrades with earned pearls. It advances physics at 60 steps per simulated second and runs effects at 10 updates per simulated second. It does not render every frame, edit objectives or move the rider directly. Times below are simulation times. The pilot has precise steering and knows the map. Human difficulty and enjoyment still need playtesting.

| Chapter | Time | Successful loops | Final coverage |
|---|---:|---:|---:|
| The Paper Valley | 17.82 s | 2 | 2.87% |
| The Lantern Sea | 30.70 s | 2 | 3.34% |
| The Bamboo Cathedral | 48.28 s | 3 | 5.69% |
| The Inverted City | 24.83 s | 3 | 5.74% |
| The Glass Winter | 29.67 s | 2 | 15.69% |
| The Last Horizon | 87.13 s | 3 | 19.99% |

The pilot completed 120 seconds of Colour Rush, 180 seconds of Territory War and 60 seconds of The Great Escape. It won Territory War, defeated the Leviathan in 19.22 seconds, and crossed all 18 gates on route 0-9 in 76.18 seconds. Earlier pilots lost after running short of ink or flying predictable routes. Aurora could previously finish either of the final chapters after one loop. Those chapters now require two and three loops respectively, alongside the coverage objective.

## Graphics benchmarks

Short hardware-accelerated tests in headless Brave on Linux, using WebGL 2 through ANGLE/OpenGL. Each sample follows 1.4 seconds of warm-up and lasts 3.5 seconds. The viewport is 1280 × 720. Dynamic resolution is held fixed. Low renders internally at 921 × 518. Rates are measured from browser animation callbacks.

| Scene | Quality | AMD Radeon Renoir, FPS | GeForce GTX 1650, FPS |
|---|---|---:|---:|
| Paper Valley story | High | 59.7 | 59.7 |
| Paper Valley story | Low | 59.1 | 59.7 |
| Bamboo Cathedral free flight | High | 58.9 | 60.0 |
| Last Horizon boss | High | 57.4 | 60.0 |

These are individual runs. Performance varied with system load. An earlier AMD comparison measured 24.2 FPS on the original Paper Valley build and 33.0 FPS after optimization, with average visible triangles falling from about 313,000 to 203,000. Neither sample guarantees sustained 60 FPS. Changes include spatial culling for vegetation, depth testing before sky shading, leaner canvas compositing, and on-demand redraw for exports. Multisample antialiasing is off, so silhouettes can have more visible stair steps.

## What ran

Headless Brave on Linux, driven by Playwright with SwiftShader WebGL 2, opened the bundled HTML through a file URL. The final packaged check passed without page errors, console errors or HTTP(S) requests. Several additional checks used scripted inputs and controlled state changes during development.

| Check | Observed outcome |
|---|---|
| Opening and menu | Inspected six moments from droplet through ripples, emergence, rider and title. Keyboard skip and menu selection worked. |
| Paper Valley victory | A fresh Haku flight used only simulated W, Space, bank and ink inputs at fixed timesteps. Two loops yielded 2.2045% coverage and 4,453 points. Results opened and region two unlocked. |
| Projected geometry | A 20 × 20 square covered 100 cells. Repeating it added zero. A rival took all 100 and reclaiming them yielded zero fresh cells. A bow-tie filled 200 cells. Segments at different heights intersected on the ground plane. |
| Save and load | A paused story save contained 111 painted cells. Loading restored 111. A separate test matched the saved position. Continue after the first chapter win loaded the Lantern Sea with a fresh checkpoint. Cooldown and revival state survived a checkpoint reload. |
| Collision and damage | A controlled mountain approach reduced health to 93 and pushed the rider outside the collider. A wing hit set local damage to 0.34. Healing and shielding preserved full health on the next hit. A burst killed a nearby raven. Lethal damage opened defeat. Restart began at 100 health with no loops. |
| Combat phases | Controlled boss health values of 90, 60 and 30 activated phases one, two and three. This tests transitions, not full encounter balance. |
| Modes | Entered all seven, advanced simulation, paused and resumed. Exercised results by advancing clocks, placing the rider at the last gate, setting boss health or completing the objective. The separate endurance suite above also runs the timers to completion without advancing clocks manually. |
| Routes | The same seed generated identical gate positions on restart. A saved sample ghost loaded on the same route. A flyby one metre in front of the first gate counted zero. An actual crossing counted one. Controlled sweeps through the remaining 17 rings finished the race. |
| Graphics | Inspected chase and cinematic angles, menu, all six regions and six creature models. All four camera modes returned finite positions. The boss starting camera clears the whale and the HUD can be hidden and shown again. Graphics selection switched to Low. The final region capture pass reported WebGL error code zero in regions two through six. |
| Touch | Chromium touch emulation passed at nine viewport sizes in portrait and landscape. See the mobile checks below. |
| Audio and exports | The Web Audio context entered running state after input. Replay opened and exited. Photo PNG and score PNG downloaded. A WebM recording downloaded and decoded through GStreamer. The updated WebM export contained VP8 video and a stereo 48 kHz Opus track. The mix was not evaluated by ear. |

## Scope and known limitations

- The world uses six variations on a bounded 440-metre archipelago. The atmosphere suggests greater distances. Region populations, structures and hazards reuse procedural parts. The opening and ending are short real-time sequences. The detailed five cinematic scenarios in the brief have not all been reproduced or verified.
- Restoration uses a two-metre horizontal grid. It colours visible geometry at the same ground coordinates regardless of height. Narrow slivers may be missed. Loop closure allows a small near miss. The wave, vegetation, petals and staggered structural assembly are procedural. There is no independent simulation of every roof tile, branch, rope or fracture.
- Collision uses spatially indexed approximations. The wings and the boss's individual membranes are not solid volumes. Near architecture, fast turns and narrow gaps can still cause camera or mesh clipping. Boss phases, enemy tactics, rival capture paths and combat are simplified. There is no fully navigable leviathan interior. Regional destruction mainly removes colour and reverses reconstruction.
- Creature rigs combine deforming surfaces and jointed parts. Some mounts share animation systems. Damage and repair visuals are most developed on Haku. Species audio uses different synthesized calls. Full per-limb enemy simulation, granular wing tearing and bespoke repair choreography are partial.
- Shadows and reflections use an approximate height field and shader lighting. Clouds, glow and sky scattering are stylized. There is no full volumetric renderer or post-process bloom pass. Quality changes resolution, particle budgets, shadow sampling and generation detail. Some geometry changes take effect on the next region build. Software rendering was slow. Long-session memory stability, physical mobile performance and cross-browser parity remain unverified.
- Replay samples rider and encounter positions. It does not rewind terrain ownership, projectiles or every particle. Profile saves do not retain enemy locations or an open trail. Rival riders use procedural paths. Video and audio recording support depends on the browser.
- The daily route is generated locally using the UTC date. No accounts, network leaderboard or multiplayer service are involved.

## Mobile checks

Chromium ran the Pixel 5 and iPhone 13 Playwright profiles. The suite checked 320 × 568, 375 × 667, 390 × 844 and 393 × 851 in both orientations, plus 568 × 260 with reduced browser height. It also simulated 47 px side insets and a 21 px bottom inset. The layout check measures the menu buttons, touch controls and notifications, including hit testing and a 44 CSS pixel minimum button size.

Two simultaneous touch inputs steered Haku and closed a loop. The checks also covered independent finger release, activating Skill while steering, cancellation, rotation while drawing, Heal, Speed, swiping a paused menu, changing sensitivity and camera, exiting replay, saving and continuing after reload. A scripted boss encounter tested locking, firing and casting Shield. The suite checks for JavaScript, console and WebGL errors.

A separate WebKitGTK desktop check at 390 × 844 verified WebGL 2 startup, flight and pause with simplified steering enabled. These checks used desktop hardware. They do not measure performance on physical phones or verify iOS Safari.

## Reproduce

Run **node build.mjs**. For optional regression tests, supply a Playwright installation and run **node qa/run.cjs**. Set PLAYWRIGHT_PATH to the module directory and BROWSER_PATH to a Chromium executable if they are outside Playwright's defaults. Tests use a fresh browser context. The packaged suite covers offline opening, geometry, chapter victory and continuation, checkpoint isolation, stamina recovery, dry ink, combat thresholds, single-use recovery, defeat, timed results, gate crossings, replay return and seed determinism. Use **node qa/run.cjs --endurance** for the full simulation. Use **node qa/run.cjs --performance** with a hardware-accelerated Chromium browser on Linux/X11 for the benchmark. Check the printed GPU name to confirm hardware selection. Run **node qa/mobile.cjs** for the Chromium touch suite. Add **--gpu** for Linux/X11 hardware acceleration. Pass a game URL as an additional argument to check a deployment. Other manual checks are separate.

## Gameplay video

The 21-second MP4 in media combines 420 output frames at 20 fps with the game’s own Web Audio soundtrack. It shows the title, a complete loop in the Paper Valley, low flight in the Lantern Sea, the Inverted City and the Hollow Tide. It uses scripted controls, staged camera and encounter positions, edited title cards and region labels. The Lantern Sea shot is slowed slightly. Both the H.264 video and AAC audio tracks decoded successfully. The frames were rendered offline. The video does not measure real-time hardware performance. Some gallery images also use controlled flight positions and unlocked regions.

## Mobile touch video

[INKWAKE-mobile.mp4](media/INKWAKE-mobile.mp4) is a 24-second portrait walkthrough. Chromium emulated a 450 × 800 touch viewport. The capture used the game’s WebGL renderer, touch interface and Web Audio mixer. Scripted browser touch events drove the pad and buttons. Cyan and gold markers follow those inputs, and the tutorial captions replace the usual hints. The Lantern Sea and boss scenes use staged starting positions. The video was rendered frame by frame at 900 × 1600 and 30 fps, so its playback speed does not measure phone performance.

The exported H.264 video decoded to 720 frames. The 48 kHz AAC track decoded without clipped samples.
