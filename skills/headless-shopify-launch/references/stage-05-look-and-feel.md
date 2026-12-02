# Stage 5: Look and feel

**Inputs:** Visual brief in LAUNCH.md; stages 3 and 4 done; the working-rule choices (mock options, screenshots, no native UI).

**Who:** Claude designs and builds. The person chooses and approves.

## Steps

1. Read the visual brief and the inspiration images again. Read the starter's design tokens file (named in its README) so you change real tokens instead of scattering values.
2. For each page, in this order: home, collection, product, cart. Then the screens of each picked add-on (read the list in LAUNCH.md stage 4 notes): the sign-in and account pages, the search box and results page, the email sign-up form, the blog and content pages. Skip a page the person has no opinion on.
3. If "mock options" is on: build 2 to 3 genuinely different options for the page, not three colour swaps. Show them on a page the person can comment on (a published Artifact if the Artifact tool exists, else a local HTML page opened in the browser). Ask which to build (AskUserQuestion, one option per mock plus "mix of two"). Do not build before they pick.
4. Before the person approves the colours, check text contrast (4.5 to 1) on every text and background pair of the approved colours. Make the default share picture (1200 x 630) and set `SITE.shareImage` in `src/lib/site.ts`.
5. Build the chosen option into the real site using the token file. Use the person's logo and fonts. Use only photographs the person supplied or licensed. Never place the same photo twice on one page.
6. If "no native UI" is on: replace every native select, checkbox, radio, date picker, alert and confirm with a custom component, including inside forms and filters.
7. If "screenshots" is on: take screenshots of the page at 1440 and 390 px wide. Look at them yourself first. Fix overflow, clipped text, tap targets under 44 px and images that crop badly. Then show the person.
8. Ask for approval of each page, then "anything else?".

## Checks

- Colours, fonts and spacing come from tokens (grep for stray hex values in components).
- No horizontal scroll at 390 px.
- No native select, checkbox, radio, date input, `alert(` or `confirm(` if the rule is on (grep for them).
- Image alt text describes the picture.

## Done when

Home, collection, product, cart and every picked add-on's screens are approved by the person.

## LAUNCH.md

Stage 5 = done. Record the approved option per page and where the mocks live. Update the visual brief if it changed.
