# Mind Reader: 20 Questions

Think of a character and the game tries to guess it in 20 yes/no questions. Open `index.html`: no install, works offline, on a computer or a phone.

Categories: Pokémon, Skylanders, Disney, Pixar, Marvel Heroes, Marvel Villains, DC Heroes, DC Villains.

## How it plays

- Pick a category, think of a character, press **I've got one!**
- Answer **Yes**, **Probably**, **Don't know**, **Probably not** or **No** (keys 1 to 5 also work). **Change my last answer** undoes the last one.
- The game guesses as soon as it is fairly sure. A wrong guess doesn't end the game: it keeps asking until question 20, then gets up to 3 last guesses.
- One wrong answer doesn't ruin a game: answers make characters more or less likely, but nobody is ruled out for good.
- **When it's stumped**, type who you were thinking of. It remembers your answers on that device:
  - a new character is added to that category for next time;
  - a character it already knows keeps your answers where they disagreed with its data.
- **Characters you taught me** (on the home screen) lists what it learned, with a **Copy line** button that gives the line to paste into the category file so everyone gets that character.

## Adding characters or a whole category

Each category is one file in `data/`. A character is one line: its name, then the question keys it answers **yes** to. Anything not listed is **no**. Put `?` in front of a key when the answer could go either way.

```js
TQ.addCategory({
  id: 'pokemon',            // unique, used for saved data
  name: 'Pokémon',          // shown on the card
  icon: '⚡',
  color: '#f2b705',
  thing: 'Pokémon',         // "Think of a ___…"
  blurb: 'Think of any Pokémon.',
  questions: {
    electric: 'Is it an Electric type?',
    yellow: 'Is it mostly yellow?',
  },
  characters: {
    'Pikachu': 'electric yellow ...',
    'Jolteon': 'electric ?yellow ...',
  }
});
```

To add a category: copy one of the files in `data/`, change it, and add a `<script src="data/your-file.js"></script>` line in `index.html` next to the others.

After editing, run the checker (needs Node.js):

```
node tools/validate.js                 # every category
node tools/validate.js data/pixar.js   # one category
```

It reports unknown question keys, characters too alike to tell apart, and plays every character as a perfect player and as a player who gets 8% of answers wrong, listing any it can't guess.

## Pictures

When the game guesses, it shows the character's picture; the home screen cards show a few faces too. The pictures are links, not copies: Pokémon art from the PokeAPI sprite collection, Marvel and DC mostly from Wikipedia, and the rest from the Skylanders, Disney, Pixar, Marvel and DC Fandom wikis. They need an internet connection; without one (or if a site is busy) the game shows the category icon instead.

The links are in `data/images.js`, made by `tools/find-images.js` (run it after adding characters; Node.js 22 or newer). To fix a wrong picture, add the character to `tools/image-overrides.json` with a direct picture link, a page title on that category's wiki, or `wp:` and a Wikipedia article title, then run the script again.

## Files

- `index.html`, `css/style.css`, `js/app.js`: the screens.
- `js/engine.js`: picks the most useful question, scores characters, decides when to guess.
- `data/*.js`: one file per category.
- `data/images.js`: picture links (made by `tools/find-images.js`; fixes go in `tools/image-overrides.json`).
- `tools/validate.js`: the checker.
