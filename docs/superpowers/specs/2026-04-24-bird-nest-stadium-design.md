# Bird Nest Stadium Design

Date: 2026-04-24

## Goal

Create a small `Vite + three.js` project that renders a recognizable 3D model of Beijing National Stadium ("Bird Nest") using runtime-generated geometry only. The deliverable focuses on the exterior architecture, defaults to an automated presentation camera, and allows user takeover through manual controls.

## Scope

In scope:

- A new `Vite + three.js` project scaffold suitable for continued development
- One main scene page that presents the stadium exterior
- Procedural generation of the stadium body, outer shell, and steel frame
- Daytime architectural visualization style
- Automatic camera cruise with manual interaction and smooth return
- Minimal plaza/base environment to support the presentation

Out of scope:

- Interior seating, interior structure, or indoor walkthroughs
- External `gltf`, `obj`, or other imported 3D model assets
- Photorealistic material scanning or texture-heavy workflows
- Crowds, vehicles, vegetation, or large environmental storytelling elements
- CAD-level reconstruction fidelity

## Product Direction

The project should read as a realistic landmark visualization rather than a game scene or abstract sculpture. The primary success criterion is that the building is immediately identifiable as the Bird Nest from medium and wide camera distances, while still holding up at closer exterior views through layered steel structure and coherent massing.

## Recommended Approach

Three approaches were considered:

1. Pure procedural generation
2. Imported high-fidelity model assets
3. Hybrid procedural shell with reusable frame modules

The selected approach is an enhanced version of pure procedural generation. This keeps the project self-contained, aligns with the requirement to generate the model with `three.js`, and preserves full control over silhouette, frame density, and presentation behavior.

## Architecture

The project remains intentionally small and is organized around a few focused modules:

- `src/main.js`: app bootstrap
- `src/scene/createScene.js`: renderer, camera, lights, resize handling, animation loop
- `src/models/createBirdNest.js`: stadium generation and parameterized geometry assembly
- `src/controls/createCameraRig.js`: cruise camera behavior, user takeover, idle return
- `src/styles/style.css`: page shell, background, and canvas layout

The stadium generator returns a single `THREE.Group` so the scene layer can treat the structure as one display object while still allowing internal subdivision for geometry and material management.

## Stadium Modeling Design

### 1. Base Bowl

The primary stadium mass is a flattened elliptical volume with a stable lower section and a gently tapered upper profile. This base establishes the recognizable stadium proportions before detail is added.

Requirements:

- Elliptical footprint rather than circular
- Lower body visually grounded and heavier
- Upper body slightly drawn inward to avoid a cylindrical silhouette
- Central top opening preserved

### 2. Outer Shell

An additional exterior shell sits outside the base bowl to create architectural thickness and support the visual impression that the steel frame wraps around the venue rather than lying flat on a single surface.

Requirements:

- Slight outward bulge relative to the bowl
- Visible separation from inner massing
- Controlled opening at the roof
- Material tuned to sit behind the steel frame without disappearing

### 3. Steel Frame Network

The steel frame is the most important recognizability layer. It should not attempt a literal one-to-one reconstruction of every structural member. Instead, it should use a disciplined procedural network that creates the same visual language: large diagonal members, intersecting bands, and irregular-but-believable spacing.

Requirements:

- At least two dominant diagonal beam families crossing the shell in different directions
- Supplemental connecting members to break regularity
- Variation in beam height, angle, and spacing within bounded parameters
- Frame density high enough to read as woven from wide and medium shots
- Geometry generated from reusable rules, not hand-placed one-off pieces

### 4. Openings and Undercut

Two features are critical to the stadium silhouette:

- A large roof opening at the top
- A shaded, slightly elevated feeling at the lower perimeter

The lower edge should preserve some void/shadow so the building does not look glued directly to the ground plane.

## Materials and Rendering

The rendering style targets clean architectural presentation rather than textured realism.

- Base bowl and outer shell: dark gray, slightly rough metal/concrete look
- Steel frame: somewhat brighter metallic gray to separate from the shell
- Limited reflectivity; enough to catch light transitions, not enough to look glossy
- No dependency on photo textures for the core identity

