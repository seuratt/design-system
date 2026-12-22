# Delivery choice

A checkout step where someone picks a delivery option. I use it to show how I take one component through its awkward states. The shop and its prices are fictional.

[Open the Storybook](https://seuratt.github.io/design-system/)

## What to look at

- **An option sells out after it was chosen.** The form drops the selection and asks for another one. It never submits something the shop can't deliver.
- **Someone continues without choosing.** The error appears with the group and focus moves to the first available option. Choosing one clears the message.
- **Keyboard use.** The options are native radio buttons, so arrow keys and screen reader announcements come from the browser.

## Decisions

`ChoiceGroup` knows about labels, selection and errors. `Delivery` knows what can be sold. Keeping stock rules out of the group means it could be used for another choice without carrying checkout logic.

Unavailable options stay visible with a dashed border and the word “Unavailable”. Colour alone would be easy to miss. The trade-off is a longer list when a lot is out of stock.

Colours live in [`tokens.css`](src/tokens.css). A test reads that file and fails if a text pair falls below 4.5:1, or a border or focus ring below 3:1.

## Run it

Requires Node 22.17 or later.

```sh
npm ci
npm test
npm run storybook
```

## Limits

This is one component and its tokens, not a full library. It has no dark theme. The automated checks cover behaviour, contrast and common accessibility errors. I haven’t tested it with people who use a screen reader.

Built with AI coding tools.

[Portfolio](https://pedroserra.tech/en/) · [GitHub](https://github.com/seuratt)
