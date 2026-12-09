import { requireString, requirePositiveInteger } from "../utils/validators.js";

export const ItemStatus = Object.freeze({
  AVAILABLE: "available",
  BORROWED: "borrowed",
});

// Base class of everything the library lends (book, DVD, magazine).
// It's "abstract": we can't create a LibraryItem directly, and the subclasses
// must give getType(), getLoanDays() and getCreator().
export class LibraryItem {
  #status = ItemStatus.AVAILABLE;

  constructor({ id, title, year }) {
    if (new.target === LibraryItem) {
      throw new TypeError("LibraryItem is abstract, create a Book, a Dvd or a Magazine");
    }
    this.id = requireString(id, "id");
    this.title = requireString(title, "title");
    this.year = requirePositiveInteger(year, "year");
  }

  getType() {
    throw new Error(`${this.constructor.name} must implement getType()`);
  }

  // how many days the item can be borrowed
  getLoanDays() {
    throw new Error(`${this.constructor.name} must implement getLoanDays()`);
  }

  // author for a book, director for a DVD, publisher for a magazine (used by the search)
  getCreator() {
    throw new Error(`${this.constructor.name} must implement getCreator()`);
  }

  get status() {
    return this.#status;
  }

  isAvailable() {
    return this.#status === ItemStatus.AVAILABLE;
  }

  markBorrowed() {
    if (!this.isAvailable()) {
      throw new Error(`"${this.title}" is already borrowed`);
    }
    this.#status = ItemStatus.BORROWED;
  }

  markReturned() {
    this.#status = ItemStatus.AVAILABLE;
  }

  toString() {
    return `${this.getType()} "${this.title}" (${this.year})`;
  }
}
