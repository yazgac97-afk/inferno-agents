### INFERNO — complete portable development source

This is the existing browser visualization, not an AI agent backend. Fourteen named emissaries remain **SIMULATION / NOT CREATED**. No chat, model inference, monitoring, authentication, scheduled work, communications, trades, spending, contracts or disclosures are implemented. Approval is required before consequential external actions; never trade without specific authorization. The requested Botticelli cutaway rebuild, new AI conversations and replacement devil/Inferno characters are **unimplemented plans**, not features in this export.

### Install, run and build

Use Node.js 22.12+ (or 20.19+); Vite's exact engine range is `^20.19.0 || >=22.12.0`. A modern WebGL2 browser is needed. In the extracted project folder:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite on **your own computer** (port 5178 by default). To select another local port: `npm run dev -- --port 5189`. `npm install` is the alternative for intentional dependency updates; `npm ci` preserves the supplied lock. The original `package.json` and `package-lock.json` are byte-identical to the source snapshot. No API keys, server, account or database are needed. Internet is needed for npm installation; runtime media/fonts are local.

```sh
npm test
node scripts/export-agents.mjs --check
npm run build
npx vite preview --host 127.0.0.1
```

`dist/` is produced by build, not distributed in this ZIP. The added `vite.config.js` sets `publicDir: false`: Vite natively serves the root `assets/` directory at `/assets/` during development. Its small build-only plugin copies the original `assets/` and `licenses/` to the build output. There is no duplicate `public/assets` tree and no symlink dependency. CSS fonts may additionally be emitted with hashed names by Vite in a build; that does not duplicate source assets in the ZIP. Absolute URLs assume site-root hosting, not a subdirectory.

### Complete source map

- `index.html`: actual DOM controls, loading UI and module entry.
- `src/main.js`: the complete scene, embedded GLSL shaders, geometry, lighting, asset loaders, animation, ray picking and UI logic. No missing components/shaders directories: those modules did not exist separately.
- `src/data.js`: all agents, five groups, edges and route validation.
- `src/style.css`: complete responsive UI and six local font-face declarations.
- `package.json`, `package-lock.json`: original dependency/build/test declarations; Three.js and Vite resolved by the lock.
- `vite.config.js`: export-only root-asset portability adapter.
- `scripts/test-routes.mjs`, `test-interactions.py`, `inputs.json`, `shots.json`: original development checks/camera timelines. Python interaction tests additionally need Python + Playwright/Chromium; start the dev server on 5178 first. They write to `docs/`. GPU timeline files need the optional Abacus GPU CLI; it is not required to develop or run the app.
- `scripts/export-agents.mjs`: reproducible mechanical extraction and consistency check for `agents.json`.
- `scripts/inventory-assets.py`: binary GLB inspection and asset hashing; Python standard library, optional Pillow for image dimensions.
- `deploy/`: unchanged historical nginx configuration/install script, included for source completeness only. **Do not run `deploy/install.sh` on another machine**: it contains original machine-specific paths, hostname and privileged commands. It is not needed for local development. No deployment was changed by this export.
- `licenses/`: font notices and dependency license notices. `docs/provenance/`: saved upstream texture metadata and original project provenance/design notes; paths in historical notes refer to the original layout.

Source JS/CSS/HTML was formatted for readability with Prettier 3.6.2 in staging only; no scene logic or visual settings changed. All media bytes are unchanged. The new inventory and data files are documentation, not a replacement runtime model.

### Controls and simulation

Drag to orbit, wheel/pinch to zoom, right-drag to pan. Select a 3D emissary, label or roster entry to inspect its role. Territory buttons focus/filter; Overview restores camera. Pause freezes simulated movement/messages, speed selects 0.5×/1×/2×, labels and quality are adjustable. Mobile has a collapsible roster. `window.__INFERNO__` exposes state, selection, focus, reset, step and frame stats for tests.

No physics, navigation mesh, cross-territory travel, real messages or task execution exists. Emissaries circle their base anchors; glowing packets follow illustration curves. Every 18 simulated seconds, six-second phases show members → heads, heads + Momus review → Janus, then Janus → Eray.

### Hierarchy and positions

