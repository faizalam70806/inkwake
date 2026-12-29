# INKWAKE — The Last Colour
An original Ryvex single-player flight game for WebGL 2 browsers.

**[Play INKWAKE in your browser](https://faizalam70806.github.io/inkwake/)** · [Download the standalone game](https://github.com/faizalam70806/inkwake/raw/refs/heads/main/index.html) · [Gameplay demo](media/INKWAKE.mp4) · [Mobile touch demo](https://faizalam70806.github.io/inkwake/media/INKWAKE-mobile.mp4) · [Testing report](TESTING.md)

![Ren and Haku above the Paper Valley](media/Title.png)

Ride a celestial manta above Aokira, close loops of coloured ink and protect the restored islands from the Hollow Tide.

## First flight
Open [the live game](https://faizalam70806.github.io/inkwake/) or download **index.html** and open it in a browser with hardware acceleration enabled. Nothing needs to be installed to play. Click Skip intro or press a key to reach the living title screen. Sound starts on your first interaction.

Choose Begin Journey. Hold **W + Space** for a couple of seconds to climb above the roofs, then release Space. Keep holding W and add **D + I** for a full turn. Watch for the gold flash when the loop closes. Release I and D, fly to fresh ground, and try a circle in the other direction. Holding the left mouse button also paints. Keep the pointer near the centre for keyboard steering.

**On a phone**, drag the left pad up to climb above the buildings, then sideways to bank. Hold **Ink** with your other thumb until you cross your trail. Release both controls and fly to fresh ground before the next loop.

The Paper Valley requires 2% restored territory. Large loops are more efficient. When the ink bar turns orange, close the loop or release the ink control and let it refill before starting a new one. Your trail can cross at different heights. The map shows ownership from above. The Tide and leeches can eat painted cells, but a previously scored cell can never earn new area points on the same run.

## Controls

| Input | Action |
|---|---|
| W / S | Accelerate / brake |
| A / D | Bank left / right |
| Mouse movement | Guide turns and pitch. Centre to level |
| Space / Ctrl | Climb / dive |
| Shift | Boost while stamina lasts |
| Left mouse / I | Hold to draw. Release to abandon an unfinished loop |
| 1 / right mouse or 2 | Hold 1 to fire Ink Lance. Right click or 2 releases Chromatic Burst |
| 3 / 4 | Spirit Thread / Prism Shield |
| 5 / 6 | Brushstroke / Aurora |
| Q | Creature ability |
| E | Hold to absorb gold orbs or heal above your colour |
| F | Lock or release a target |
| R | Level out |
| C / V | Cycle four cameras / toggle distant cinematic camera |
| P / Escape | Pause, resume or go back |
| H / M | Hide instruments / toggle sound |

### Touch controls

[Watch the 24-second vertical demo](https://faizalam70806.github.io/inkwake/media/INKWAKE-mobile.mp4) · [MP4 in this repository](media/INKWAKE-mobile.mp4)

The cyan ring shows where to steer. Gold rings show taps and holds. Watch both rings together to see how to close a loop, then try Speed and Boost in the Lantern Sea and Lock and Fire against the Hollow Tide. The demo uses scripted touches in a mobile browser emulator.

| Control | Action |
|---|---|
| Left pad | Drag sideways to turn and vertically to climb or dive. Adjust steering sensitivity in Settings. |
| Ink / Boost / Heal / Fire | Hold to draw, boost, repair over colour or fire lances. |
| Lock / Burst / Skill | Tap to toggle a target, repel attackers or use your creature’s power. |
| More | Hold Speed or Brake, or tap Thread, Shield, Dash or Aurora once unlocked. Tap Back to return to the main controls. |
| Pause | Change camera, level flight, open Settings or start a replay. Tap the replay to exit. |

Simplified steering enables the touch pad and disables mouse guidance. Browser and operating system shortcuts can intercept some Ctrl combinations.

## Routes and rewards

- **Story Journey** runs through six regions with 2–7% targets. Complete each region to unlock the next and earn pearls. The Glass Winter also requires two successful loops and The Last Horizon requires three. Story flight periodically saves position, condition and territory. After a chapter win, Continue starts the next region if one remains. Returning to the menu through Pause also checkpoints the run. Begin Journey replaces the current checkpoint after confirmation.
- **Colour Rush** gives you 120 seconds to score. Connect loops within 12 seconds to build a combo.
- **The Great Escape** lasts 60 seconds. Evade the closing rock corridor and the pursuit.
- **Spirit Trials** has 18 gates and a three-minute limit. Follow the orange marker and cross the plane of each ring inside its rim. A new best saves a ghost. The daily route follows the UTC date. Enter the region and seed from the results screen, for example 0-20261229, under Trials to challenge a friend.
- **Territory War** lasts 180 seconds. Hold more territory than any of five rival riders.
- **Leviathan** unlocks the full combat set for this encounter. Lock with F, hold 1 and aim at the exposed core in the final phase. Each of the three recovery orbs works once.
- **Free Flight** lets you choose the sky and weather of any unlocked region. Use Pause → Finish flight to bank results.

Visit Creatures to choose a mount and open Upgrades, Appearance or Journal. Upgrades affect the next flight. Discovery and results award pearls. Abilities 3–6 unlock in order across the first four regions.

## Photos, replay and sharing

Pause to open the slow-motion camera. Orbit, change the camera and save a PNG. The replay follows up to 12.5 seconds of sampled positions. Start recording from Pause, then pause again and choose Finish recording. The video captures the 3D view and the Web Audio mix where available. Press M to mute before recording for a silent clip. Recording requires canvas capture and a WebM encoder. Results can save a PNG score card. Exports stay on your device.

The profile uses the browser's localStorage. File URLs and hosted sites may have different storage. Moving the HTML, clearing site data or using private browsing can affect access to a profile.

## Edit and rebuild

The game is written in plain JavaScript. Use **node build.mjs** from this directory to regenerate index.html. Node is needed only for development. The build uses built-in Node modules, the files in src and the vendored Three.js r128 and font files. No package download is needed to rebuild.

- core.js sets up WebGL and the profile. land.js creates the landscapes and GLSL materials.
- flight.js contains the rider and mount rigs. game.js advances flight at 60 simulation steps per second.
- paint.js tracks loop intersections, coverage and diffusion. encounters.js handles combat. modes.js owns mode rules and results.
- sound.js synthesizes the score and sound effects. ui.js and main.js handle presentation, input and scheduling.
- qa contains optional developer checks. See TESTING.md for scope and known limitations.

## Static hosting

Deploy only **index.html** at the site's root. For Cloudflare Pages, use a static upload folder containing this file. For GitHub Pages, place it in the configured publishing directory. No server functions, external assets or build commands are required on either host. GitHub Pages serves this repository from the root of the main branch. Rebuild and commit index.html with source changes so the deployed game stays up to date.

Three.js and font notices are included in vendor and embedded in the HTML.
