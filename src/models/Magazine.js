import { LibraryItem } from "./LibraryItem.js";
import { requireString, requirePositiveInteger } from "../utils/validators.js";

export class Magazine extends LibraryItem {
  constructor({ publisher, issue, ...base }) {
    super(base);
    this.publisher = requireString(publisher, "publisher");
    this.issue = requirePositiveInteger(issue, "issue");
  }

  getType() {
    return "Magazine";
  }

  getLoanDays() {
    return 3;
  }

  getCreator() {
    return this.publisher;
  }
}