`agents.json` is mechanically extracted from `src/data.js` exports and executed anchor/color/movement expressions in `src/main.js`. Original agent fields: `id`, `name`, `role`, `group`, `to`, `head`, `status`. Group fields: `id`, `name`, `color`, `head`, `ids`; `angle` and `center` are assigned by scene construction. `derived` records are explicitly marked documentation additions: resolved color, base anchor, position at time zero, reporting IDs/names. Exact source fragments are included, so formulas are not misrepresented as hand-authored coordinate arrays. The JSON is not currently fetched by the app; runtime still imports `data.js`.

Eray is ID 0, a **non-agent receiving endpoint** at `[0,1.4,-8.6]`, not a fifteenth agent and not a sixth territory. Janus (12, group J) is central at `[0,0,2]`; Momus (11, group R) at `[-8,0,1]`. J and R are actual special group codes, not territories A–E. Momus retains independent judgment but its formal review routes to Janus; only Janus reports to Eray. Members report to their designated head, each head to Janus.

For territory index k=0…4, angle `a=k*2*PI/5+0.1`, center `[sin(a)*17.5,3,cos(a)*17.5]`. Within each group's `ids` order, j=0 is head: offset 0 and radius 16.1; j=1 uses −0.23 and radius 18.7; j=2 uses +0.23 and radius 18.7. Anchor is `[sin(a+offset)*radius,3,cos(a+offset)*radius]`. All five territories occupy the same middle terrace; they are not five vertical levels.

Motion: `t=time*0.35+id*0.8`; radius is Janus .55, Momus .8, head .65, other .85. Position adds `[sin(t)*r,0,cos(t)*r]` to anchor; yaw is `t+PI/2`. Thus time-zero position differs from base anchor. `time += dt*speed`, dt clamped to .05 per frame; paused/hidden tabs do not advance. Mixer advances `dt*speed*.55`. Colors derive from group color; Momus fallback `#e87371`, Janus fallback `#f6d49b`; Eray label CSS is `#edd8ac` (not an agent color).

### How the scene is constructed

`annulus()` extrudes beveled ring sectors with top elevations and thickness: inner radius 7→14 at y=0, h=3; 14→21 at y=3, h=6; 21→28 at y=6, h=9. A central radius-7 cylinder is h=3 at y=−1.5. Bronze parapets and thin emissive rings mark radii 7/14/21/28. This is the existing shallow terraced citadel, not Botticelli's deep cutaway funnel.

`arch()` builds two tapered cylindrical columns with bases/capitals and eleven rotated block voussoirs. There are 34 outer arches at radius 26, smaller inner arches from a 15-position loop skipping every fourth, and a scaled arch at each territory. Five radial stairs have 18 steps each. Banners use generated typographic CanvasTextures; bowls, lanterns, threshold, bridge, Eray's stepped dais/throne and twin Janus gate towers are procedural. Five Catmull-Rom tube ribs have supporting pillars. Static geometries are converted to non-indexed geometry and merged by material, not GPU-instanced. The surroundings comprise displaced 480×480 terrain, 60 rock-like cylindrical buttresses, a five-band irregular mountain mesh and 85 scattered masonry blocks. No prebuilt level/Blender scene file exists.

`load()` loads `emissary_rigged.glb` once, then uses **SkeletonUtils.clone**, not `InstancedMesh`, for fourteen independent skinned hierarchies. Mesh material objects are cloned; geometry/texture resources are shared. Each clone gets its own `AnimationMixer`, playing `walk.animations[0]` from `emissary_walk.glb`. Body height is measured from its bounds and scaled to 2.25m for Janus, 2.05m for heads, 1.8m otherwise; feet are shifted to y=0. Lantern, halo, contact-shadow plane and picking cylinder are added separately. These are the same masked scholarly character differentiated by scale/label/color, not fourteen unique costumes. Run/idle/static-source GLBs are preserved assets but not loaded at runtime.

HIGH rendering: PBR stone/floor/metal color+normal+roughness maps, HDRI converted through PMREM, sRGB/ACES exposure 1.12; hemisphere fill, warm directional key at [−25,45,20], red rim at [0,20,−35]; key shadow map 2048 with soft PCF. Gradient sky sphere is separate from the HDRI; fog 85–210. Composer: RenderPass → finite-value sanitation ShaderPass → one bloom pass (.3 strength/.35 radius/1.05 threshold) → OutputPass. Camera FOV 44°, overview [42,44,60], target [0,2,0]. LOW uses half DPR, diffuse architectural materials and no compositor/shadow maps; hero textures/environment remain. Query override wins over saved preference; software renderers auto-select LOW. HIGH visual quality has not been reduced for this export.

