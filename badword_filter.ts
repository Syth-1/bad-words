import localJson from "./badwords.json";

interface FilterOptions {
  emptyList?: boolean;
  list?: string[];
  exclude?: string[];
  placeHolder?: string;
  regex?: RegExp;
  replaceRegex?: RegExp;
  chunkSize?: number; // max words per regex chunk
}

export class Filter {
  private list: Set<string>;
  private escapedList: Map<string, string>; // pre-escaped forms
  private exclude: Set<string>;
  private combinedRegexes: RegExp[] = [];
  private regexDirty = true;

  private placeHolder: string;
  private regex: RegExp;
  private replaceRegex: RegExp;
  private chunkSize: number;

  constructor(options: FilterOptions = {}) {
    const initialWords =
      options.emptyList === true
        ? []
        : [...localJson.words, ...(options.list ?? [])];

    this.list = new Set(initialWords);
    this.escapedList = new Map(
      initialWords.map((w) => [w, this.escapeRegex(w)])
    );

    this.exclude = new Set(
      (options.exclude ?? []).map((w) => w.toLowerCase())
    );

    this.placeHolder = options.placeHolder ?? "*";
    this.regex = options.regex ?? /[^a-zA-Z0-9|@$]|\^/g;
    this.replaceRegex = options.replaceRegex ?? /\w/g;
    this.chunkSize = options.chunkSize ?? 250; // default sweet spot
  }

  /**
   * Escape regex special characters once.
   */
  private escapeRegex(word: string): string {
    return word.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  }

  /**
   * Build regex chunks from word list.
   */
  private getRegexes(): RegExp[] {
    if (!this.regexDirty && this.combinedRegexes.length > 0) {
      return this.combinedRegexes;
    }

    const escapedWords = [...this.list]
      .filter((w) => !this.exclude.has(w.toLowerCase()))
      .map((w) => this.escapedList.get(w) ?? this.escapeRegex(w));

    this.combinedRegexes = [];
    if (escapedWords.length > 0) {
      for (let i = 0; i < escapedWords.length; i += this.chunkSize) {
        const chunk = escapedWords.slice(i, i + this.chunkSize);
        this.combinedRegexes.push(
          new RegExp(`\\b(?:${chunk.join("|")})\\b`, "i")
        );
      }
    }

    this.regexDirty = false;
    return this.combinedRegexes;
  }

  /**
   * Does the string contain profanity?
   */
  public isProfane(input: string): boolean {
    for (const regex of this.getRegexes()) {
      if (regex.test(input)) return true;
    }
    return false;
  }

  /**
   * Replace a word with placeholder chars.
   */
  public replaceWord(word: string): string {
    const cleaned = word.replace(this.regex, "");
    return cleaned.replace(this.replaceRegex, this.placeHolder);
  }

  /**
   * Filter profanities in a sentence.
   * Multiple regex passes (chunked).
   */
  public clean(input: string): string {
    const regexes = this.getRegexes();
    if (regexes.length === 0) return input;

    let result = input;
    for (const regex of regexes) {
      result = result.replace(regex, (match) => this.replaceWord(match));
    }
    return result;
  }

  /**
   * Add word(s) to blacklist.
   */
  public addWords(...words: string[]): void {
    for (const word of words) {
      if (!this.list.has(word)) {
        this.list.add(word);
        this.escapedList.set(word, this.escapeRegex(word));
      }
      this.exclude.delete(word.toLowerCase());
    }
    this.regexDirty = true;
  }

  /**
   * Add word(s) to whitelist.
   */
  public removeWords(...words: string[]): void {
    for (const word of words) {
      this.exclude.add(word.toLowerCase());
    }
    this.regexDirty = true;
  }
}
