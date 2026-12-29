# Zombie Rush

Open **Zombie-Rush.html** in desktop Edge or Chrome with WebGL 2 enabled. The game runs offline. Click Start Survival and allow mouse capture, or drag to look and click to fire. You can also turn with the left and right arrow keys. Reduce render scale in Settings on slower machines.

## Operation Last Light

Find the gold cases in order in Mercy Market, Westside Clinic and East Relay. Front shutters open with E. Every building also has an open rear exit. Collect ammunition and medicine as you go. The north beacon needs at least 40 seconds before the mission deadline. An early activation calls rescue for 4 minutes 15 seconds into the operation. Stay within 18 metres for the rescue countdown to run. The five-minute mission clock keeps running when you leave the perimeter.

Use WASD to move, Shift to sprint and C or Ctrl to crouch. Use C if your browser reserves Ctrl shortcuts. E interacts, F toggles the lamp, R reloads, G throws a bottle, and H hides or leaves cover by a locker. M toggles the map without pausing. Escape pauses. Infected can smell you within five metres even when hidden. Gunfire carries across the block.

## World and limitations

The map spans 512 by 512 metres with 256 ground-floor interiors, 95 shutters, 228 wrecks and 64 city blocks. Architecture, interiors, street dressing, animation, sounds and textures are generated locally. Buildings reuse modular elements. Upper storeys and rooftops are scenery. There is no online component or save file. Controls are designed for keyboard and mouse.

## Source

The standalone HTML is already built. To rebuild, use Node.js with esbuild available on PATH or set the ESBUILD environment variable to its executable. Run `node build.cjs`. Three.js r187 is included with its MIT notice under vendor. The offline bundle includes the notice.

- city.mjs creates the geometry layout, collision index and walkable grid.
- district.js and materials.js render streamed city blocks, lights, weathered materials and wet roads.
- survival.mjs implements movement, perception, pursuit, combat, inventory and mission rules.
- actors.js builds articulated infected, pickups and the weapon.
- game.js, shell.html and audio.js handle the browser, presentation and spatial audio.
- Run `node tests.mjs` to check isolated mechanics, and `node route-test.mjs` to run an automated mission using normal movement, aiming, firing, interaction and reload actions. The test aims faster than a human player. Results do not measure human difficulty or frame rate.