### Assets, sources, quality and licensing limits

Every file under `assets/` is stored in the ZIP with **ZIP_STORED**, no ZIP compression, resampling, transcoding or upscaling. `docs/ASSET_MANIFEST.json` records byte size/SHA-256 and available dimensions. These are the exact local source/runtime files available; **no higher-resolution generated originals or editable Blender source are known**. Existing 1K downloaded texture/HDR variants are original local bytes, not newly downsampled exports. The GLBs retain embedded 4096×4096 images. No audio is loaded or available in this project.

- `emissary.glb`, `emissary_rigged.glb`, `emissary_walk.glb`, `emissary_run.glb`, `emissary_idle.glb`, `emissary_preview.png`: saved project notes attribute source generation to Tripo and rigging/clips to Meshy. Static GLB generator metadata is `https://tripo3d.ai`; other GLBs say `Khronos glTF Blender I/O v4.5.51`. A Blender exporter string is not evidence of a separately supplied .blend file. **No explicit generated-output redistribution/commercial license document or account terms are saved. Do not assume these models, embedded textures, preview or generated images are CC0 or covered by the code's package license.** Their precise license grant is unverified.
- `generated/emissary-source.png`: saved notes identify GPT Image 2.5; original URL https://cdn.abacus.ai/images/d1c3962d-51ce-4396-b0cb-069721ca7d6c.png. `reference/concept.png`: saved GPT Image 2.5 concept URL https://cdn.abacus.ai/images/7b444b28-1390-4fc1-bf7e-63de57ae647a.png. Both copied unchanged; provider terms/license grant not saved. Concept is reference-only, never a scene texture.
- `stone-{color,normal,rough}.jpg`: Poly Haven `castle_brick_broken_06`, https://polyhaven.com/a/castle_brick_broken_06, CC0 per saved provenance.
- `floor-{color,normal,rough}.jpg`: Poly Haven `cobblestone_floor_03`, https://polyhaven.com/a/cobblestone_floor_03, CC0 per saved provenance.
- `metal-{color,normal,rough}.jpg`: Poly Haven `metal_plate`, https://polyhaven.com/a/metal_plate, CC0 per saved provenance.
- `sky.hdr`: Poly Haven `kloofendal_48d_partly_cloudy_puresky`, https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky, CC0 per saved provenance. Exact source download URLs/variant metadata reside in `docs/provenance/*.json`. https://polyhaven.com/license documents CC0.
- `font-0/1/2.woff2`: Cormorant Garamond regular/medium/semibold by Christian Thalmann. `font-3/4/5.woff2`: Inter regular/medium/semibold by Rasmus Andersson; Google Fonts, SIL OFL 1.1, notices in `licenses/`. **Despite .woff2 filenames, their signatures are TrueType sfnt and CSS correctly declares format('truetype').** Exact original Google download URLs were not saved; naming/bytes are preserved rather than silently re-encoding fonts.
- `reference/botticelli-map-of-hell.jpg`: Sandro Botticelli's *Chart of Hell*, c.1480–1490; saved Commons reference reports a faithful reproduction of public-domain artwork. See adjacent `botticelli-map-of-hell.md` for the exact Commons URL, collection/source attribution and license note. This downloaded reference and its proposed design are **not implemented** in the exported scene.
- Canvas banners/contact shadows, sky shaders and architecture are code-generated, with no external asset file. Three.js MIT and Vite notices are in `licenses/`; other dependency notices are installed by npm. `package.json` retains its original ISC declaration, but no separate project ISC grant/copyright notice exists; that declaration does not license external/generated assets.

`docs/GLB_INVENTORY.json` is binary-derived: every node index/name/parent/children, skin joint list, animation name and keyframe interval, embedded image dimensions/hashes, generator and external URI list. All five GLBs are self-contained; no external image/buffer URI or decoder dependency was found. Exact per-file skeletons and clips follow below. Clip durations distinguish last timestamp (Three.js duration) from last-minus-first time span.

### Exact roster (extracted)

