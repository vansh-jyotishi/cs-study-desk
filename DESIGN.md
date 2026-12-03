---
name: CS Study Desk
description: Free computer science courses that end in a test that explains every answer, on a near-black site lit by a dusky aurora.
colors:
  void: "#0A0A14"
  panel: "#11121B"
  panel-raised: "#191B28"
  hair: "#262839"
  edge: "#666A84"
  snow: "#FFFFFF"
  fog: "#D5D7E5"
  haze: "#9DA0B8"
  cloud-cream: "#EDD9D3"
  cloud-rose: "#D0707F"
  cloud-ember: "#C9705C"
  cloud-wine: "#93345F"
  cloud-plum: "#5E1C62"
  cloud-indigo: "#2E2A74"
  cloud-navy: "#153A70"
  cloud-teal: "#0D8196"
  aurora-peach: "#FFB088"
  aurora-pink: "#F0468A"
  aurora-violet: "#7A4DFF"
  aurora-blue: "#2B4FE0"
  aurora-teal: "#19B8C6"
  lilac: "#B9A8FF"
  button-hover: "#E7E2FF"
  good: "#4ADBA0"
  good-soft: "#10291F"
  bad: "#FF7D90"
  bad-soft: "#321420"
  course-dsa: "#8C9BFF"
  course-oop: "#C58BFF"
  course-java: "#FFA466"
  course-jbe: "#3FD6C8"
  course-ai: "#FF7AB8"
  fx-main: "#8B6CFF"
  fx-pop: "#FFB088"
  fx-paper: "#F4F5FF"
  fx-pale: "#45CFDD"
  fx-far: "#D0707F"
  fx-ink: "#0B0C14"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4.7vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.4vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 2.3vw, 1.85rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  subtitle:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  accent:
    fontFamily: "Literata, Georgia, Times New Roman, serif"
    fontWeight: 500
    letterSpacing: "-0.035em"
  label:
    fontFamily: "Bricolage Grotesque, Segoe UI, system-ui, sans-serif"
    fontSize: "0.7rem"
    fontWeight: 700
    lineHeight: 1.9
    letterSpacing: "0.07em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.72rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
rounded:
  badge: "6px"
  s: "8px"
  m: "12px"
  l: "20px"
  card: "24px"
  xl: "clamp(20px, 3.4vw, 40px)"
  pill: "999px"
spacing:
  gap-s: "8px"
  gap-m: "16px"
  stack-lg: "clamp(1.75rem, 3.5vw, 2.75rem)"
  section: "clamp(3.5rem, 8vw, 6.5rem)"
  gutter: "clamp(16px, 4vw, 40px)"
  wrap: "1200px"
  head: "4.5rem"
components:
  button-primary:
    backgroundColor: "{colors.snow}"
    textColor: "{colors.void}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.button-hover}"
    textColor: "{colors.void}"
  button-ghost:
    backgroundColor: "rgb(255 255 255 / 0.03)"
    textColor: "{colors.snow}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.4rem"
  button-ghost-hover:
    backgroundColor: "rgb(255 255 255 / 0.1)"
    textColor: "{colors.snow}"
  chip:
    backgroundColor: "rgb(255 255 255 / 0.05)"
    textColor: "{colors.snow}"
    rounded: "{rounded.pill}"
    padding: "0.52rem 0.95rem"
  chip-selected:
    backgroundColor: "{colors.snow}"
    textColor: "{colors.void}"
    rounded: "{rounded.pill}"
  input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.snow}"
    rounded: "{rounded.m}"
    padding: "0.8rem 1rem"
  input-search:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.snow}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1rem 0.8rem 2.85rem"
  answer-option:
    backgroundColor: "rgb(255 255 255 / 0.04)"
    textColor: "{colors.snow}"
    rounded: "{rounded.m}"
    padding: "0.8rem 1rem"
  answer-option-correct:
    backgroundColor: "{colors.good-soft}"
    textColor: "{colors.snow}"
  answer-option-wrong:
    backgroundColor: "{colors.bad-soft}"
    textColor: "{colors.snow}"
  card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.fog}"
    rounded: "{rounded.l}"
    padding: "1.25rem 1.35rem 1.2rem"
  question-card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.snow}"
    rounded: "{rounded.card}"
    padding: "clamp(1.25rem, 3vw, 2rem)"
  course-code:
    backgroundColor: "{colors.course-dsa}"
    textColor: "{colors.void}"
    typography: "{typography.mono}"
    rounded: "{rounded.badge}"
    padding: "0.42rem 0.55rem"
  score-pill:
    backgroundColor: "rgb(185 168 255 / 0.13)"
    textColor: "{colors.lilac}"
    rounded: "{rounded.pill}"
    padding: "0.38rem 0.65rem"
  score-pill-pass:
    backgroundColor: "{colors.good-soft}"
    textColor: "{colors.good}"
  nav-link:
    textColor: "{colors.fog}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 0.8rem"
  nav-link-current:
    backgroundColor: "rgb(255 255 255 / 0.13)"
    textColor: "{colors.snow}"
