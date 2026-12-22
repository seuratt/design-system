# Design systems for SOJI, Triimz and Torqo

The visual systems behind three products I built, as working screens you can use.

[Open the site](https://seuratt.github.io/design-system/) · [Storybook](https://seuratt.github.io/design-system/storybook/)

| Product | What it is | What to try |
| --- | --- | --- |
| **SOJI** | A job search app where AI suggests changes to a CV | Prepare an application and decide on each suggestion |
| **Triimz** | Bookings for barbershops | Mark a booking as missed, book its time again, then pick a difficult brand colour |
| **Torqo** | The back office of a car stand | Change the numbers of a purchase and follow the calculation |

The products are private, so I rewrote these screens from scratch. They follow the same look and rules, with made-up people, companies and prices. In the products each system is its own library. Here they share one set of components, which keeps the example small and shows what changes between them.

## Decisions

**AI suggests, the person decides.** SOJI says what a preparation costs before it runs. Each change shows before, after and the reason, and the application can't be marked as applied while any is undecided. If the CV doesn't show a skill, the interface asks.

**Undo before confirm.** Saving a job, closing a booking or moving a lead happens at once and can be undone.

**Status never depends on colour.** Triimz stripes a booking that needs confirming and crosses out a missed one. Torqo writes every status in words.

**Any shop colour has to work.** Triimz shops choose their own colour. [`shopTheme`](src/triimz/logic.ts) finds a readable shade for text and adds an outline when a button would disappear. A test runs it over 512 colours on light and dark pages.

**One set of token names.** Components read names such as `--surface` and `--action` from [`tokens.css`](src/tokens.css). Each product fills them in for light and dark. I darkened or lightened a few of the original colours to reach the contrast the tests ask for.

## Checks

- Contrast for every text and control pair, in all six themes
- The SOJI flow from cost to undo, Triimz overlaps and shifts, and the Torqo calculation
- axe on every screen

## Run it

Requires Node 22.17 or later.

```sh
npm ci
npm run dev
npm test
npm run storybook
```

## Limits

There is no server, so the AI steps and suggestions are scripted. This is a selection of each system, not all of it. I haven't tested it with people who use a screen reader.

Built with AI coding tools.

[Portfolio](https://pedroserra.tech/en/) · [GitHub](https://github.com/seuratt)
