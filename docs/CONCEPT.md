# Creative concept — "From complexity to clarity"

## Concepts considered
1. **The Lattice (selected).** Eight architectural modules (titanium chassis, smoked-glass volume, a Royal Teal signal line) linked by fine connection paths, set in a lattice of thin structural plates and beams. The same object is re-arranged at every chapter, so the visitor watches one system change.
2. **Kinetic orrery.** Concentric rings for the eight dimensions, aligning as the page scrolls. Elegant, but reads as "astronomy" and makes diagnosis (bottlenecks, missing pieces) hard to show.
3. **Strata.** Stacked terrain layers per business function. Strong for "depth of analysis", weak for relationships between functions, which is the core idea.

The Lattice wins on brand relevance (it literally is "an interconnected system"), it can show every stage of the story with one asset (performance: one WebGL context, ~60 draw calls), and its states are legible without reading.

## Story → formation
| Section | What the system does |
|---|---|
| Hero | A living, slightly irregular architecture; slow drift, pointer parallax |
| 1 The system | Three modules drift out of place; their connections fade |
| 2 Diagnosis | Exploded view, camera closer, six systems labelled (HTML labels) |
| 3 Discovery | Two paths turn amber and slow (bottlenecks), two modules dim (underused), one path drops (disconnected), an empty outlined slot appears (missed opportunity) |
| 4 Transformation | Everything snaps into an aligned grid; all paths clear |
| 5 Potential | The aligned system rises into an expanded spiral around a core |
| Diagnostic framework | Eight modules ring a decision core; hover/click mirrored with the HTML list |
| Human + AI | Warm, hand-placed expertise cluster vs precise cool-glass analytical grid → interlocking tiers around one core |
| Case studies / contact | System recedes to a quiet monolith |

## Art direction
- Materials: brushed titanium (metalness 1, roughness .34), dark metal, smoked glass with clearcoat, Royal Teal emissive lines. Amber only to flag findings.
- Light: Lightformer studio environment (no HDR download), soft key, teal rim, low fill. Bloom only above luminance .85.
- Motion hierarchy: the system's transformations are the strongest motion; UI reveals are short fades; secondary elements don't animate.
- Type: Readex Pro (display, light weights), IBM Plex Sans Arabic (body), IBM Plex Mono (Latin KPIs/labels).

## Performance & accessibility
- 3D code is a lazy chunk; text paints first. Case-study canvases mount only near the viewport and dispose on unmount.
- Tiers: high (post FX, DPR ≤1.75), mid (no post FX), low/phones (fewer elements, centred camera, no parallax, no labels), none (static SVG of the same system). `PerformanceMonitor` lowers DPR under load.
- `prefers-reduced-motion`: no drift, no parallax, no flow pulses, formations change without tweening.
- No essential copy is rendered in WebGL; the diagnostic framework is fully usable as HTML.

## External resources
Everything is procedural; no third-party 3D components or models were integrated, so there are no asset licences to clear. The libraries used (three, R3F, drei, postprocessing, GSAP) are MIT or GSAP's free standard licence.