---

# Design System: CS Study Desk

## Overview

**Creative North Star: "The Study Desk at Night"**

Computer science as a space you move through at night. Every page stands on a clean near-black ground; a dusky aurora (cream, rose, coral ember, wine, plum, indigo, navy, deep teal) hangs across the top edge like the last light of the sky, with film grain inside the colour and nowhere else. Over it float dark glass panels with hairline borders, a floating glass pill menu, a white pill as the one main action, and an outlined pill beside it. Beneath and behind the content run a faint white grid floor that curls up at the sides, a field of stars, and illustrated night-sky visuals drawn in the site's own palette: a softly glowing planet with fine orbit lines, a crescent moon, small floating rocky islands, loose rocks, and clusters of small squares.

The density is calm: short lists, wide margins, generous gaps between sections, one idea per panel. Type does the talking: a heavy, tightly tracked grotesk for headings, with a single Literata italic word in the page title painted peach to pink. The brighter aurora (peach, pink, violet, blue, teal) is kept for thin things only: one-pixel rings, the logo, the loading mark and that one accent word.

Motion is a slow glide: exponential ease-out for every state change, visuals that drift, sway or breathe on long alternating loops, a grid that swells under the pointer, and a camera that flies forward as the page scrolls. Reduced motion freezes every scene and unpins the scroll story. Confirmed rejections, both by the owner: violet and magenta on black, and a light periwinkle-and-peach theme; flat-shaded canvas cubes and balls, and detailed isometric 3D objects in any main view.

**Key Characteristics:**
- Whole site dark: near-black base, light text, no light pages.
- Aurora is always a soft, grained cloud that fades into a neighbouring cloud colour before it fades into the base; never a flat fill.
- Glass panels: dark fill, faint top sheen, one-pixel hairline, neutral black shadow.
- White pill primary, outlined pill secondary; everything clickable that is not a field is a pill.
- Heavy grotesk headings with one italic serif accent word per page title.
- Illustrated night-sky visuals for atmosphere; small 3D objects only on course tiles.
- One colour per course, carried into its code badge, progress bar, hover border and header glow.

## Colors

A near-black ground lit by a dusky aurora, with a thin bright aurora for lines and a single lilac for interaction.

### Primary
- **Paper White** (snow): headings, the main button's fill, the selected chip, the focus outline. The one bright surface on the page, so it always marks the main action.
- **Lilac Signal** (lilac): links, input focus ring (3px at 30%), hover border on chips and answer options, the score pill. The interface's only interaction accent.

### Secondary
- **The Dusky Aurora** (cloud-cream, cloud-rose, cloud-ember, cloud-wine, cloud-plum, cloud-indigo, cloud-navy, cloud-teal): sampled from the owner's reference screenshot. Used only as large soft radial clouds: the arch across the top of every page and the hero (cream at the left corner through rose, wine, plum, indigo, navy to teal at the right, an ember glow under the middle), the band along the bottom of the course row and behind the footer wordmark (running the other way, teal to cream), the core of light in "How it works", and the glows inside the course header, the sign-up band and the generate panel.

### Tertiary
- **The Bright Aurora** (aurora-peach, aurora-pink, aurora-violet, aurora-blue, aurora-teal): for thin things only. The one-pixel ring round the question card and the sign-up band (peach to teal in that order), the logo cube (peach top, violet left, teal right), the loading mark, the text-selection colour (violet), and the accent word gradient (peach to pink to lilac).
- **Course Colours** (course-dsa periwinkle, course-oop orchid, course-java apricot, course-jbe mint teal, course-ai rose pink): one per course, always with dark lettering on it. Each page sets the current course colour once and every course-coloured thing reads it: code badge, progress bar, tile glow, card hover border, outbound arrow, lesson tick, big result number, the test call-to-action tint, the header cloud.
- **Answer States** (good / good-soft, bad / bad-soft): right and wrong answers, verdicts, errors. Always a bright line or letter on its matching deep fill.

