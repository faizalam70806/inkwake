# INKWAKE — build and verification report

This is a playable local build covering all seven mode types. The first region has an input-driven victory test. The remaining regions, endurance runs and balance have not been through full playthroughs. The source distribution does not require a hosting service.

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
| Modes | Entered all seven, advanced simulation, paused and resumed. Exercised results by advancing clocks, placing the rider at the last gate, setting boss health or completing the objective. Full 120 and 180 second sessions were not timed. |
| Routes | The same seed generated identical gate positions on restart. A saved sample ghost loaded on the same route. A flyby one metre in front of the first gate counted zero. An actual crossing counted one. Controlled sweeps through the remaining 17 rings finished the race. |
| Graphics | Inspected chase and cinematic angles, menu, all six regions and six creature models. All four camera modes returned finite positions. The boss starting camera clears the whale and the HUD can be hidden and shown again. Graphics selection switched to Low. The final region capture pass reported WebGL error code zero in regions two through six. |
| Touch | Chromium touch emulation at 390 × 844 selected Begin Journey, tapped the pad, activated Haku's shield and paused. Inspected the updated portrait layout. No physical phone test. |
| Audio and exports | The Web Audio context entered running state after input. Replay opened and exited. Photo PNG and score PNG downloaded. A WebM recording downloaded and decoded through GStreamer. The updated WebM export contained VP8 video and a stereo 48 kHz Opus track. The mix was not evaluated by ear. |

## Scope and known limitations

- The world uses six variations on a bounded 440-metre archipelago. The atmosphere suggests greater distances. Region populations, structures and hazards reuse procedural parts. The opening and ending are short real-time sequences. The detailed five cinematic scenarios in the brief have not all been reproduced or verified.
- Restoration uses a two-metre horizontal grid. It colours visible geometry at the same ground coordinates regardless of height. Narrow slivers may be missed. Loop closure allows a small near miss. The wave, vegetation, petals and staggered structural assembly are procedural. There is no independent simulation of every roof tile, branch, rope or fracture.
- Collision uses spatially indexed approximations. The wings and the boss's individual membranes are not solid volumes. Near architecture, fast turns and narrow gaps can still cause camera or mesh clipping. Boss phases, enemy tactics, rival capture paths and combat are simplified. There is no fully navigable leviathan interior. Regional destruction mainly removes colour and reverses reconstruction.
- Creature rigs combine deforming surfaces and jointed parts. Some mounts share animation systems. Damage and repair visuals are most developed on Haku. Species audio uses different synthesized calls. Full per-limb enemy simulation, granular wing tearing and bespoke repair choreography are partial.
- Shadows and reflections use an approximate height field and shader lighting. Clouds, glow and sky scattering are stylized. There is no full volumetric renderer or post-process bloom pass. Quality changes resolution, particle budgets, shadow sampling and generation detail. Some geometry changes take effect on the next region build. Software rendering was slow. No hardware FPS target, long-session memory stability, physical mobile performance or cross-browser parity is certified.
- Replay samples rider and encounter positions. It does not rewind terrain ownership, projectiles or every particle. Profile saves do not retain enemy locations or an open trail. Rival riders use procedural paths. The touch interface exposes a subset of desktop combat controls. Video and audio recording support depends on the browser.
- The daily route is generated locally using the UTC date. No accounts, network leaderboard or multiplayer service are involved.

## Reproduce

Run **node build.mjs**. For optional regression tests, supply a Playwright installation and run **node qa/run.cjs**. Set PLAYWRIGHT_PATH to the module directory and BROWSER_PATH to a Chromium executable if they are outside Playwright's defaults. Tests use a fresh browser context. The packaged suite covers offline opening, geometry, chapter victory and continuation, checkpoint isolation, stamina recovery, dry ink, combat thresholds, single-use recovery, defeat, timed results, gate crossings, replay return and seed determinism. The separate manual and development checks above are outside this suite.

## Gameplay video

The 21-second MP4 in media combines 420 output frames at 20 fps with the game’s own Web Audio soundtrack. It shows the title, a complete loop in the Paper Valley, low flight in the Lantern Sea, the Inverted City and the Hollow Tide. It uses scripted controls, staged camera and encounter positions, edited title cards and region labels. The Lantern Sea shot is slowed slightly. Both the H.264 video and AAC audio tracks decoded successfully. The frames were rendered offline. The video does not measure real-time hardware performance. Some gallery images also use controlled flight positions and unlocked regions.
