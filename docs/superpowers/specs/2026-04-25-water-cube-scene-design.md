# Water Cube Scene Design

Date: 2026-04-25

## Goal

Extend the existing `Vite + three.js` landmark showcase so it can present either Beijing National Stadium or the National Aquatics Center ("Water Cube") as switchable scene content. The Water Cube should be a daytime architectural study that matches the current Bird Nest presentation style while introducing its own recognizable massing and facade treatment.

## Scope

In scope:

- Add Water Cube as a second landmark option in the current app
- Keep Bird Nest available and switchable at runtime
- Build the Water Cube procedurally with runtime geometry only
- Use a daytime presentation style consistent with the current scene
- Add both visible UI switching and keyboard switching
- Keep the existing automated camera plus manual orbit takeover behavior

Out of scope:

- Importing external 3D assets or glTF models
- Photoreal ETFE simulation or physically accurate membrane engineering
- Night lighting mode for the Water Cube
- Simultaneous side-by-side display of both landmarks
- Detailed interior spaces or walkable indoor views

## Product Direction

The app becomes a small landmark viewer rather than a single-building demo. The Water Cube should feel like a sibling presentation to the Bird Nest: restrained plaza, daylight study, slow cruise camera, and medium-detail procedural structure. The visual target is immediate recognizability from medium distance, with closer views showing layered facade depth instead of a flat textured box.

## Selected Approach

Three approaches were considered:

1. Simple box volume with material-only facade suggestion
2. Box volume with procedural facade paneling and medium-detail inflated ETFE cells
3. Dense 3D bubble lattice approximating the full membrane network

The selected approach is option 2. It hits the requested balance: stronger recognizability than a flat box, but without turning the project into a heavy facade simulation system. It also fits the scale and complexity of the existing Bird Nest implementation.

## Architecture

The renderer, camera, lighting, controls, and animation loop remain centralized in `createScene()`. Landmark geometry becomes a switchable content layer owned by the scene runtime.

Planned structure:

- `src/scene/createScene.js`: runtime orchestration, UI mount, landmark switching, lighting, animation, teardown
- `src/models/createBirdNest.js`: existing Bird Nest generator, retained with minimal or no behavior changes
- `src/models/createWaterCube.js`: new Water Cube generator
- `src/controls/createCameraRig.js`: existing automated orbit and user takeover behavior
- `src/styles/style.css`: scene shell plus lightweight landmark switcher styling

The scene should hold exactly one active landmark root at a time. Switching landmarks replaces that root cleanly rather than hiding multiple heavy models in place.

## Water Cube Modeling Design

### 1. Primary Massing

The Water Cube starts from a broad rectangular volume with softened edges and slightly lifted presentation above the plaza so it does not read as a dead solid block.

Requirements:

- Wide rectangular footprint
- Lower, broader profile than the Bird Nest
- Softened corners and edges
- Slightly elevated base with clean shadow separation from the plaza

### 2. Layered Facade Envelope

The recognizability of the Water Cube comes from its translucent, cell-based outer skin. The implementation should use a layered facade approach instead of trying to reproduce literal engineering topology.

Requirements:

- A main translucent outer shell in pale blue-cyan
- Repeated facade cells distributed across all visible faces
- Cells protrude outward with bounded depth variation
- Enough density to read as ETFE-like inflated cushions from medium distance
- Structural regularity at the building scale, with local variation in cell sizes and inflation

### 3. Cell Construction Strategy

Each visible facade zone should be assembled from reusable procedural units rather than hand-placed meshes. The unit language should suggest clustered bubbles without requiring a full Voronoi or Weaire-Phelan reconstruction.

Recommended construction:

- Divide each facade face into a coarse panel grid
- In each panel, place one dominant inflated cell and optional adjacent secondary cells
- Use rounded extrusions or low-depth inflated capsules/spheres merged visually through placement and overlap
- Vary scale, offset, and depth within controlled ranges

This should create a facade that feels organic up close while remaining stable and cheap enough for desktop interaction.

### 4. Roof Treatment

The roof should participate in the same facade language so overhead and elevated camera angles still read as Water Cube rather than a generic box with decorated walls.

Requirements:

- Top surface uses the same cell family as side facades
- Slightly calmer density than the vertical faces to avoid visual noise
- Daylight shading must keep roof cells visible without overpowering the silhouette