### Neutral
- **Void** (void): page ground, button lettering, lettering on course colours. Also the browser bar colour.
- **Panel** (panel): cards, inputs, glass panels.
- **Raised Panel** (panel-raised): topic chips, chat bubbles, suggestion list, tile art ground.
- **Hairline** (hair): panel borders and list dividers.
- **Edge** (edge): borders of inputs and answer options, scrollbar thumb.
- **Fog** (fog): body text. **Haze** (haze): secondary text, hints, meta lines.

### Drawing colours
The canvases (grid floor, stars, topic ribbon, confetti) read fx-main, fx-pop, fx-paper, fx-pale, fx-far and fx-ink: the grid runs from near-white (fx-paper) close up to rose (fx-far) at the horizon; the ribbon is fx-paper with fx-ink lettering. The illustrated visuals inherit the cloud colours plus a slate-metal ramp (`--p3-*`) defined in the same palette block. These are drawing colours, not interface colours.

### Named Rules
**The One Palette Block Rule.** Every colour lives in the palette block at the top of `frontend/css/site.css` as 6-digit hex; the canvases and drawings read it from there. Change a colour there, never at the point of use.

**The Cloud, Never Fill Rule.** Cloud colours appear only as soft radial gradients with grain blended into them, each fading into another cloud colour before it reaches the base. A flat block of rose or plum is wrong.

**The Thin Bright Rule.** Bright aurora colours are for one-pixel lines, the logo, the loader and one accent word. They never fill a surface.

**The Clean Ground Rule.** Grain sits inside colour only (overlay blend); the near-black base stays clean.

## Typography

**Display Font:** Bricolage Grotesque (with Segoe UI, system-ui)
**Accent Font:** Literata italic (with Georgia)
**Mono Font:** JetBrains Mono (with ui-monospace, Menlo, Consolas)

**Character:** A heavy, tightly tracked grotesk that carries every heading and all body text, broken once per page title by a soft italic serif word painted peach to pink. Confident and plain, with one moment of warmth.

