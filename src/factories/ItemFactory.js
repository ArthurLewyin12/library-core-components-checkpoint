import { Book } from "../models/Book.js";
import { Dvd } from "../models/Dvd.js";
import { Magazine } from "../models/Magazine.js";

// Factory pattern
// The services ask the factory for an item with a type name ("book", "dvd"...) and the data.
// They never import Book, Dvd or Magazine, so they don't depend on these classes.
// New types can be added with register(), without changing the factory (open/closed principle).
export class ItemFactory {
  #creators = new Map();

  constructor() {
    this.register("book", (data) => new Book(data));
    this.register("dvd", (data) => new Dvd(data));
    this.register("magazine", (data) => new Magazine(data));
  }

  register(type, creator) {
    this.#creators.set(type, creator);
  }

  create(type, data) {
    const creator = this.#creators.get(type);
    if (!creator) {
      throw new Error(`Unknown item type "${type}". Known types: ${this.getTypes().join(", ")}`);
    }
    return creator(data);
  }

  getTypes() {
    return [...this.#creators.keys()];
  }
}
