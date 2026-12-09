import { LibraryItem } from "./LibraryItem.js";
import { requireString, requirePositiveInteger } from "../utils/validators.js";

export class Dvd extends LibraryItem {
  constructor({ director, minutes, ...base }) {
    super(base);
    this.director = requireString(director, "director");
    this.minutes = requirePositiveInteger(minutes, "minutes");
  }

  getType() {
    return "DVD";
  }

  getLoanDays() {
    return 7;
  }

  getCreator() {
    return this.director;
  }
}
