
# A Typescript library to find and filter bad-words

> [!NOTE]  
> This project is a Typescript re-implamentation of [bad-words](https://github.com/web-mech/badwords) optimized for speed!

## Installation

> [!NOTE]
> For ideal installation in your project, it is recommended to use submodules.

- Installing a new submodule: 
```bash
    git submodule add https://github.com/Syth-1/bad-words.git
    git submodule update --init

    # updating existing submodules to newest commit:
    git submodule update --remote
```

---

## Usage

```ts
import { Filter } from "optimized-badwords";

const filter = new Filter();

// Check if a string contains profanity
console.log(filter.isProfane("some bad word here")); // true/false

// Clean a string
console.log(filter.clean("You are a badword!"));
// -> "You are a ******!"

// Add custom words
filter.addWords("mybadword");

// Whitelist (remove) words
filter.removeWords("hell");
```

---

## Options

The `Filter` constructor accepts configuration options:

```ts
interface FilterOptions {
  emptyList?: boolean;   // start with an empty list
  list?: string[];       // add custom bad words
  exclude?: string[];    // words to whitelist
  placeHolder?: string;  // replacement character (default: "*")
  regex?: RegExp;        // customize how text is preprocessed
  replaceRegex?: RegExp; // customize which chars get replaced
  chunkSize?: number;    // max words per regex chunk (default: 250)
}
```

Example:

```ts
const filter = new Filter({
  placeHolder: "#",
  exclude: ["javascript"],
  list: ["anotherBadWord"],
});
```

---

## Credits

- Original project and word list:
  [bad-words](https://github.com/web-mech/badwords) (MIT Licensed) by
  [web-mech](https://github.com/web-mech).

---

## License

MIT License — same as the original
[`bad-words`](https://github.com/web-mech/badwords).
