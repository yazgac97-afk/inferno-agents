### Asset provenance
All runtime assets are local; no hotlinked media or external data feeds.

| Asset | Origin | License / use |
|---|---|---|
| ![reference](docs/reference.png) | Generated concept with GPT Image 2.5, https://cdn.abacus.ai/images/7b444b28-1390-4fc1-bf7e-63de57ae647a.png | AI-generated art direction only; not loaded into the scene |
| ![emissary-source](public/assets/generated/emissary-source.png) | Generated original character with GPT Image 2.5, https://cdn.abacus.ai/images/d1c3962d-51ce-4396-b0cb-069721ca7d6c.png | AI-generated source image |
| emissary.glb, emissary_rigged.glb, emissary_walk.glb and companion clips | Tripo image-to-3D from the original source; Meshy auto-rig and animation | Generated for this project; no third-party character IP. Textured masked scholar, 9,284 source triangles. Rigged file used unchanged; shared geometry/textures cloned with independent skeletons. |
| ![rough](stone-color/normal/rough.jpg) | Poly Haven castle_brick_broken_06 https://polyhaven.com/a/castle_brick_broken_06 | CC0, 1K maps; source API metadata retained in docs |
| ![rough](floor-color/normal/rough.jpg) | Poly Haven cobblestone_floor_03 https://polyhaven.com/a/cobblestone_floor_03 | CC0, 1K maps |
| sky.hdr | Poly Haven kloofendal_48d_partly_cloudy_puresky https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | CC0, 1K HDRI; used for environment lighting, not sky background |
| font-*.woff2 | Google Fonts: Inter by Rasmus Andersson, Cormorant Garamond by Christian Thalmann | SIL Open Font License 1.1; notices in public/licenses |
| Architecture, banners, sky gradient, contact-shadow texture | Original procedural geometry and typographic canvas textures | Project-authored |
| Three.js | npm three | MIT; dependency license in node_modules/three/LICENSE |

Poly Haven asset license verified at https://polyhaven.com/license: redistribution and commercial use permitted under CC0. No photos or illustrative reference crops are used as building materials. No sound is included because this is an exploratory visualization, not a game.

Additional final material: Poly Haven metal_plate, CC0, 1K color/normal/roughness, https://polyhaven.com/a/metal_plate.