|ID|Name|Description / role|Group|Head?|Reports to|Resolved color|
|---|---|---|---|---|---|---|
|1|HERMES|Global News Intelligence|B|False|STRATEGOS|#7aafd7|
|2|MONETA|Global Macroeconomics|A|True|JANUS|#e9b35c|
|3|MERCATOR|Financial Markets Research|A|False|MONETA|#e9b35c|
|4|STRATEGOS|Geopolitical & Strategic Intelligence|B|True|JANUS|#7aafd7|
|5|BYZANTION|Turkey & Emerging Markets|A|False|MONETA|#e9b35c|
|6|EMPOROS|Corporate & Business Intelligence|B|False|STRATEGOS|#7aafd7|
|7|PROMETHEUS|Technology, AI & Science|C|True|JANUS|#b099df|
|8|CLIO|History, Culture & Intellectual Research|C|False|PROMETHEUS|#b099df|
|9|PRAETOR|Executive Operations|D|True|JANUS|#85b6a0|
|10|PENATES|Personal Intelligence & Lifestyle|D|False|PRAETOR|#85b6a0|
|11|MOMUS|Independent Red Team & Verification|R|False|JANUS|#e87371|
|12|JANUS|Chef / Chief Intelligence Officer|J|False|ERAY|#f6d49b|
|13|PEITHO|Social Dynamics & Consensual Dating|E|True|JANUS|#de9296|
|14|VIRTUS|Fear, Courage & Personal Psychology|E|False|PEITHO|#de9296|

|Territory|Name|Head|Members including head|Color|
|---|---|---|---|---|
|A|Markets & Economics|2|[2, 3, 5]|#e9b35c|
|B|Global Intelligence|4|[4, 1, 6]|#7aafd7|
|C|Knowledge & Research|7|[7, 8]|#b099df|
|D|Operations & Personal|9|[9, 10]|#85b6a0|
|E|Personal Mastery|13|[13, 14]|#de9296|

### assets/emissary.glb — exact binary inventory

Meshes: 1; skin objects: 0; external URIs: [].
Static unrigged mesh: no bones, skin or animation clips.

Node hierarchy (exact case; [joint] identifies a stored skin joint; [animated] identifies channel targets):

```text
0: tripo_node_8238180e-c3ec-4b96-9e4a-424b1f2c1677
```

### assets/emissary_idle.glb — exact binary inventory

Meshes: 0; skin objects: 0; external URIs: [].
Animation-only transform hierarchy: there is no glTF skin object or mesh in this clip file. Bone-role node names correspond to the rigged body; they are not stored as skin joints here.

Clip index 0: **`Armature|Idle|baselayer`**, first key 0.033333335s, last key / Three.js duration 4.033333302s, time span 3.999999966s; 66 channels.

Node hierarchy (exact case; [joint] identifies a stored skin joint; [animated] identifies channel targets):

```text
25: Armature
  24: char1
  23: Hips [animated]
    14: Spine02 [animated]
      13: Spine01 [animated]
        12: Spine [animated]
          3: neck [animated]
            2: Head [animated]
              0: head_end
              1: headfront
          7: LeftShoulder [animated]
            6: LeftArm [animated]
              5: LeftForeArm [animated]
                4: LeftHand [animated]
          11: RightShoulder [animated]
            10: RightArm [animated]
              9: RightForeArm [animated]
                8: RightHand [animated]
    18: LeftUpLeg [animated]
      17: LeftLeg [animated]
        16: LeftFoot [animated]
          15: LeftToeBase [animated]
    22: RightUpLeg [animated]
      21: RightLeg [animated]
        20: RightFoot [animated]
          19: RightToeBase [animated]
```

### assets/emissary_rigged.glb — exact binary inventory

Meshes: 1; skin objects: 1; external URIs: [].
Skin joint indices, in stored order: [23, 14, 13, 12, 3, 2, 0, 1, 7, 6, 5, 4, 11, 10, 9, 8, 18, 17, 16, 15, 22, 21, 20, 19].

Clip index 0: **`Armature|clip0|baselayer`**, first key 0.033333335s, last key / Three.js duration 0.033333335s, time span 0.000000000s; 72 channels.

Node hierarchy (exact case; [joint] identifies a stored skin joint; [animated] identifies channel targets):

