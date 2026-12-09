import { LibraryItem } from "./LibraryItem.js";
import { requireString } from "../utils/validators.js";

export class Book extends LibraryItem {
  constructor({ author, isbn, ...base }) {
    super(base);
    this.author = requireString(author, "author");
    this.isbn = requireString(isbn, "isbn");
  }

  getType() {
    return "Book";
  }

  getLoanDays() {
    return 21;
  }

  getCreator() {
    return this.author;
  }
}
