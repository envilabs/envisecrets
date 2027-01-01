# Interface rules

Short and strict. `docs/DESIGN.md` explains the reasons and has the details. `make rules` checks the lines marked **(checked)**.

## Before you write anything

1. Open the nearest page that does a similar job. Use its structure, its classes and its words.
2. Look for the component in the table. If it exists, use it. Don't make a second version.
3. Say in one sentence what the person came to this page to do. That gets the one main button.

## Use these

| Need | Use |
|---|---|
| Button | `.button.primary`, `.button.secondary`, `.button.ghost`, `.button.danger` |
| Icon button | `.icon-button` with `aria-label` |
| Section | `.panel` with `.panel-head` and an `h2` |
| Form in a dialog | `web/components/form-dialog.tsx` |
| "Are you sure?" | `web/components/confirmation.tsx`, never `alert` or `confirm` |
| Dropdown | `web/components/select.tsx` |
| Message after an action | `useNotify()` from `web/components/toast.tsx` |
| Loading | `web/components/loader.tsx` |
| Icons | `web/components/icons.tsx` |
| Logo and product marks | `web/components/brand.tsx`, `web/components/product-mark.tsx` |
| Calling the API from the browser | `api()` from `web/lib/api.ts` |
| Calling the API on the server | `web/lib/server-api.ts` |

## Look

- Colours come from tokens: `var(--text)`, `var(--muted)`, `var(--line)`, `var(--surface)`. Never `#hex`, `rgb()`, `white` or `black`. **(checked)**
- Corners: `var(--r-sm)`, `var(--r)`, `var(--r-lg)`, `var(--r-xl)`, or `999px` for a pill. **(checked)**
- Text below 30px: 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26 or 28px. Body text is 14px. **(checked)**
- No `style={{ }}` in TSX. Put a class in the CSS file of that area. **(checked)**
- No Tailwind classes. Use the existing CSS classes.
- Inter for everything except code. No new font.
- One main button on a screen. Ember is for that button or for one state, and never for text on a light background.
- Borders separate things, not shadows. No glow, no gradient, no glass, no coloured left border, no card inside a card.
- No sparkle icon, no icon in front of every heading, no small capital label above a heading, no "01 / 02 / 03".

## Every screen needs

- **Loading**: keeps its space, so nothing jumps.
- **Empty**: says what will appear here and how to make it appear.
- **Error**: says what went wrong and what to do next, in an element with `role="alert"`. It keeps what the person typed.
- **Busy**: the button is disabled and its words say so ("Saving…"). Pressing twice does the action once.
- **Not allowed**: a person without permission doesn't see a button that will fail.
- **Both modes**: check Envi Cloud and self-hosted. Self-hosted has no billing and no cards.

## Words

- Plain words and short sentences, in sentence case: "Add secret".
- A button says what it does: "Delete project", not "Confirm" or "Submit".
- Say a fact once on a page. Delete any sentence that people can act without.
- Use the product's own words: workspace, project, environment, secret, agent. One word for one thing.
- An error ends with the next step. No "Oops", no "Something went wrong" alone.
- Never show a secret value until the person asks for it.

## Access

- Every input has a `<label>` or an `aria-label`. Every icon button has an `aria-label`.
- Everything works with the keyboard, and focus is always visible. Never write `outline: none` without another visible focus style.
- Motion stops under `prefers-reduced-motion: reduce`.

## Before you say it's done

Open the page and look at it in all of these. If you can't open a browser, say "not seen on screen".

- 390px and 1440px wide. Nothing scrolls sideways.
- Light and dark.
- A very long name, no items, and one item.
- Using only the keyboard.