```text
25: Armature
  24: char1
  23: Hips [joint] [animated]
    14: Spine02 [joint] [animated]
      13: Spine01 [joint] [animated]
        12: Spine [joint] [animated]
          3: neck [joint] [animated]
            2: Head [joint] [animated]
              0: head_end [joint] [animated]
              1: headfront [joint] [animated]
          7: LeftShoulder [joint] [animated]
            6: LeftArm [joint] [animated]
              5: LeftForeArm [joint] [animated]
                4: LeftHand [joint] [animated]
          11: RightShoulder [joint] [animated]
            10: RightArm [joint] [animated]
              9: RightForeArm [joint] [animated]
                8: RightHand [joint] [animated]
    18: LeftUpLeg [joint] [animated]
      17: LeftLeg [joint] [animated]
        16: LeftFoot [joint] [animated]
          15: LeftToeBase [joint] [animated]
    22: RightUpLeg [joint] [animated]
      21: RightLeg [joint] [animated]
        20: RightFoot [joint] [animated]
          19: RightToeBase [joint] [animated]
```

### assets/emissary_run.glb — exact binary inventory

Meshes: 0; skin objects: 0; external URIs: [].
Animation-only transform hierarchy: there is no glTF skin object or mesh in this clip file. Bone-role node names correspond to the rigged body; they are not stored as skin joints here.

Clip index 0: **`Armature|running|baselayer`**, first key 0.033333335s, last key / Three.js duration 0.666666687s, time span 0.633333351s; 66 channels.

Node hierarchy (exact case; [joint] identifies a stored skin joint; [animated] identifies channel targets):

```text
25: Armature
  24: char1
  23: Hips [animated]
    14: Spine02 [animated]
      13: Spine01 [animated]
        12: Spine [animated]
          3: neck [animated]
            2: Head [animated]
              0: head_end
              1: headfront
          7: LeftShoulder [animated]
            6: LeftArm [animated]
              5: LeftForeArm [animated]
                4: LeftHand [animated]
          11: RightShoulder [animated]
            10: RightArm [animated]
              9: RightForeArm [animated]
                8: RightHand [animated]
    18: LeftUpLeg [animated]
      17: LeftLeg [animated]
        16: LeftFoot [animated]
          15: LeftToeBase [animated]
    22: RightUpLeg [animated]
      21: RightLeg [animated]
        20: RightFoot [animated]
          19: RightToeBase [animated]
```

### assets/emissary_walk.glb — exact binary inventory

Meshes: 0; skin objects: 0; external URIs: [].
Animation-only transform hierarchy: there is no glTF skin object or mesh in this clip file. Bone-role node names correspond to the rigged body; they are not stored as skin joints here.

Clip index 0: **`Armature|walking_man|baselayer`**, first key 0.033333335s, last key / Three.js duration 1.066666603s, time span 1.033333268s; 66 channels.

Node hierarchy (exact case; [joint] identifies a stored skin joint; [animated] identifies channel targets):

```text
25: Armature
  24: char1
  23: Hips [animated]
    14: Spine02 [animated]
      13: Spine01 [animated]
        12: Spine [animated]
          3: neck [animated]
            2: Head [animated]
              0: head_end
              1: headfront
          7: LeftShoulder [animated]
            6: LeftArm [animated]
              5: LeftForeArm [animated]
                4: LeftHand [animated]
          11: RightShoulder [animated]
            10: RightArm [animated]
              9: RightForeArm [animated]
                8: RightHand [animated]
    18: LeftUpLeg [animated]
      17: LeftLeg [animated]
        16: LeftFoot [animated]
          15: LeftToeBase [animated]
    22: RightUpLeg [animated]
      21: RightLeg [animated]
        20: RightFoot [animated]
          19: RightToeBase [animated]
```

### Export verification

Clean ZIP extraction: npm ci, npm run build, npm test and agents.json source-consistency check passed. All 26 asset paths returned HTTP 200 with matching SHA-256; all 26 build asset copies matched. A LOW browser boot loaded the real scene with 14 agents, valid routes, no page errors or failed HTTP responses. The only build warning is the existing large JavaScript chunk. This is a packaging/load check on Linux, not new GPU visual approval or a test on your machine. No gameplay or scene change was made; prior photoreal limitations remain. See docs/EXPORT_VALIDATION.json.
