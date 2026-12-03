# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

College computer science students (undergraduates) studying alongside their degree and preparing for placement interviews. Mostly on a laptop, sometimes on a phone.

## Product Purpose

CS Study Desk lets a student learn a computer science subject from curated free resources, take a multiple-choice test on it with an explanation for every answer, and keep a record of their scores once logged in. Success is a student who studies a course, tests themselves, and comes back to improve the score.

## Positioning

Nothing is behind a paywall and nothing is written in-house to sell: the study material is the best free material already on the web, gathered per course, and each course ends in a test that explains every answer.

## Operating Context

- Four built-in courses: Data Structures and Algorithms (DSA), Object-Oriented Programming (OOP), Java (JAVA), Java Backend (JBE).
- AI-generated courses that any logged-in student can create; shared with everyone, 6 lessons each with real links, plus a test.
- One resource search across Wikipedia, YouTube, DEV Community, Open Library, Stack Overflow and GitHub.
- A study chatbot (logged-in only) that can also answer from uploaded notes and PDFs.
- A progress page with best and latest score per course.

## Capabilities and Constraints

- Frontend is plain HTML, CSS and JavaScript with hash routes and no build step; it is served by Nginx in Docker and as a Render static site.
- Redesign work must not change functionality or any backend behaviour. API calls, routes, element ids and event wiring stay as they are.
- Built-in course ids must not be renamed; saved scores are keyed by them.
- AI course content is not reviewed by a person and can be wrong; the interface says so.
- No password reset. Test scores are sent by the browser.

## Brand Commitments

- Name: CS Study Desk.
- The whole site is dark with light text. The owner was asked directly on 3 Dec 2026 whether the courses, test, search, chatbot and progress pages should go dark as well, and chose "Whole site dark". This replaces every earlier note about a light background.
- Colour theme (final decision, 3 Dec 2026): a near-black base with soft "aurora" gradients, film grain inside the colour, glassy dark panels, a white pill as the main button and an outlined pill as the secondary one. The owner supplied a screenshot of a dark academy landing page as the reference and said "Can we go with this type of colors and gradients? These look awesome."
- The aurora's colours are taken from that screenshot by sampling it, and they are dusky, not bright: cream, rose, a coral ember, wine, plum, indigo, navy and deep teal (the `--cloud-*` values at the top of `frontend/css/site.css`). A first build used brighter peach, pink, violet, blue and teal for the big gradients and was judged too far from the reference; those brighter colours now appear only in thin lines, the logo and one accent word per heading.
- Two earlier themes were tried and rejected the same day and should not be brought back: violet and magenta on black ("I don't like the color theme"), then a light periwinkle-and-peach theme with dusk-coloured sections.
- Layout and motion reference: https://designup.io/ (warped grid, floating 3D elements, scroll-driven chapters). Only the treatments that suit a study site were adapted.
- 3D objects (owner decisions, 3 and 4 Dec 2026): two sets were tried in the hero and across the site and both were rejected. First, plain flat-shaded cubes and balls drawn on a canvas ("very simple", "awful"). Second, four detailed elements the owner picked from Uiverse.io (an isometric node platform, an isometric server rack, a spinning coin, a turning puzzle cube): "these are not looking good ... Remove them from the hero section and everywhere ... We can let them stay at some minimal points where they are not even getting into the main picture." Do not put 3D objects back into the hero or any main view. They remain only as the small object on each course tile. The ones adapted from Uiverse.io are MIT-licensed; their credits and the licence notice are kept in `frontend/js/props.js` and beside their styles in `frontend/css/site.css` and must stay there.
- Background visuals (owner decision, 4 Dec 2026): the owner supplied three pictures from a developer-community page as the look for the site's backgrounds: small rocky islands floating in space and joined by lines of light; a large softly glowing planet with fine orbit lines and a crescent moon; loose clusters of small squares. "We can add these visuals, according to our color style, into our website, which would look good everywhere." The site's versions are original drawings in that genre and in the site's own palette, with no people or characters; the pictures themselves are someone else's artwork and are not copied.
- The warped grid floor, the stars, the ribbon of topic names and the confetti stay as they were.
- The result should read as premium and deliberately designed, not as a generic AI-generated template.
- Interface copy may be reworded where it improves the result; facts stay true.

## Evidence on Hand

- Real course content, resources and test questions in `frontend/js/courses.js`.
- No testimonials, user counts, press or benchmarks exist; none may be invented.

## Product Principles

1. The test is the point: study leads to a test, and the test explains itself.
2. Free and honest: say plainly where material comes from and when AI wrote it.
3. Respect the student's time: short lists of trusted resources, not a catalogue.
4. Progress is personal and factual: scores, attempts, dates.