### Hierarchy
- **Display** (800, clamp(2.5rem, 4.7vw, 4.5rem), 1): the homepage hero title only, filled white to silver (#B4B7CB) from top to bottom. The "How it works" step titles share the weight and tracking (800, clamp(2rem, 4.4vw, 3.75rem)); the test result number goes biggest (800, clamp(5rem, 15vw, 9rem), 0.82, tabular).
- **Headline** (800, clamp(2.2rem, 4.4vw, 3.5rem), 1.02): page titles.
- **Title** (700, clamp(1.45rem, 2.3vw, 1.85rem), 1.15): section headings. Question text sits near it (700, clamp(1.2rem, 2.2vw, 1.5rem), 1.3).
- **Subtitle** (650, 1.2rem, 1.25): card, tile and lesson titles.
- **Body** (400, 1rem, 1.6): running text in fog; ledes run 1.02 to 1.15rem, capped at 62ch; lesson and result text at 70ch.
- **Label** (700, 0.7rem, 0.07em, uppercase): only for the resource-type column in a reading list (COURSE, VIDEO, ARTICLE). Meta lines are sentence case at 0.8 to 0.88rem in haze.
- **Mono** (700, 0.72rem, 0.04em): course code badges and answer letters; inline code at 0.88em on a 9% white wash.

### Named Rules
**The One Italic Word Rule.** A page title may carry one Literata italic word (500, -0.035em) painted peach to pink to lilac. The brand's "Desk" and the footer wordmark's second word follow the same rule. Never more than one per heading, and never in body text.

**The Tight Heading Rule.** Headings track negative (-0.01em to -0.04em) and balance their lines; body text never tracks.

**The Tabular Figures Rule.** Every score, count, step index and percentage uses tabular figures.

## Layout

One centred column, `min(100% - 2 × gutter, 1200px)`, with a fluid gutter (16px to 40px). Pages stack their blocks with a 16px gap inside a group and clamp(1.75rem, 3.5vw, 2.75rem) between groups; homepage sections are clamp(3.5rem, 8vw, 6.5rem) apart. Reading pages narrow to 780px.

The floating menu is sticky, 4.5rem tall including its gap; pages scroll under it. The homepage hero is a full-height stage that starts under the menu: two columns (1.05fr text, 0.95fr question card) that become one column under 900px. Course tiles run four across, two under 1080px, one under 640px. Course cards use an auto-fill grid with a 270px minimum.

"How it works" is a 500vh track with a screen-high panel pinned inside it, so each of its four steps takes a full screen of scrolling: the step title sits bottom left, its sentence to the right, a 01 / 04 counter at the right edge. Under 900px, and whenever motion is reduced, it becomes a plain list under a strip showing the four islands in a row.

Breakpoints are content-led: 1500px (hero visuals move into the side margins), 1150px (question card answers drop to one column while the hero is still two), 1080px, 980px (menu wraps into a two-row rounded card), 900px (single column everywhere), 640px, 400px and 359px (menu tightening), plus a short-laptop rule at 760px tall.

### Named Rules
**The Clear Text Rule.** Visuals keep to margins, corners and the strips above and below content. Nothing sits behind a heading or on a card; on narrow screens visuals are hidden or dimmed rather than allowed to cross text.

## Elevation & Depth

Depth comes from three layers, not from heavy shadows: the clean void ground with its aurora, the grid floor and night-sky visuals drawn behind content, and dark glass panels on top. Panels are lifted by a faint white top-edge sheen (an inset 1px highlight plus a 5.5% to 1.5% white gradient) and a soft, long, neutral black shadow that only shows below the panel. Where the aurora band runs behind a row of cards, those cards become see-through glass (56% panel with a 22px blur). The floating menu and the question card blur what is behind them (18px and 16px).

### Shadow Vocabulary
- **Resting panel** (`0 1px 0 rgb(255 255 255 / .04) inset, 0 18px 40px -24px rgb(0 0 0 / .9)`): every glass panel.
- **Lifted** (`0 1px 0 rgb(255 255 255 / .06) inset, 0 30px 60px -28px rgb(0 0 0 / 1)`): tile, card and result hover, together with a 4px rise.
- **Floating** (`0 40px 90px -40px rgb(0 0 0 / .9)`): the hero question card. The menu uses `0 22px 44px -26px` at .95.

### Named Rules
**The Neutral Shadow Rule.** Shadows are black only, never tinted with an accent or course colour. Colour reaches a panel through its border or a cloud inside it, not through its shadow.

**The Hairline Ring Rule.** The two showcase panels (question card, sign-up band) take a one-pixel bright aurora ring instead of the grey hairline. Nothing else does.

## Shapes

Soft and rounded throughout, with the pill as the signature: every button, chip, nav link, search field, score pill, topic chip and progress bar is fully round (999px). Panels step up in radius with size: 8px for small insets and thumbnails, 12px for inputs and answer options, 20px for cards, tiles and side panels, 24px for the question card, the test card and the auth form, and clamp(20px, 3.4vw, 40px) for the big feature panels (course header, sign-up band, generate panel, auth artwork). Course code badges are the one squarer form (6px). Chat bubbles round three corners at 18px and tuck the speaker's corner to 5px. Answer letters and review marks are circles.

## Components

### Buttons
Tactile pills that press in slightly.
- **Shape:** full pill (999px), 0.8rem by 1.4rem, 600 weight; small size 0.5rem by 1rem at 0.9rem.
- **Primary:** white fill with void lettering. Hover shifts to a pale lilac white and adds a soft black drop shadow; active scales to 0.97.
- **Ghost:** 3% white fill, white lettering, 30% white border; hover raises the fill to 10% and the border to full white.
- **Quiet (hero search):** the ghost look applied to the search button so the white button above stays the one main action.
- **Text button:** lilac underlined text, white on hover, thicker underline. Danger variant in bad red.
- **Disabled:** 45% opacity, no shadow, no press.

### Chips
- **Style:** pill, 5% white fill, 20% white border, white text, 500 weight.
- **State:** hover takes a lilac border and lilac wash. A pressed toggle goes solid white with void text and a check icon; an unpressed toggle drops its text to haze.
- **Topic chips** are quieter: raised-panel fill, no border, fog text.

### Cards / Containers
- **Corner Style:** 20px for cards and tiles, 24px for the question and test cards.
- **Background:** panel with the glass sheen; see-through glass over the aurora band.
- **Shadow Strategy:** resting panel shadow; on hover rise 4px, take the lifted shadow and a border mixed 60% toward the course colour.
- **Border:** 1px hairline.
- **Internal Padding:** about 1.25rem; feature panels clamp from 1.4rem to 3rem.
- **Course tile:** an 11rem art panel (raised panel, a grained glow of the course colour rising from the bottom, the course code badge top left, the course's small 3D object centred), then title, tagline, topics, meta and a course-coloured progress bar.

### Inputs / Fields
- **Style:** panel fill, 1px edge border, 12px radius, white text, peach caret. Search fields are pills with a haze magnifier inset at the left.
- **Hover / Focus:** hover lightens the border to haze; focus sets a lilac border and a 3px lilac ring at 30%, with no outline.
- **Error:** bad-soft fill, bad text, a 35% bad border, 8px radius.
- **Select:** native arrow replaced with a haze chevron.

### Navigation
A dark glass pill floating 1rem under the top edge: 74% void-tinted fill with an 18px blur, 12% white border. Brand at the left (the three-colour logo cube, which tips on hover, and "CS Study" with "Desk" as the italic accent word). Links are fog pills that take an 8% white wash on hover; the current page takes a 13% wash plus an inset hairline ring at 42% white, so it never reads as a hover. Account actions sit at the right, with Sign up as a small white pill. Under 980px the pill becomes a 22px-radius card with brand and account on the first row and page links on the second.

### Answer Options (signature)
The heart of the product. A three-column grid: a 2rem circular letter in mono, the answer text, then a result icon. 4% white fill, edge border, 12px radius. Hover: lilac border and wash, letter turns solid lilac with void text; active scales to 0.985. After answering: the right option turns good-soft with a good border, good letter and a check; a wrong pick turns bad-soft with an X; the rest fade to 50%. The explanation follows in a good-soft or bad-soft panel with a coloured verdict word.

### Question Card (signature)
The homepage hero's live sample question: a 24px glass card blurred over the stage, ringed by a one-pixel bright aurora line (peach, pink, violet, blue, teal), with the course badge and name, a "next question" text button, the question, a 2x2 grid of answer options and the verdict panel.

### Night-Sky Visuals (signature)
Illustrated inline SVG drawings in the site palette, placed by the decorative layer and never interactive: a planet with fine orbit lines and a moon with a halo; four small floating rocky islands (one per step of "How it works", flown through one at a time as the page scrolls, each rising from below, resting while turning slowly, then coming toward the viewer and fading as the next arrives); loose rocks and shards; two clusters of small squares that slowly brighten and dim. In the hero the planet rises behind the top right of the question card and the moon and rocks keep to the edges. On a course page the planet takes the course colour, with a white ribbon of the course's topic names as its ring. Visuals pause when off screen and stand still under reduced motion.

### Course Objects
The only 3D objects on the site, each small and centred in its course tile's art panel: a turning puzzle cube in the five course colours (DSA), a glass case of blocks (OOP), a stack of floating plates (Java), a server rack (Java Backend), and an isometric node platform (student AI courses). They grow slightly on tile hover.

### Score Pills and Progress
Small pills in tabular figures: lilac on a lilac wash by default, good on good-soft with a check when passed, an outlined haze pill when there is no score yet. Progress bars are 8px pills: a 10% white track with a course-colour fill.

## Do's and Don'ts

### Do:
- **Do** take every colour from the palette block in `frontend/css/site.css`, as 6-digit hex.
- **Do** keep the whole site dark: void ground, panel surfaces, snow headings, fog body text, haze secondary text.
- **Do** draw the aurora as soft grained radial clouds that fade into a neighbouring cloud colour before the base, along the top edge (arch) or bottom edge (band) of a box.
- **Do** make the white pill the one main action on a view, with an outlined pill beside it for the secondary.
- **Do** use a single Literata italic accent word in a page title, painted peach to pink to lilac.
- **Do** give every glass panel a 1px hairline border, the faint top sheen and a neutral black shadow.
- **Do** carry a course's colour through every course-coloured element, with void lettering on it.
- **Do** keep illustrated visuals to margins, corners and strips clear of text, and let them pause off screen.
- **Do** use the exponential ease-out (cubic-bezier(.16, 1, .3, 1)) for state changes, and freeze scenes and unpin the scroll story under reduced motion.

### Don't:
- **Don't** bring back the rejected themes: violet and magenta on black, or the light periwinkle-and-peach theme.
- **Don't** put a light page, a light panel or a white card anywhere in the site.
- **Don't** fill a surface with a bright aurora colour; peach, pink, violet, blue and teal are for one-pixel lines, the logo, the loader and the accent word.
- **Don't** lay film grain on the bare void ground.
- **Don't** put 3D objects in the hero or any main view; they live only as the small object on each course tile. Flat-shaded canvas cubes and balls, and the isometric platform, rack, coin and puzzle cube as hero pieces, were both rejected by the owner.
- **Don't** copy the owner's reference pictures or add people or characters to the visuals; draw original pieces in the site palette.
- **Don't** place a visual behind a heading or on top of a card.
- **Don't** tint shadows with an accent or course colour.
- **Don't** use more than one italic accent word in a heading, or the italic serif in body text.
- **Don't** set tracked uppercase labels above headings; uppercase is reserved for the resource-type column of a reading list.
