 
<!-- Animated cinematic header -->
<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=venom&height=240&text=ZOMBIE%20RUSH&fontSize=70&fontColor=ffffff&stroke=ff3030&strokeWidth=2&animation=fadeIn&desc=THE%20CITY%20IS%20INFECTED.%20SURVIVE.&descSize=18&descAlignY=75&color=0:090909,50:310909,100:090909" />

<a href="https://github.com/Abdulwaheedkhan003/Zombie-Rush">
<img src="https://readme-typing-svg.demolab.com?font=Orbitron&weight=700&size=19&duration=2500&pause=700&color=FF4444&center=true&vCenter=true&width=700&lines=ONE+CITY.+HUNDREDS+OF+INFECTED.;SCAVENGE.+FIGHT.+SURVIVE.;OPERATION+LAST+LIGHT+IS+YOUR+ONLY+HOPE." />
</a>

<br/>

<img src="https://img.shields.io/badge/GENRE-SURVIVAL%20HORROR-8B0000?style=for-the-badge&labelColor=090909" />
<img src="https://img.shields.io/badge/ENGINE-THREE.JS-black?style=for-the-badge&logo=threedotjs" />
<img src="https://img.shields.io/badge/PLATFORM-DESKTOP-222222?style=for-the-badge&logo=windows" />
<img src="https://img.shields.io/badge/STATUS-PLAYABLE-1D6B35?style=for-the-badge" />

<br/><br/>

**THE OUTBREAK HAS BEGUN. THE CITY IS YOURS TO ESCAPE.**

</div>

---

## ☠️ WELCOME TO THE OUTBREAK

The city has fallen. Streets are abandoned, buildings hide supplies, and infected creatures are hunting anything that moves.

**Zombie Rush** is a browser-based, first-person survival horror game built with Three.js. Explore a procedurally generated city, scavenge for essential supplies, manage ammunition, avoid infected enemies and complete your final extraction mission.

You are not here to save the city.

**You're here to get out alive.**

---

## 🌆 ENTER THE INFECTED CITY

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=rect&height=8&color=0:ff0000,50:8b0000,100:000000" />

### 512 × 512 METRE OPEN CITY

</div>

| World detail | Scale |
|:--|--:|
| City map | 512 × 512 metres |
| Ground-floor interiors | 256 |
| Interactive shutters | 95 |
| Wrecked vehicles | 228 |
| City blocks | 64 |

The environment is generated locally using modular architecture, procedural geometry, textures, lighting, weathered materials and spatial audio.

Upper floors and rooftops provide environmental scenery. The interiors and streets form the playable survival environment.

---

## 🧟 SURVIVAL FEATURES

<div align="center">

| Feature | Experience |
|:--|:--|
| 🌆 City exploration | Explore a large generated city |
| 🧟 Infected AI | Enemies detect, pursue and attack you |
| 🔫 Combat | Aim, shoot and reload |
| 🎒 Scavenging | Collect ammunition and medicine |
| 🏚️ Building exploration | Enter buildings and use shutters |
| 🫥 Stealth | Crouch, hide and avoid detection |
| 🗺️ Navigation | Toggle the city map |
| 🔦 Flashlight | Illuminate dark environments |
| 🔊 Spatial audio | Gunfire and environmental sound |
| 🚁 Extraction mission | Survive until rescue arrives |

</div>

### THE INFECTED ARE LISTENING

Gunfire carries across the city. Infected can smell you nearby, even when you're hiding.

Every shot matters. Every movement matters.

---

## 🚨 OPERATION LAST LIGHT

<details>
<summary><b>MISSION BRIEFING — CLASSIFIED</b></summary>

<br/>

<kbd>MISSION: OPERATION LAST LIGHT</kbd>

<kbd>OBJECTIVE: SECURE THREE GOLD CASES</kbd>

Your extraction depends on recovering three gold cases from:

1. **Mercy Market**
2. **Westside Clinic**
3. **East Relay**

Once the cases are secured, reach the north beacon.

The beacon requires at least 40 seconds before the mission deadline. Activating it early calls rescue for 4 minutes and 15 seconds into the operation.

Stay within 18 metres of the beacon for the rescue countdown to progress.

The five-minute mission clock continues even when you leave the extraction perimeter.

**Mission failure is not an option.**

</details>

---

## 🎮 CONTROLS

| Action | Key |
|:--|:--|
| Move | `W A S D` |
| Sprint | `SHIFT` |
| Crouch | `C` or `CTRL` |
| Interact | `E` |
| Toggle flashlight | `F` |
| Reload | `R` |
| Throw bottle | `G` |
| Hide / leave locker | `H` |
| Toggle map | `M` |
| Pause | `ESC` |
| Look around | Mouse / drag |

**Tip:** Use `C` if your browser reserves `CTRL` shortcuts.

---

## ⚙️ BUILT WITH

<div align="center">

<img src="https://skillicons.dev/icons?i=js,html,css,nodejs" />

</div>

| Technology | Purpose |
|:--|:--|
| JavaScript | Core gameplay |
| Three.js | 3D rendering |
| WebGL 2 | Graphics rendering |
| Node.js | Build tooling |
| esbuild | Bundling |
| HTML / CSS | Game interface |

### UNDER THE HOOD

- `city.mjs` — Geometry layout, collision index and walkable grid.
- `district.js` — Streamed city blocks and environment rendering.
- `materials.js` — Materials, lighting and wet-road visuals.
- `survival.mjs` — Movement, perception, combat and mission logic.
- `actors.js` — Infected, pickups and weapon construction.
- `game.js` — Browser game execution.
- `audio.js` — Spatial audio.
- `shell.html` — Game presentation.

---

## 💻 RUN THE GAME

### Requirements

- Desktop computer
- Microsoft Edge or Google Chrome
- WebGL 2 enabled
- Node.js (only required if rebuilding)

### Play

1. Clone this repository.

```bash
git clone https://github.com/Abdulwaheedkhan003/Zombie-Rush.git
```

2. Open the project folder.

```bash
cd Zombie-Rush
```

3. Open `Zombie-Rush.html` in Edge or Chrome.

4. Click **Start Survival**.

5. Survive.

The standalone game runs offline once downloaded.

### Rebuild the project

Install Node.js and make sure `esbuild` is available on PATH, or configure the `ESBUILD` environment variable.

```bash
node build.cjs
```

### Run tests

```bash
node tests.mjs
node route-test.mjs
```

The automated route test exercises the mission using normal movement, aiming, firing, interaction and reload actions. Its results do not represent human difficulty or frame rate.

---

## 🩸 YOUR OBJECTIVE

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=venom&height=130&color=0:000000,50:4a0000,100:000000&text=STAY%20ALIVE.&fontColor=ffffff&fontSize=48&animation=twinkling" />

### LOOT. FIGHT. ESCAPE.

**THE LAST LIGHT IS WAITING.**

<a href="https://github.com/Abdulwaheedkhan003/Zombie-Rush">
<img src="https://img.shields.io/badge/PLAY%20ZOMBIE%20RUSH-FF2020?style=for-the-badge&logo=github&logoColor=white" />
</a>

<br/><br/>

Made with 🩸 by **[Abdul Waheed Khan](https://github.com/Abdulwaheedkhan003)**

</div>

<!-- Animated footer -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=120&section=footer&color=0:090909,50:550000,100:090909" />