## Scene Switching Design

The application should expose two switching paths:

- A lightweight top UI control with `Bird Nest` and `Water Cube`
- Keyboard shortcuts: `1` for Bird Nest, `2` for Water Cube

Switching behavior requirements:

- Replace the active landmark root rather than rebuilding the whole scene shell
- Update the visible selected state in the UI
- Recenter the control target to the new landmark
- Preserve the existing interaction model: manual control interrupts cruise, idle returns to cruise

The switch should feel immediate and deterministic, not animated as a long crossfade.

## Camera and Framing

The current automated camera system should remain the default interaction model. The Water Cube needs slightly different framing from the Bird Nest because its massing is lower and more rectilinear.

Requirements:

- Keep the same overall presentation rhythm and manual takeover behavior
- Retarget the camera orbit center for the Water Cube
- Ensure the default framing captures facade depth, not just the front face
- Avoid camera angles so low that the box reads flat against the sky

The cleanest implementation is to let the scene runtime pass landmark-specific framing parameters into the existing camera rig or apply a small reset when the active landmark changes.

## Materials and Lighting

The Water Cube should match the scene's daytime architectural tone while remaining visually distinct from the darker Bird Nest.

Material direction:

- Outer shell: translucent pale blue with moderate roughness and restrained metalness
- Cell units: slightly brighter and lighter than the shell so the facade depth reads clearly
- Base plinth: neutral gray to stay consistent with the existing plaza language

Lighting direction:

- Reuse the existing hemisphere, ambient, and directional daylight setup
- Tune material contrast so facade cells remain legible in side light
- Avoid emissive glow or night-scene spectacle

## Data Flow

Expected runtime flow after this change:

1. App bootstrap creates the scene runtime as before
2. Scene creates persistent renderer, camera, controls, lights, sky, and plaza
3. Scene builds the default active landmark
4. UI or keyboard input triggers landmark replacement
5. Scene removes old landmark resources from the display tree and mounts the new landmark group
6. Camera target/framing is reset for the newly active landmark
7. Render loop continues unchanged

## Error Handling and Robustness

The new switching layer should remain explicit and bounded.

Requirements:

- Reject unknown landmark ids inside the scene runtime
- Keep Water Cube panel counts and cell counts capped to avoid runaway geometry
- Ensure switching cleans up removed landmark resources during full scene teardown
- Prevent duplicate UI listeners during hot reload or repeated scene creation

## Performance Constraints

The Water Cube facade adds many repeated meshes, so geometry counts must stay controlled.

Guidance:

- Reuse shared geometries and materials where practical
- Cap facade grid density per face
- Prefer medium-complexity repeated units over many unique meshes
- Optimize for smooth camera motion and interaction on desktop browsers

## Acceptance Criteria

The implementation is complete when all of the following are true:

- The app can switch between Bird Nest and Water Cube without page reload
- The Water Cube reads clearly as the Beijing National Aquatics Center from medium distance
- The Water Cube is generated at runtime from `three.js` geometry and code only
- A visible UI control switches landmarks
- Keyboard `1` and `2` switch landmarks
- The automated camera still works after switching
- Manual orbit still pauses the cruise and idle return still works
- The scene remains stable and responsive on desktop

## Testing Strategy

Testing will remain practical and focused:

- Run the Vite app and verify both landmarks render without runtime-breaking errors
- Switch repeatedly between landmarks using both UI and keyboard input
- Confirm active-state UI stays in sync with the displayed landmark
- Verify camera framing is sensible for both landmarks
- Verify manual interaction and idle return still work after switching
- Build production output to catch module and bundling issues

## Risks and Mitigations

Risk: the Water Cube facade looks like random bubbles on a box rather than the actual building.
Mitigation: keep overall massing disciplined and distribute cells through a repeatable panel system with limited variation.

Risk: the new switcher tangles scene state with camera state.
Mitigation: keep renderer/controls persistent and isolate landmark replacement behind a small scene-level API.

Risk: facade detail pushes geometry count too high.
Mitigation: reuse unit geometries, cap grid density, and keep panel variation bounded.

Risk: switching leaves behind listeners or stale scene objects during hot reload.
Mitigation: maintain a single teardown path in `createScene()` that owns UI cleanup, listener cleanup, and renderer disposal.