Material contrast must be strong enough that the frame remains legible throughout the camera path.

## Scene Design

The environment should stay restrained and support the building as the sole focal point.

- Broad dark plaza or presentation platform
- Subtle edge height changes or steps if needed to ground the building
- Light atmospheric background with a pale gray to warm white gradient
- No decorative clutter

This keeps attention on form, structure, and light.

## Camera and Interaction Design

The default experience is "presentation plus user takeover."

### Automatic Cruise

- Camera follows a smooth elliptical orbit around the stadium
- Motion remains slow and deliberate
- Small vertical oscillation or height variation prevents a mechanical feel
- Framing favors exterior mass and steel layering rather than close-up detail fetish

### Manual Interaction

- Users can rotate, zoom, and pan the scene
- Manual input temporarily pauses the automatic cruise
- After a period of user inactivity, the camera transitions smoothly back to the automated orbit

### Transition Behavior

The cruise system should maintain its own camera target/orbit state rather than fighting `OrbitControls` directly each frame. This avoids unstable motion and allows intentional blending when restoring the default presentation path.

## Lighting Design

Lighting should resemble a clear daytime architectural study.

- One main directional light acting as afternoon side light
- Ambient or hemisphere fill to lift shadows without flattening the model
- Balanced contrast so the frame reads clearly against the shell
- No night scene, colored spectacle lighting, or stylized effects

## Data Flow

Expected runtime flow:

1. App bootstrap initializes renderer, scene, camera, and root DOM
2. Scene layer creates lights, environment, controls, and animation loop
3. Stadium generator builds and returns the `THREE.Group`
4. Camera rig updates either cruise mode or user-driven mode each frame
5. Render loop draws the scene and handles resize updates

## Error Handling and Robustness

The app is intentionally small, so error handling can stay simple but explicit:

- Guard against invalid geometry parameters inside the stadium generator
- Keep frame generation parameter ranges bounded to avoid explosive geometry counts
- Ensure resize handling updates both renderer and camera aspect
- Avoid animation state conflicts between automatic cruise and manual interaction

## Performance Constraints

The target is smooth desktop browser performance with a reasonably dense frame network.

Performance guidance:

- Beam counts and radial segments must remain parameterized and capped
- Reuse geometry patterns where possible
- Prefer visually convincing medium complexity over brute-force detail
- Optimize for stable interaction and camera motion, not maximum structural density

## Acceptance Criteria

The implementation is complete when all of the following are true:

- Running the project shows a three-dimensional exterior Bird Nest scene immediately
- The silhouette, roof opening, and external steel frame clearly identify the structure as the Bird Nest
- The model is generated at runtime with `three.js` geometry and code, without imported 3D model assets
- The camera starts in automatic cruise mode
- Users can manually orbit, zoom, and pan
- After user inactivity, the camera returns smoothly to the cruise path
- The scene remains visually stable and reasonably smooth on a desktop browser

## Testing Strategy

Testing will focus on practical verification rather than deep automated coverage for this initial version.

- Run the Vite app locally and verify successful startup
- Validate scene creation without console-breaking runtime errors
- Inspect recognizability from multiple camera angles
- Verify user interaction pauses the cruise
- Verify idle timeout restores the cruise smoothly
- Resize the viewport and confirm stable rendering behavior

## Risks and Mitigations

Risk: the structure looks too generic and loses Bird Nest recognizability.
Mitigation: prioritize silhouette, top opening, and layered diagonal frame logic before adding secondary detail.

Risk: the frame becomes overly regular and reads as a cage instead of a woven shell.
Mitigation: introduce bounded variation in angle families, spacing, and connector placement.

Risk: camera automation feels like it fights manual control.
Mitigation: separate cruise state from control state and blend back only after explicit idle detection.

Risk: procedural detail hurts performance.
Mitigation: keep all density-related values parameterized and begin from a conservative baseline.

## Implementation Boundary

This design covers a single focused deliverable: a self-contained architectural showcase of the Bird Nest exterior. If future work is needed, it should be treated as separate follow-up scope, such as interior structure, nighttime lighting mode, annotation UI, or higher-fidelity procedural detailing.
