---
version: 1
slug: "frontend-index-html"
primary_target: "frontend/index.html"
related_targets: []
---

# Surface brief: the whole site (frontend/)

Scope: every page of the static frontend. Homepage is Persuade; courses, course, test, search, chatbot, progress and account pages are Operate.

Audience and job: college CS students preparing for placement interviews; study a course from free resources, take its test, keep scores.

Constraints: no change to functionality, routes, element ids, event wiring or any backend behaviour. Plain HTML/CSS/JS, no build step, no new library.

Owner decisions (3 Dec 2026), in order:
- Layout and motion reference: https://designup.io/ ("the actual reference we want to take"): warped grid for the hero, scroll-driven sections, 3D elements. Of its ten chapters, adapt only what suits a study site.
- First colour theme (violet and magenta on black) rejected: "I don't like the color theme".
- Second colour theme (light periwinkle and peach, from a soft landscape screenshot) built, then replaced.
- Final colour reference: a screenshot of a dark academy landing page: near-black base, aurora gradients, grain, glassy dark panels, white pill and outlined pill buttons. "Can we go with this type of colors and gradients? These look awesome."
- Asked directly whether the working pages should go dark as well: "Whole site dark".

Review history (3 Dec 2026): the first build of the dark theme used bright colours for the clouds (peach, pink, violet, blue, teal) and a thin arch. The finish review found the ground lifted to grey by the grain, the arch too thin, and the peach corner falling to brown. The clouds were then rebuilt from pixel samples of the owner's screenshot, which is dusky rather than bright. The reviewer's verdict on the rebuilt version was "ship", with the palette change endorsed as moving toward the owner's reference.

Adapted from the layout reference: heavy grotesk plus one italic serif word, floating 3D objects, starfield, warped grid, pinned scroll chapters with a counter, a ribbon of text orbiting an object, confetti on a win, giant footer wordmark, small loading mark.

Not adapted: mountains and memorabilia objects, drag carousels, custom cursor, full-screen preloader with percentage, particle clouds.

Adapted from the colour reference: the aurora (as an arch across the top of every page and the hero; as a band along the bottom of the built-in courses row and behind the footer wordmark; as a core of light behind the 3D object in the scroll section; as clouds behind each course's object), the grain inside the colour, the near-black ground left clean, glass panels with hairline borders, see-through glass cards where a band runs behind them, the white and outlined pill buttons, a white-to-silver hero title, a white footer wordmark that thins into the band.

## Direction contract

THESIS: Computer science shown as a space you move through at night: a near-black site lit by an aurora, with a warped grid floor where data structures float as solid 3D objects. Refuses the white-cards-on-white learning-site grid with one blue accent.

OWN-WORLD: Base #0A0A14, panels #11121B with hairline #262839 borders and a faint glass sheen. The aurora clouds are dusky, taken from the owner's screenshot: cream #EDD9D3, rose #D0707F, ember #C9705C, wine #93345F, plum #5E1C62, indigo #2E2A74, navy #153A70, teal #0D8196. They are always soft clouds with film grain inside them, never flat fills, and each one fades into a neighbouring colour before it fades into the base. The grain is laid over the colour only; the ground stays clean. Five bright colours (peach #FFB088, pink #F0468A, violet #7A4DFF, blue #2B4FE0, teal #19B8C6) are kept for thin things: the one-pixel aurora line round the question card and the sign-up band, the logo cube, the loading mark, and one gradient accent word per heading. Text white, #D5D7E5 and #9DA0B8; lilac #B9A8FF for links and hover. A dark glass floating pill menu; the current page has a hairline ring. White pill main button, outlined pill secondary. Shadows are neutral, never coloured. Bricolage Grotesque 800 display, one Literata italic accent word per heading painted peach to pink. Bright course colours with dark lettering. Canvas cubes, spheres and links in violet, peach, white and teal with light rims; a white ribbon carrying topic names.

STORY: The visitor understands "learn, then test" in one line, answers a real test question immediately, picks a course, then scrolls through how it works in four steps.

FIRST VIEWPORT: The hero fills the screen and runs under the floating glass menu. The aurora arch crosses the top edge, cream at the left corner through rose, wine, plum, indigo and navy to teal at the right corner, with a coral ember glow under the middle. It clears the menu in the middle (colour to about 12% of the hero's height, gone by about 24%) and comes down both edges (to about 45%); a dark dome with a long soft edge keeps the text on the clean base. Left column: three-line h1 (max 4.5rem) fading white to silver, with one peach-to-pink italic word; lede; white primary pill plus outlined pill; pill search with a quiet button. Right column: a dark glass question card ringed with a one-pixel aurora line. Behind: a faint white grid floor curling up at both sides, and four objects only, each a data structure the courses teach: array row top centre, tree top right, stack at the left edge, linked list bottom centre. Nothing sits behind the heading or on the card. On narrow screens the hero is taller than the screen: the arch keeps a fixed height at its top, the array sits in the strip under the menu and the linked list in the strip under the card, both drawn straight on and fixed to the page.

FORM: User-pinned references, replacing both rolled hands. Seed key 8606e3bd was printed by `impeccable concept-seed --scope direction --mode operate` on 3 Dec 2026; two hands were dealt (payloads in `.impeccable/decision-payload.json` and `.impeccable/decision-payload-r1.json`) and both were superseded by the owner's references before a direction was locked, so no roll artifact carries the key. Signature interaction: the grid swells where the pointer touches it and the camera flies forward as the page scrolls; "How it works" is pinned full-screen and steps 01 to 04 with the scroll, each title rising from behind its baseline (the track is 500vh, so each step takes a full screen of scrolling and a single Page Down cannot skip one). Motion grammar: exponential ease-out, objects sway or turn slowly, the drawing loop rests when no canvas is on screen, reduced motion freezes every scene and unpins the journey.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
